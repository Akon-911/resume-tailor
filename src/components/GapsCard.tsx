import React, { useState } from 'react';
import { AlertCircle, ShieldCheck, MessageSquare, Lightbulb, Copy, Check, Filter, Search, Compass } from 'lucide-react';
import { ResumeGap } from '../server/geminiService';

interface GapsCardProps {
  gaps: ResumeGap[];
}

export const GapsCard: React.FC<GapsCardProps> = ({ gaps }) => {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = ['all', ...Array.from(new Set(gaps.map((g) => g.category)))];

  const filteredGaps = gaps.filter((g) => {
    const matchesSearch =
      g.requirement.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.honestAdvice.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.suggestedTalkingPoint.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === 'all' || g.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const handleCopy = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      {/* Integrity & Factual Assurance Banner */}
      <div className="bg-emerald-50/70 border-b border-emerald-100/90 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start space-x-3.5">
          <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800 shrink-0 mt-0.5">
            <ShieldCheck className="w-5 h-5 text-emerald-700" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-200/60 px-2 py-0.5 rounded">
                Strict Rule: Never Invent
              </span>
              <span className="text-xs text-emerald-900/80 font-medium">
                Zero-Fabrication Guarantee
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900 mt-1">
              Honest Gap Analysis & Strategic Advice
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed max-w-2xl">
              We never fabricate jobs, dates, numbers, or unverified skills. Any qualification the job asks
              for that your resume genuinely lacks is highlighted below with actionable, honest advice on how to bridge it.
            </p>
          </div>
        </div>

        <div className="text-left sm:text-right shrink-0">
          <span className="inline-flex items-center px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
            <AlertCircle className="w-3.5 h-3.5 text-amber-600 mr-1.5" />
            <span>{gaps.length} Unmatched Requirement{gaps.length === 1 ? '' : 's'}</span>
          </span>
        </div>
      </div>

      {/* Toolbar */}
      <div className="p-4 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white">
        <div className="flex items-center space-x-2 overflow-x-auto pb-1 sm:pb-0">
          <span className="text-xs font-medium text-slate-400 flex items-center space-x-1 shrink-0">
            <Filter className="w-3.5 h-3.5" />
            <span>Category:</span>
          </span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors shrink-0 ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white font-semibold shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat === 'all' ? `All (${gaps.length})` : cat}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search gaps or advice..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Gaps List */}
      <div className="p-6 bg-slate-50/50 space-y-4">
        {filteredGaps.map((gap, idx) => (
          <div
            key={idx}
            className="bg-white rounded-xl border border-slate-200/80 shadow-2xs overflow-hidden transition-all hover:shadow-sm"
          >
            {/* Gap Header */}
            <div className="px-5 py-3.5 bg-slate-50/80 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center space-x-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                <h4 className="text-sm font-bold text-slate-900">
                  {gap.requirement}
                </h4>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-200/80 text-slate-700">
                  {gap.category}
                </span>
              </div>

              {gap.impactOnScore && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200/60 self-start sm:self-auto">
                  {gap.impactOnScore}
                </span>
              )}
            </div>

            <div className="p-5 space-y-4">
              {/* Honest Advice */}
              <div className="flex items-start space-x-3 p-3.5 rounded-xl bg-blue-50/40 border border-blue-100">
                <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs font-bold text-slate-900 block mb-1">
                    Honest Advice & Bridging Strategy
                  </span>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {gap.honestAdvice}
                  </p>
                </div>
              </div>

              {/* Suggested Interview Talking Point */}
              {gap.suggestedTalkingPoint && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-slate-800 flex items-center space-x-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
                      <span>Authentic Interview Talking Point</span>
                    </span>
                    <button
                      onClick={() => handleCopy(gap.suggestedTalkingPoint, idx)}
                      className="inline-flex items-center space-x-1 text-xs text-blue-600 hover:text-blue-800 font-medium px-2 py-0.5 rounded hover:bg-blue-50 transition-colors"
                      title="Copy talking point"
                    >
                      {copiedIdx === idx ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span className="text-emerald-700">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <blockquote className="text-xs text-slate-700 italic border-l-2 border-blue-400 pl-3 leading-relaxed">
                    "{gap.suggestedTalkingPoint}"
                  </blockquote>
                </div>
              )}
            </div>
          </div>
        ))}

        {filteredGaps.length === 0 && (
          <div className="py-12 text-center bg-white rounded-xl border border-slate-200 p-8">
            <Compass className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
            <h4 className="text-sm font-bold text-slate-800">
              {searchQuery ? 'No matching gaps found' : 'No Critical Gaps Identified!'}
            </h4>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              {searchQuery
                ? `No gaps match your search term "${searchQuery}".`
                : 'Your resume directly covers all key core requirements and technical competencies specified in the job posting.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
