import React from 'react';
import { Sparkles, FileText, RotateCcw, ChevronDown, Check, History, LogIn, LogOut, User as UserIcon } from 'lucide-react';
import { SAMPLE_PROFILES, SampleProfile } from '../data/sampleData';
import { User } from 'firebase/auth';

interface NavbarProps {
  onSelectSample: (sample: SampleProfile) => void;
  onReset: () => void;
  hasContent: boolean;
  currentUser: User | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenVersions: () => void;
  versionsCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  onSelectSample,
  onReset,
  hasContent,
  currentUser,
  onSignIn,
  onSignOut,
  onOpenVersions,
  versionsCount,
}) => {
  const [dropdownOpen, setDropdownOpen] = React.useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);
  const userDropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Left: Google-style Brand */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 shadow-xs">
            <div className="relative">
              <FileText className="w-5 h-5 text-blue-600" />
              <Sparkles className="w-3.5 h-3.5 text-amber-500 absolute -top-1.5 -right-2 animate-pulse" />
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="font-bold text-lg tracking-tight text-slate-900">
                <span className="text-blue-600">Resume</span>{' '}
                <span className="text-slate-800">Tailor</span>
              </span>
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                Never Invent
              </span>
            </div>
            <p className="text-xs text-slate-500 hidden sm:block">
              Job Match Optimizer & Firestore Version History
            </p>
          </div>
        </div>

        {/* Right: Versions, Samples, Reset & Google Auth */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Versions Sidebar Toggle Button */}
          <button
            onClick={onOpenVersions}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg text-slate-700 bg-white hover:bg-slate-50 transition-colors border border-slate-200 shadow-2xs relative"
            title="Open saved versions in Firestore"
          >
            <History className="w-4 h-4 text-blue-600" />
            <span className="hidden sm:inline">Versions</span>
            {versionsCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                {versionsCount}
              </span>
            )}
          </button>

          {/* Sample profiles dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="inline-flex items-center space-x-2 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg text-slate-700 bg-slate-100 hover:bg-slate-200/80 transition-colors border border-slate-200/60"
              title="Load realistic sample resumes to test"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span className="hidden sm:inline">Try a Sample</span>
              <span className="sm:hidden">Sample</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-3 py-2 border-b border-slate-100">
                  <p className="text-xs font-semibold text-slate-900">
                    Sample Roles & Profiles
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Load pre-filled realistic resumes & job descriptions:
                  </p>
                </div>
                <div className="p-1">
                  {SAMPLE_PROFILES.map((sample) => (
                    <button
                      key={sample.id}
                      onClick={() => {
                        onSelectSample(sample);
                        setDropdownOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-blue-50 transition-colors flex items-start space-x-2.5 group"
                    >
                      <span className="inline-block px-1.5 py-0.5 text-[10px] font-medium rounded bg-slate-100 text-slate-700 group-hover:bg-blue-100 group-hover:text-blue-800 shrink-0 mt-0.5">
                        {sample.badge}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-800 group-hover:text-blue-700 truncate">
                          {sample.title}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Reset button */}
          {hasContent && (
            <button
              onClick={onReset}
              className="inline-flex items-center space-x-1.5 px-2.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              title="Clear all fields"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Reset</span>
            </button>
          )}

          {/* User / Google Sign-In */}
          {currentUser ? (
            <div className="relative" ref={userDropdownRef}>
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center space-x-2 p-1 pl-2 rounded-full border border-slate-200 hover:border-slate-300 bg-white transition-all shadow-2xs"
              >
                {currentUser.photoURL ? (
                  <img
                    src={currentUser.photoURL}
                    alt={currentUser.displayName || 'User'}
                    className="w-7 h-7 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
                    {currentUser.email?.charAt(0).toUpperCase() || 'U'}
                  </div>
                )}
                <span className="text-xs font-medium text-slate-700 max-w-[80px] sm:max-w-[120px] truncate hidden sm:inline">
                  {currentUser.displayName || currentUser.email}
                </span>
                <ChevronDown className="w-3 h-3 text-slate-400 mr-1" />
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-3.5 py-2 border-b border-slate-100">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {currentUser.displayName || 'Google User'}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {currentUser.email}
                    </p>
                  </div>
                  <div className="p-1">
                    <button
                      onClick={() => {
                        onOpenVersions();
                        setUserDropdownOpen(false);
                      }}
                      className="w-full text-left px-3 py-1.5 rounded-lg text-xs text-slate-700 hover:bg-slate-100 flex items-center space-x-2"
                    >
                      <History className="w-3.5 h-3.5 text-slate-500" />
                      <span>My Versions ({versionsCount})</span>
                    </button>
                    <button
                      onClick={() => {
                        onSignOut();
                        setUserDropdownOpen(false);
                      }}
                      className="w-full text-left px-3 py-1.5 rounded-lg text-xs text-rose-600 hover:bg-rose-50 flex items-center space-x-2 font-medium"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={onSignIn}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg text-slate-800 bg-white hover:bg-slate-50 border border-slate-300 shadow-2xs transition-colors"
              title="Sign in with Google to save versions"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Sign in</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
