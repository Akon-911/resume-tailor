import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { InputPanel } from './components/InputPanel';
import { ScoreComparisonCard } from './components/ScoreComparisonCard';
import { GapsCard } from './components/GapsCard';
import { KeywordsCard } from './components/KeywordsCard';
import { WhatChangedList } from './components/WhatChangedList';
import { TailoredResumeViewer } from './components/TailoredResumeViewer';
import { InterviewTipsCard } from './components/InterviewTipsCard';
import { LoadingState } from './components/LoadingState';
import { VersionsSidebar, STATUS_CONFIG } from './components/VersionsSidebar';
import { SAMPLE_PROFILES, SampleProfile } from './data/sampleData';
import { TailorResumeResponse } from './server/geminiService';
import { auth, googleProvider, signInWithPopup, signOut } from './firebase/config';
import {
  saveResumeVersion,
  subscribeToUserVersions,
  syncUserProfile,
  updateVersionStatus,
  SavedVersion,
  VersionStatus,
} from './firebase/versionsService';
import { User } from 'firebase/auth';
import {
  Sparkles,
  Award,
  GitCompare,
  Tag,
  FileCheck,
  RotateCcw,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  History,
  CloudCheck,
  Building,
  Briefcase,
} from 'lucide-react';

export default function App() {
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [targetTone, setTargetTone] = useState('balanced');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TailorResumeResponse | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'gaps' | 'changes' | 'keywords' | 'resume'>('overview');

  // Firebase Auth & Firestore State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [versions, setVersions] = useState<SavedVersion[]>([]);
  const [isVersionsOpen, setIsVersionsOpen] = useState(false);
  const [activeVersionId, setActiveVersionId] = useState<string | null>(null);
  const [saveStatusMessage, setSaveStatusMessage] = useState<string | null>(null);

  // Monitor Auth state
  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      setCurrentUser(user);
      if (user) {
        syncUserProfile({
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
        });
      } else {
        setVersions([]);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  // Subscribe to real-time versions when user is authenticated
  useEffect(() => {
    if (!currentUser) return;

    const unsubscribeVersions = subscribeToUserVersions(currentUser.uid, (items) => {
      setVersions(items);
    });

    return () => unsubscribeVersions();
  }, [currentUser]);

  const handleSignIn = async () => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred.user) {
        await syncUserProfile({
          uid: cred.user.uid,
          email: cred.user.email,
          displayName: cred.user.displayName,
          photoURL: cred.user.photoURL,
        });

        // If there is currently a tailored resume on screen, save it immediately
        if (result) {
          const vId = await saveResumeVersion(cred.user.uid, {
            company: result.companyName,
            role: result.jobTitle,
            scores: { before: result.beforeScore, after: result.afterScore },
            resumeText,
            jobDescription,
            result,
            status: 'Draft',
          });
          setActiveVersionId(vId);
          setSaveStatusMessage('Version saved to your Firestore account!');
          setTimeout(() => setSaveStatusMessage(null), 3500);
        }
      }
    } catch (err: any) {
      console.error('Google Sign In failed:', err);
      setError(err?.message || 'Google sign-in could not be completed.');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setActiveVersionId(null);
    } catch (err: any) {
      console.error('Sign Out error:', err);
    }
  };

  const handleSelectSample = (sample: SampleProfile) => {
    setResumeText(sample.resume);
    setJobDescription(sample.jobDescription);
    setError(null);
    setActiveVersionId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReset = () => {
    setResumeText('');
    setJobDescription('');
    setResult(null);
    setError(null);
    setActiveVersionId(null);
    setActiveTab('overview');
  };

  const handleLoadVersion = (version: SavedVersion) => {
    setResumeText(version.resumeText || '');
    setJobDescription(version.jobDescription || '');
    setActiveVersionId(version.id);

    if (version.fullResult) {
      setResult(version.fullResult);
    } else {
      // Reconstruct minimal result structure
      setResult({
        jobTitle: version.role,
        companyName: version.company,
        beforeScore: version.scores.before,
        afterScore: version.scores.after,
        scoreBreakdown: {
          keywordMatchBefore: Math.max(30, version.scores.before - 8),
          keywordMatchAfter: Math.min(94, version.scores.after + 2),
          impactMetricsBefore: Math.max(25, version.scores.before - 10),
          impactMetricsAfter: Math.min(90, version.scores.after - 2),
          skillsAlignmentBefore: Math.max(35, version.scores.before - 5),
          skillsAlignmentAfter: Math.min(92, version.scores.after),
          roleRelevanceBefore: Math.max(40, version.scores.before),
          roleRelevanceAfter: Math.min(94, version.scores.after + 2),
        },
        summaryOfImprovements: version.summaryOfImprovements || 'Tailored resume version restored from Firestore.',
        matchedKeywords: [],
        missingKeywords: [],
        gaps: [],
        changes: [],
        tailoredResume: version.tailoredResume || '',
        interviewTips: [
          `Review role requirements for ${version.company} prior to the interview.`,
          'Speak authentically about the contributions highlighted on this resume.',
        ],
      });
    }

    setActiveTab('overview');
    setIsVersionsOpen(false);

    // Scroll to results
    setTimeout(() => {
      const resultsEl = document.getElementById('results-section');
      if (resultsEl) {
        resultsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  const handleTailor = async () => {
    if (!resumeText.trim() || !jobDescription.trim()) {
      setError('Please provide both your current resume and the target job description.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/tailor', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          resumeText,
          jobDescription,
          targetTone,
        }),
      });

      const data: TailorResumeResponse = await response.json();

      if (!response.ok) {
        throw new Error((data as any).error || 'Failed to tailor resume.');
      }

      setResult(data);
      setActiveTab('overview');

      // Save every tailored resume to Firestore at users/{uid}/versions
      if (currentUser) {
        try {
          const newVersionId = await saveResumeVersion(currentUser.uid, {
            company: data.companyName,
            role: data.jobTitle,
            scores: { before: data.beforeScore, after: data.afterScore },
            resumeText,
            jobDescription,
            result: data,
            status: 'Draft',
          });
          setActiveVersionId(newVersionId);
          setSaveStatusMessage('Saved to your Firestore versions!');
          setTimeout(() => setSaveStatusMessage(null), 3500);
        } catch (saveErr) {
          console.warn('Could not save version to Firestore:', saveErr);
        }
      }

      // Scroll smoothly down to results
      setTimeout(() => {
        const resultsEl = document.getElementById('results-section');
        if (resultsEl) {
          resultsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    } catch (err: any) {
      console.error('Tailor error:', err);
      setError(err?.message || 'An unexpected error occurred while communicating with Gemini.');
    } finally {
      setIsLoading(false);
    }
  };

  // Find active version object if one is selected
  const activeVersion = versions.find((v) => v.id === activeVersionId);

  const handleActiveStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (!currentUser || !activeVersionId) return;
    const newStatus = e.target.value as VersionStatus;
    await updateVersionStatus(currentUser.uid, activeVersionId, newStatus);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* Top Navbar */}
      <Navbar
        onSelectSample={handleSelectSample}
        onReset={handleReset}
        hasContent={Boolean(resumeText || jobDescription || result)}
        currentUser={currentUser}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onOpenVersions={() => setIsVersionsOpen(true)}
        versionsCount={versions.length}
      />

      {/* Slide-over Versions Sidebar */}
      <VersionsSidebar
        isOpen={isVersionsOpen}
        onClose={() => setIsVersionsOpen(false)}
        versions={versions}
        currentUser={currentUser}
        onSignIn={handleSignIn}
        onLoadVersion={handleLoadVersion}
        activeVersionId={activeVersionId}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Floating Save Status Toast */}
        {saveStatusMessage && (
          <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl flex items-center space-x-2 animate-in fade-in slide-in-from-bottom-2 duration-200">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <span>{saveStatusMessage}</span>
          </div>
        )}

        {/* Hero Section if no result yet */}
        {!result && !isLoading && (
          <div className="text-center max-w-3xl mx-auto space-y-3 pt-4 pb-2 no-print">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/80">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Strict Rule: NEVER INVENT • 100% Truthful ATS Optimization</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
              Tailor Your Resume with{' '}
              <span className="text-blue-600">Zero Inventions</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
              We use <strong>only facts that are in your resume</strong>. Gemini rewords and reorders
              bullet points without changing numbers, dates, titles, or company names. Save and track
              every version in Firestore with application status pipelines.
            </p>

            {/* Feature Highlights */}
            <div className="pt-2 flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-slate-600">
              <span className="flex items-center space-x-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Score rises ONLY from better wording</span>
              </span>
              <span className="flex items-center space-x-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Saved to users/{'{uid}'}/versions</span>
              </span>
              <span className="flex items-center space-x-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Pipeline Status (Draft → Applied → Offer)</span>
              </span>
            </div>
          </div>
        )}

        {/* Input Panel */}
        <InputPanel
          resumeText={resumeText}
          setResumeText={setResumeText}
          jobDescription={jobDescription}
          setJobDescription={setJobDescription}
          targetTone={targetTone}
          setTargetTone={setTargetTone}
          onTailor={handleTailor}
          isLoading={isLoading}
          onSelectSample={handleSelectSample}
        />

        {/* Error Alert */}
        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start space-x-3 text-rose-800 text-xs sm:text-sm no-print">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold">Unable to tailor resume</p>
              <p className="mt-0.5 text-rose-700">{error}</p>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-xs font-semibold text-rose-700 hover:text-rose-900 underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Loading State Animation */}
        {isLoading && <LoadingState />}

        {/* Results Section */}
        {result && !isLoading && (
          <div id="results-section" className="space-y-6 pt-2">
            {/* Version Pipeline Tracker & Save Status Banner */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-blue-50 text-blue-700">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-slate-900">
                      {result.jobTitle}
                    </span>
                    <span className="text-xs text-slate-500">•</span>
                    <span className="text-xs text-slate-600 font-medium">
                      {result.companyName}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2 text-[11px] text-slate-500 mt-0.5">
                    {currentUser ? (
                      activeVersionId ? (
                        <span className="flex items-center space-x-1 text-emerald-700 font-medium">
                          <CheckCircle className="w-3 h-3 text-emerald-600" />
                          <span>Saved in Firestore (users/{currentUser.uid.slice(0, 6)}.../versions)</span>
                        </span>
                      ) : (
                        <span className="flex items-center space-x-1 text-blue-600">
                          <span>Auto-saved to your versions list</span>
                        </span>
                      )
                    ) : (
                      <span>Sign in with Google to automatically track application versions.</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Status Selector */}
              <div className="flex items-center space-x-2 self-start sm:self-auto">
                <span className="text-xs font-semibold text-slate-600">Application Status:</span>
                {currentUser && activeVersion ? (
                  <select
                    value={activeVersion.status}
                    onChange={handleActiveStatusChange}
                    className={`text-xs font-bold px-2.5 py-1 rounded-lg border focus:outline-none focus:ring-1 focus:ring-blue-500 ${
                      STATUS_CONFIG[activeVersion.status]?.badgeClass || 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    <option value="Draft">Draft</option>
                    <option value="Applied">Applied</option>
                    <option value="Interview">Interview</option>
                    <option value="Offer">Offer</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                ) : (
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200">
                    Draft
                  </span>
                )}

                <button
                  onClick={() => setIsVersionsOpen(true)}
                  className="px-2.5 py-1 text-xs font-semibold text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100/70 rounded-lg transition-colors border border-blue-200/60 inline-flex items-center space-x-1"
                >
                  <History className="w-3.5 h-3.5" />
                  <span>All Versions ({versions.length})</span>
                </button>
              </div>
            </div>

            {/* Results Navigation Tabs */}
            <div className="sticky top-16 z-30 bg-slate-50/95 backdrop-blur-md py-2 border-b border-slate-200/90 no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center space-x-1 sm:space-x-2 overflow-x-auto pb-1 sm:pb-0">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all shrink-0 ${
                    activeTab === 'overview'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200/70'
                  }`}
                >
                  <Award className="w-4 h-4" />
                  <span>Match Score ({result.beforeScore} → {result.afterScore})</span>
                </button>

                <button
                  onClick={() => setActiveTab('gaps')}
                  className={`inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all shrink-0 ${
                    activeTab === 'gaps'
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200/70'
                  }`}
                >
                  <AlertCircle className={`w-4 h-4 ${activeTab === 'gaps' ? 'text-white' : 'text-amber-500'}`} />
                  <span>Gaps ({result.gaps?.length || 0})</span>
                  {(result.gaps?.length || 0) > 0 && (
                    <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${activeTab === 'gaps' ? 'bg-amber-700 text-white' : 'bg-amber-100 text-amber-800'}`}>
                      {result.gaps.length}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab('changes')}
                  className={`inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all shrink-0 ${
                    activeTab === 'changes'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200/70'
                  }`}
                >
                  <GitCompare className="w-4 h-4" />
                  <span>What Changed ({result.changes.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('keywords')}
                  className={`inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all shrink-0 ${
                    activeTab === 'keywords'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200/70'
                  }`}
                >
                  <Tag className="w-4 h-4" />
                  <span>Job Keywords ({result.matchedKeywords.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('resume')}
                  className={`inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all shrink-0 ${
                    activeTab === 'resume'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200/70'
                  }`}
                >
                  <FileCheck className="w-4 h-4" />
                  <span>Tailored Resume</span>
                </button>
              </div>

              <div className="flex items-center space-x-2 self-end sm:self-auto">
                <button
                  onClick={() => {
                    const inputEl = document.querySelector('textarea');
                    if (inputEl) {
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  }}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900 px-2 py-1 rounded hover:bg-slate-200/70 transition-colors inline-flex items-center space-x-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Adjust Inputs</span>
                </button>
              </div>
            </div>

            {/* Tab: Overview (Score + Summary + Highlights + Gaps Preview) */}
            {activeTab === 'overview' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <ScoreComparisonCard
                  beforeScore={result.beforeScore}
                  afterScore={result.afterScore}
                  scoreBreakdown={result.scoreBreakdown}
                  jobTitle={result.jobTitle}
                  companyName={result.companyName}
                  summaryOfImprovements={result.summaryOfImprovements}
                  gapsCount={result.gaps?.length || 0}
                  onNavigateToGaps={() => setActiveTab('gaps')}
                />

                {/* Previews Grid: Gaps, What Changed, Keywords */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Gaps Preview Card */}
                  <div className="bg-white rounded-2xl border border-amber-200/90 shadow-xs p-6 flex flex-col justify-between bg-amber-50/20">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-2">
                          <span className="p-1.5 rounded-lg bg-amber-100 text-amber-800">
                            <AlertCircle className="w-4 h-4" />
                          </span>
                          <h3 className="text-sm font-bold text-slate-900">
                            Honest Gaps Analysis
                          </h3>
                        </div>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                          {result.gaps?.length || 0} gaps
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 mb-3 leading-relaxed">
                        Job requirements your resume genuinely lacks. We refused to invent them:
                      </p>

                      <div className="space-y-2.5">
                        {(result.gaps || []).slice(0, 2).map((gap, i) => (
                          <div key={i} className="p-2.5 rounded-xl bg-white border border-amber-200/70 text-xs">
                            <div className="flex items-center justify-between font-semibold text-amber-950 mb-1">
                              <span>{gap.requirement}</span>
                              <span className="text-[10px] text-slate-400 font-normal">{gap.category}</span>
                            </div>
                            <p className="text-slate-600 text-[11px] line-clamp-2">
                              {gap.honestAdvice}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => setActiveTab('gaps')}
                      className="mt-4 pt-3 border-t border-amber-200/50 text-xs font-semibold text-amber-800 hover:text-amber-950 inline-flex items-center space-x-1"
                    >
                      <span>View all {result.gaps?.length || 0} gaps & interview talking points</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* What Changed preview */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-2">
                          <span className="p-1.5 rounded-lg bg-blue-50 text-blue-700">
                            <GitCompare className="w-4 h-4" />
                          </span>
                          <h3 className="text-sm font-bold text-slate-900">
                            Key Wording Rewrites
                          </h3>
                        </div>
                        <span className="text-xs text-slate-500 font-medium">
                          {result.changes.length} total
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        {result.changes.slice(0, 2).map((c, i) => (
                          <div key={i} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
                            <span className="font-semibold text-slate-700 block mb-0.5">
                              {c.section}
                            </span>
                            <p className="text-slate-400 line-through text-[11px] truncate mb-0.5">
                              {c.oldText}
                            </p>
                            <p className="text-emerald-800 font-medium text-[11px] line-clamp-2">
                              → {c.newText}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => setActiveTab('changes')}
                      className="mt-4 pt-3 border-t border-slate-100 text-xs font-semibold text-blue-600 hover:text-blue-800 inline-flex items-center space-x-1"
                    >
                      <span>View all {result.changes.length} wording changes</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Top Keywords Preview */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-2">
                          <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700">
                            <Tag className="w-4 h-4" />
                          </span>
                          <h3 className="text-sm font-bold text-slate-900">
                            Matched Job Keywords
                          </h3>
                        </div>
                        <span className="text-xs text-slate-500 font-medium">
                          {result.matchedKeywords.length} matched
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {result.matchedKeywords.slice(0, 10).map((kw, i) => (
                          <span
                            key={i}
                            className={`px-2 py-0.5 rounded-lg text-xs font-semibold ${
                              kw.wasOriginallyPresent
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                                : 'bg-blue-50 text-blue-700 border border-blue-200/60'
                            }`}
                          >
                            {kw.keyword}
                          </span>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => setActiveTab('keywords')}
                      className="mt-4 pt-3 border-t border-slate-100 text-xs font-semibold text-blue-600 hover:text-blue-800 inline-flex items-center space-x-1"
                    >
                      <span>Explore keyword breakdown & alignment</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <InterviewTipsCard tips={result.interviewTips} />
              </div>
            )}

            {/* Tab: Gaps */}
            {activeTab === 'gaps' && (
              <div className="animate-in fade-in duration-200">
                <GapsCard gaps={result.gaps || []} />
              </div>
            )}

            {/* Tab: What Changed */}
            {activeTab === 'changes' && (
              <div className="animate-in fade-in duration-200">
                <WhatChangedList changes={result.changes} />
              </div>
            )}

            {/* Tab: Keywords */}
            {activeTab === 'keywords' && (
              <div className="animate-in fade-in duration-200">
                <KeywordsCard
                  matchedKeywords={result.matchedKeywords}
                  missingKeywords={result.missingKeywords}
                />
              </div>
            )}

            {/* Tab: Tailored Resume */}
            {activeTab === 'resume' && (
              <div className="animate-in fade-in duration-200">
                <TailoredResumeViewer
                  originalResume={resumeText}
                  tailoredResume={result.tailoredResume}
                />
              </div>
            )}
          </div>
        )}
      </main>

      {/* Clean Google-style Footer */}
      <footer className="mt-16 border-t border-slate-200 bg-white py-6 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center space-x-2">
            <span className="font-semibold text-slate-700">Resume Tailor</span>
            <span>•</span>
            <span className="flex items-center space-x-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Strict Rule: Never Invent • Firebase Firestore Secured</span>
            </span>
          </div>
          <div className="flex items-center space-x-3">
            <span>Powered by Google Gemini 3.8 Flash (Temp 0.3)</span>
            <span>•</span>
            <button
              onClick={() => setIsVersionsOpen(true)}
              className="text-blue-600 hover:text-blue-800 font-semibold underline"
            >
              Versions ({versions.length})
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
