import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './config';
import { TailorResumeResponse } from '../server/geminiService';

export type VersionStatus = 'Draft' | 'Applied' | 'Interview' | 'Offer' | 'Rejected';

export interface SavedVersion {
  id: string;
  userId: string;
  company: string;
  role: string;
  scores: {
    before: number;
    after: number;
  };
  status: VersionStatus;
  date: string;
  resumeText: string;
  jobDescription: string;
  tailoredResume: string;
  summaryOfImprovements: string;
  matchedKeywordsCount: number;
  gapsCount: number;
  changesCount: number;
  fullResult?: TailorResumeResponse;
  createdAt?: any;
  updatedAt?: any;
}

export async function saveResumeVersion(
  userId: string,
  data: {
    company: string;
    role: string;
    scores: { before: number; after: number };
    resumeText: string;
    jobDescription: string;
    result: TailorResumeResponse;
    status?: VersionStatus;
  }
): Promise<string> {
  const versionId = `v_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const path = `users/${userId}/versions/${versionId}`;

  const now = new Date();
  const formattedDate = now.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const payload = {
    id: versionId,
    userId,
    company: (data.company || 'Target Organization').slice(0, 150),
    role: (data.role || 'Target Role').slice(0, 150),
    scores: {
      before: Number(data.scores.before) || 0,
      after: Number(data.scores.after) || 0,
    },
    status: data.status || 'Draft',
    date: formattedDate,
    resumeText: data.resumeText || '',
    jobDescription: data.jobDescription || '',
    tailoredResume: data.result.tailoredResume || '',
    summaryOfImprovements: (data.result.summaryOfImprovements || '').slice(0, 2000),
    matchedKeywordsCount: data.result.matchedKeywords?.length || 0,
    gapsCount: data.result.gaps?.length || 0,
    changesCount: data.result.changes?.length || 0,
    fullResult: data.result,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const versionRef = doc(db, 'users', userId, 'versions', versionId);
    await setDoc(versionRef, payload);
    return versionId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function updateVersionStatus(
  userId: string,
  versionId: string,
  status: VersionStatus
): Promise<void> {
  const path = `users/${userId}/versions/${versionId}`;
  try {
    const versionRef = doc(db, 'users', userId, 'versions', versionId);
    await updateDoc(versionRef, {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteResumeVersion(userId: string, versionId: string): Promise<void> {
  const path = `users/${userId}/versions/${versionId}`;
  try {
    const versionRef = doc(db, 'users', userId, 'versions', versionId);
    await deleteDoc(versionRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeToUserVersions(
  userId: string,
  onUpdate: (versions: SavedVersion[]) => void,
  onError?: (err: any) => void
): () => void {
  const path = `users/${userId}/versions`;
  const versionsCol = collection(db, 'users', userId, 'versions');

  return onSnapshot(
    versionsCol,
    (snapshot) => {
      const items: SavedVersion[] = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        items.push({
          id: docSnap.id,
          userId: d.userId,
          company: d.company,
          role: d.role,
          scores: d.scores,
          status: d.status,
          date: d.date,
          resumeText: d.resumeText,
          jobDescription: d.jobDescription,
          tailoredResume: d.tailoredResume,
          summaryOfImprovements: d.summaryOfImprovements,
          matchedKeywordsCount: d.matchedKeywordsCount || 0,
          gapsCount: d.gapsCount || 0,
          changesCount: d.changesCount || 0,
          fullResult: d.fullResult,
        });
      });

      // Sort client-side by date / id descending so no composite index error is triggered
      items.sort((a, b) => b.id.localeCompare(a.id));
      onUpdate(items);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function syncUserProfile(user: {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}): Promise<void> {
  const path = `users/${user.uid}`;
  try {
    const userRef = doc(db, 'users', user.uid);
    await setDoc(
      userRef,
      {
        userId: user.uid,
        email: user.email || '',
        displayName: user.displayName || '',
        photoURL: user.photoURL || '',
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
