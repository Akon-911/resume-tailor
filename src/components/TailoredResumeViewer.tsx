import React, { useState } from 'react';
import { Copy, Check, Download, Printer, Edit3, Eye, Split, FileCheck } from 'lucide-react';

interface TailoredResumeViewerProps {
  originalResume: string;
  tailoredResume: string;
  onUpdateTailoredResume?: (updated: string) => void;
}

export const TailoredResumeViewer: React.FC<TailoredResumeViewerProps> = ({
  originalResume,
  tailoredResume,
  onUpdateTailoredResume,
}) => {
  const [viewMode, setViewMode] = useState<'tailored' | 'side-by-side' | 'edit'>('tailored');
  const [isCopied, setIsCopied] = useState(false);
  const [editableResume, setEditableResume] = useState(tailoredResume);

  // Sync state if tailoredResume prop updates
  React.useEffect(() => {
    setEditableResume(tailoredResume);
  }, [tailoredResume]);

  const handleCopy = () => {
    navigator.clipboard.writeText(editableResume);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([editableResume], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Tailored_Resume_ATS.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setEditableResume(val);
    if (onUpdateTailoredResume) {
      onUpdateTailoredResume(val);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      {/* Header Toolbar */}
      <div className="p-4 sm:p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-1.5 rounded-lg bg-blue-50 text-blue-700">
              <FileCheck className="w-4 h-4" />
            </span>
            <h3 className="text-base font-bold text-slate-900">
              Tailored Resume Document
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Polished, ATS-ready formatting ready for direct submission or export.
          </p>
        </div>

        {/* View Mode Switcher and Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Mode Switcher */}
          <div className="inline-flex p-1 bg-slate-100 rounded-xl text-xs font-medium text-slate-600">
            <button
              onClick={() => setViewMode('tailored')}
              className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition-all ${
                viewMode === 'tailored'
                  ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                  : 'hover:text-slate-900'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Full View</span>
            </button>
            <button
              onClick={() => setViewMode('side-by-side')}
              className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition-all ${
                viewMode === 'side-by-side'
                  ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                  : 'hover:text-slate-900'
              }`}
            >
              <Split className="w-3.5 h-3.5" />
              <span>Side-by-Side</span>
            </button>
            <button
              onClick={() => setViewMode('edit')}
              className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition-all ${
                viewMode === 'edit'
                  ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                  : 'hover:text-slate-900'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Text</span>
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-1.5">
            <button
              onClick={handleCopy}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-2xs transition-colors"
              title="Copy entire resume to clipboard"
            >
              {isCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-white" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>

            <button
              onClick={handleDownloadTxt}
              className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors border border-slate-200/60"
              title="Download TXT format"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Download</span>
            </button>

            <button
              onClick={handlePrint}
              className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors border border-slate-200/60"
              title="Print or Save as PDF"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Print / PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* Document Area */}
      <div className="p-4 sm:p-6 bg-slate-100/60">
        {viewMode === 'tailored' && (
          <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-xs border border-slate-200 p-8 sm:p-12 resume-sheet">
            <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm text-slate-800 leading-relaxed font-normal selection:bg-blue-100">
              {editableResume}
            </pre>
          </div>
        )}

        {viewMode === 'side-by-side' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Original Resume Side */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Original Resume
                </span>
                <span className="text-[11px] text-slate-400">Baseline</span>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-xs text-slate-600 leading-relaxed max-h-[600px] overflow-y-auto pr-2">
                {originalResume}
              </pre>
            </div>

            {/* Tailored Resume Side */}
            <div className="bg-white rounded-xl border border-emerald-200 p-5 shadow-2xs bg-emerald-50/20">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-emerald-100">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center space-x-1">
                  <span>Tailored Version</span>
                </span>
                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                  Optimized
                </span>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-xs text-slate-800 leading-relaxed max-h-[600px] overflow-y-auto pr-2">
                {editableResume}
              </pre>
            </div>
          </div>
        )}

        {viewMode === 'edit' && (
          <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-xs border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-700">
                Edit Tailored Resume Directly:
              </span>
              <span className="text-xs text-slate-400">
                Changes persist for copying and PDF export
              </span>
            </div>
            <textarea
              value={editableResume}
              onChange={handleEditChange}
              rows={24}
              className="w-full p-4 font-mono text-xs text-slate-800 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white leading-relaxed resize-y"
              placeholder="Paste or edit resume text here..."
            />
          </div>
        )}
      </div>
    </div>
  );
};
