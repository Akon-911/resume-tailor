import React, { useState } from 'react';
import {
  X,
  History,
  FolderOpen,
  Trash2,
  ExternalLink,
  Search,
  LogIn,
  CheckCircle2,
  Calendar,
  Building,
  Briefcase,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { SavedVersion, VersionStatus, updateVersionStatus, deleteResumeVersion } from '../firebase/versionsService';
import { User } from 'firebase/auth';

interface VersionsSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  versions: SavedVersion[];
  currentUser: User | null;
  onSignIn: () => void;
  onLoadVersion: (version: SavedVersion) => void;
  activeVersionId: string | null;
}

export const STATUS_CONFIG: Record<
  VersionStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  Draft: {
    label: 'Draft',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    dotClass: 'bg-slate-400',
  },
  Applied: {
    label: 'Applied',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    dotClass: 'bg-blue-500',
  },
  Interview: {
    label: 'Interview',
    badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
    dotClass: 'bg-purple-500',
  },
  Offer: {
    label: 'Offer',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
  },
  Rejected: {
    label: 'Rejected',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-400',
  },
};

const ALL_STATUSES: VersionStatus[] = ['Draft', 'Applied', 'Interview', 'Offer', 'Rejected'];

export const VersionsSidebar: React.FC<VersionsSidebarProps> = ({
  isOpen,
  onClose,
  versions,
  currentUser,
  onSignIn,
  onLoadVersion,
  activeVersionId,
}) => {
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  if (!isOpen) return null;

  const filteredVersions = versions.filter((v) => {
    const matchesFilter = filterStatus === 'all' || v.status === filterStatus;
    const matchesSearch =
      v.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.role.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleStatusChange = async (
    e: React.ChangeEvent<HTMLSelectElement>,
    version: SavedVersion
  ) => {
    if (!currentUser) return;
    const newStatus = e.target.value as VersionStatus;
    await updateVersionStatus(currentUser.uid, version.id, newStatus);
  };

  const handleDelete = async (e: React.MouseEvent, version: SavedVersion) => {
    e.stopPropagation();
    if (!currentUser) return;
    if (confirm(`Delete saved version for ${version.company}?`)) {
      setDeletingId(version.id);
      await deleteResumeVersion(currentUser.uid, version.id);
      setDeletingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden no-print animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col border-l border-slate-200">
          {/* Header */}
          <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                <History className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Resume Versions
                </h3>
                <p className="text-xs text-slate-500">
                  {currentUser ? `${versions.length} versions saved in Firestore` : 'Sign in to sync versions'}
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              title="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Authentication Banner if not signed in */}
          {!currentUser && (
            <div className="p-4 bg-blue-50/60 border-b border-blue-100 flex flex-col gap-2">
              <div className="flex items-start space-x-2.5 text-xs text-blue-900">
                <Sparkles className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>
                  Sign in with Google to automatically save every tailored resume to your private Firestore database.
                </span>
              </div>
              <button
                onClick={onSignIn}
                className="inline-flex items-center justify-center space-x-2 px-3 py-2 bg-white text-slate-700 hover:bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold shadow-2xs transition-colors self-start mt-1"
              >
                <LogIn className="w-3.5 h-3.5 text-blue-600" />
                <span>Sign in with Google</span>
              </button>
            </div>
          )}

          {/* Filter Toolbar */}
          {currentUser && (
            <div className="p-4 border-b border-slate-100 space-y-3 bg-white">
              {/* Search */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filter by company or role..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              {/* Status Pills */}
              <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 text-xs">
                <button
                  onClick={() => setFilterStatus('all')}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors shrink-0 ${
                    filterStatus === 'all'
                      ? 'bg-slate-800 text-white font-semibold'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  All ({versions.length})
                </button>
                {ALL_STATUSES.map((st) => {
                  const count = versions.filter((v) => v.status === st).length;
                  return (
                    <button
                      key={st}
                      onClick={() => setFilterStatus(st)}
                      className={`px-2 py-1 rounded-md font-medium transition-colors shrink-0 ${
                        filterStatus === st
                          ? 'bg-blue-600 text-white font-semibold'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {st} {count > 0 && `(${count})`}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Versions List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50">
            {currentUser && filteredVersions.length === 0 && (
              <div className="py-16 text-center text-slate-500">
                <FolderOpen className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-700">No saved versions found</p>
                <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                  {searchQuery || filterStatus !== 'all'
                    ? 'No versions match your current search or status filter.'
                    : 'Tailor a resume and it will automatically be saved here with company, role, scores, and status.'}
                </p>
              </div>
            )}

            {currentUser &&
              filteredVersions.map((version) => {
                const isActive = activeVersionId === version.id;
                const statusInfo = STATUS_CONFIG[version.status] || STATUS_CONFIG.Draft;
                const delta = Math.max(0, version.scores.after - version.scores.before);

                return (
                  <div
                    key={version.id}
                    onClick={() => onLoadVersion(version)}
                    className={`p-4 rounded-xl border text-left transition-all cursor-pointer relative group ${
                      isActive
                        ? 'bg-blue-50/70 border-blue-300 ring-2 ring-blue-500/10 shadow-xs'
                        : 'bg-white border-slate-200/80 hover:border-blue-200 hover:shadow-xs'
                    }`}
                  >
                    {/* Header line: Role and Company */}
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center space-x-1.5 font-bold text-xs sm:text-sm text-slate-900 truncate">
                          <Briefcase className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span className="truncate">{version.role}</span>
                        </div>
                        <div className="flex items-center space-x-1.5 text-xs text-slate-500 mt-0.5 truncate">
                          <Building className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="truncate">{version.company}</span>
                        </div>
                      </div>

                      {/* Delete button */}
                      <button
                        onClick={(e) => handleDelete(e, version)}
                        disabled={deletingId === version.id}
                        className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-600 p-1 rounded transition-opacity"
                        title="Delete this saved version"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Scores & Date line */}
                    <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-100 text-xs">
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-slate-700">
                          {version.scores.before} →{' '}
                          <span className="text-emerald-700 font-bold">
                            {version.scores.after}
                          </span>
                        </span>
                        {delta > 0 && (
                          <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200/60">
                            +{delta}%
                          </span>
                        )}
                      </div>

                      <div className="flex items-center space-x-1 text-[11px] text-slate-400">
                        <Calendar className="w-3 h-3" />
                        <span>{version.date}</span>
                      </div>
                    </div>

                    {/* Status Pipeline Picker */}
                    <div
                      className="mt-2.5 flex items-center justify-between"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center space-x-1.5">
                        <span className={`w-2 h-2 rounded-full ${statusInfo.dotClass}`} />
                        <span className="text-[11px] text-slate-500 font-medium">Status:</span>
                      </div>

                      <select
                        value={version.status}
                        onChange={(e) => handleStatusChange(e, version)}
                        className={`text-xs font-semibold px-2 py-0.5 rounded-md border focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors ${statusInfo.badgeClass}`}
                      >
                        {ALL_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    {isActive && (
                      <div className="mt-2 text-[10px] font-bold text-blue-700 uppercase tracking-wider flex items-center space-x-1">
                        <CheckCircle2 className="w-3 h-3 text-blue-600" />
                        <span>Currently Open in Editor</span>
                      </div>
                    )}
                  </div>
                );
              })}
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-slate-200 bg-white flex items-center justify-between text-xs text-slate-500">
            <span>Firestore: users/{currentUser?.uid ? `${currentUser.uid.slice(0, 8)}...` : '{uid}'}/versions</span>
            <button
              onClick={onClose}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
