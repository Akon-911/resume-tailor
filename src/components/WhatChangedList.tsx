import React, { useState } from 'react';
import { ArrowRight, Copy, Check, Sparkles, Lightbulb, GitCompare, Layers } from 'lucide-react';
import { ResumeChange } from '../server/geminiService';

interface WhatChangedListProps {
  changes: ResumeChange[];
}

export const WhatChangedList: React.FC<WhatChangedListProps> = ({ changes }) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedSection, setSelectedSection] = useState<string>('all');

  const sections = Array.from(new Set(changes.map((c) => c.section)));

  const filteredChanges =
    selectedSection === 'all'
      ? changes
      : changes.filter((c) => c.section === selectedSection);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-slate-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="p-1.5 rounded-lg bg-blue-50 text-blue-700">
                <GitCompare className="w-4 h-4" />
              </span>
              <h3 className="text-base font-bold text-slate-900">
                What Changed (Old Wording → New Wording)
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Detailed breakdown of how passive bullet points and descriptions were rewritten into high-impact STAR metrics.
            </p>
          </div>

          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/60 self-start sm:self-auto">
            {changes.length} Rewritten Enhancements
          </span>
        </div>

        {/* Section Filter Pills */}
        {sections.length > 1 && (
          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center space-x-2 overflow-x-auto pb-1">
            <span className="text-xs font-medium text-slate-500 flex items-center space-x-1 shrink-0">
              <Layers className="w-3.5 h-3.5" />
              <span>Section:</span>
            </span>
            <button
              onClick={() => setSelectedSection('all')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors shrink-0 ${
                selectedSection === 'all'
                  ? 'bg-blue-600 text-white font-semibold shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All Sections ({changes.length})
            </button>
            {sections.map((sec) => (
              <button
                key={sec}
                onClick={() => setSelectedSection(sec)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors shrink-0 ${
                  selectedSection === sec
                    ? 'bg-blue-600 text-white font-semibold shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {sec}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Changes List */}
      <div className="p-6 bg-slate-50/50 space-y-5">
        {filteredChanges.map((change, idx) => (
          <div
            key={change.id || `change-${idx}`}
            className="bg-white rounded-xl border border-slate-200/80 shadow-2xs overflow-hidden transition-all hover:shadow-sm"
          >
            {/* Card Header */}
            <div className="px-4 py-2.5 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between">
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-200/70 text-slate-700">
                {change.section}
              </span>
              <button
                onClick={() => handleCopy(change.newText, change.id)}
                className="inline-flex items-center space-x-1 text-xs text-blue-600 hover:text-blue-800 font-medium px-2 py-1 rounded hover:bg-blue-50 transition-colors"
                title="Copy new tailored wording"
              >
                {copiedId === change.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy rewrite</span>
                  </>
                )}
              </button>
            </div>

            {/* Comparison Grid */}
            <div className="p-4 sm:p-5">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
                {/* Old Wording */}
                <div className="flex flex-col justify-between p-3.5 rounded-lg bg-rose-50/40 border border-rose-200/60">
                  <div>
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-rose-700 mb-1.5">
                      Original Wording
                    </span>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed line-through decoration-rose-300 decoration-1">
                      {change.oldText}
                    </p>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-2 font-medium">
                    Passive / Generic
                  </span>
                </div>

                {/* New Wording */}
                <div className="flex flex-col justify-between p-3.5 rounded-lg bg-emerald-50/50 border border-emerald-200/80">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="inline-flex items-center space-x-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                        <Sparkles className="w-3 h-3 text-emerald-600" />
                        <span>Tailored Rewrite</span>
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm font-medium text-slate-900 leading-relaxed">
                      {change.newText}
                    </p>
                  </div>
                  <span className="text-[10px] text-emerald-700 mt-2 font-semibold flex items-center space-x-1">
                    <span>✓ High-impact STAR formulation</span>
                  </span>
                </div>
              </div>

              {/* Rationale and Keywords Added */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-start space-x-2 text-xs text-slate-600">
                  <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <span className="leading-snug">
                    <strong className="text-slate-800">Strategy:</strong>{' '}
                    {change.reason}
                  </span>
                </div>

                {change.keywordsAdded && change.keywordsAdded.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                      Keywords Added:
                    </span>
                    {change.keywordsAdded.map((kw, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200/60"
                      >
                        +{kw}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
