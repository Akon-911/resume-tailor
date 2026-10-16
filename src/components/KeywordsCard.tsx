import React, { useState, useMemo } from 'react';
import { Check, Plus, AlertCircle, Search, Tag, Filter } from 'lucide-react';
import { MatchedKeyword, MissingKeyword } from '../server/geminiService';

interface KeywordsCardProps {
  matchedKeywords: MatchedKeyword[];
  missingKeywords: MissingKeyword[];
}

export const KeywordsCard: React.FC<KeywordsCardProps> = ({
  matchedKeywords,
  missingKeywords,
}) => {
  const [activeFilter, setActiveFilter] = useState<'all' | 'original' | 'new' | 'missing'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Extract unique categories
  const categories = useMemo(() => {
    const cats = new Set<string>();
    matchedKeywords.forEach((k) => cats.add(k.category));
    missingKeywords.forEach((k) => cats.add(k.category));
    return ['all', ...Array.from(cats)];
  }, [matchedKeywords, missingKeywords]);

  // Filtered lists
  const filteredKeywords = useMemo(() => {
    return matchedKeywords.filter((k) => {
      const matchesSearch =
        k.keyword.toLowerCase().includes(searchQuery.toLowerCase()) ||
        k.context.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        selectedCategory === 'all' || k.category.toLowerCase() === selectedCategory.toLowerCase();

      if (!matchesSearch || !matchesCategory) return false;

      if (activeFilter === 'original') return k.wasOriginallyPresent;
      if (activeFilter === 'new') return !k.wasOriginallyPresent;
      if (activeFilter === 'missing') return false;
      return true;
    });
  }, [matchedKeywords, searchQuery, selectedCategory, activeFilter]);

  const filteredMissing = useMemo(() => {
    if (activeFilter === 'original' || activeFilter === 'new') return [];
    return missingKeywords.filter((k) => {
      const matchesSearch =
        k.keyword.toLowerCase().includes(searchQuery.toLowerCase()) ||
        k.suggestion.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        selectedCategory === 'all' || k.category.toLowerCase() === selectedCategory.toLowerCase();
      return matchesSearch && matchesCategory;
    });
  }, [missingKeywords, searchQuery, selectedCategory, activeFilter]);

  const originalCount = matchedKeywords.filter((k) => k.wasOriginallyPresent).length;
  const newlyAddedCount = matchedKeywords.filter((k) => !k.wasOriginallyPresent).length;
  const missingCount = missingKeywords.length;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-slate-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700">
                <Tag className="w-4 h-4" />
              </span>
              <h3 className="text-base font-bold text-slate-900">
                Job Keywords & Competencies
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Keywords extracted from the job description and verified in your resume.
            </p>
          </div>

          {/* Quick Stat Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
              <Check className="w-3 h-3" />
              <span>{originalCount} Originally Matched</span>
            </span>
            <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/70">
              <Plus className="w-3 h-3" />
              <span>{newlyAddedCount} Newly Integrated</span>
            </span>
            {missingCount > 0 && (
              <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200/70">
                <AlertCircle className="w-3 h-3" />
                <span>{missingCount} Recommended</span>
              </span>
            )}
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Status Tabs */}
          <div className="inline-flex p-1 bg-slate-100 rounded-xl text-xs font-medium text-slate-600">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeFilter === 'all'
                  ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                  : 'hover:text-slate-900'
              }`}
            >
              All ({matchedKeywords.length + missingKeywords.length})
            </button>
            <button
              onClick={() => setActiveFilter('original')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeFilter === 'original'
                  ? 'bg-white text-emerald-700 font-semibold shadow-2xs'
                  : 'hover:text-slate-900'
              }`}
            >
              Original ({originalCount})
            </button>
            <button
              onClick={() => setActiveFilter('new')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeFilter === 'new'
                  ? 'bg-white text-blue-700 font-semibold shadow-2xs'
                  : 'hover:text-slate-900'
              }`}
            >
              Newly Added ({newlyAddedCount})
            </button>
            {missingCount > 0 && (
              <button
                onClick={() => setActiveFilter('missing')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  activeFilter === 'missing'
                    ? 'bg-white text-amber-800 font-semibold shadow-2xs'
                    : 'hover:text-slate-900'
                }`}
              >
                Missing ({missingCount})
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Search input */}
            <div className="relative flex-1 md:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            {/* Category dropdown */}
            {categories.length > 2 && (
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c === 'all' ? 'All Categories' : c}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      </div>

      {/* Keyword Cards Grid */}
      <div className="p-6 bg-slate-50/50">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {/* Matched Keywords */}
          {filteredKeywords.map((kw, idx) => (
            <div
              key={`match-${idx}`}
              className={`p-3.5 rounded-xl border transition-all ${
                kw.wasOriginallyPresent
                  ? 'bg-white border-emerald-100 hover:border-emerald-200 shadow-2xs'
                  : 'bg-white border-blue-100 hover:border-blue-200 shadow-2xs'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-semibold text-xs sm:text-sm text-slate-900">
                  {kw.keyword}
                </span>
                <span
                  className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold shrink-0 ${
                    kw.wasOriginallyPresent
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                      : 'bg-blue-50 text-blue-700 border border-blue-200/60'
                  }`}
                >
                  {kw.wasOriginallyPresent ? 'In Original' : 'Tailored & Added'}
                </span>
              </div>
              <div className="flex items-center space-x-1.5 mt-1.5 mb-1">
                <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                  {kw.category}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                {kw.context}
              </p>
            </div>
          ))}

          {/* Missing Keywords */}
          {filteredMissing.map((kw, idx) => (
            <div
              key={`missing-${idx}`}
              className="p-3.5 rounded-xl border bg-amber-50/40 border-amber-200/80 shadow-2xs"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-semibold text-xs sm:text-sm text-amber-900">
                  {kw.keyword}
                </span>
                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-800 border border-amber-200 shrink-0">
                  Missing Skill
                </span>
              </div>
              <div className="flex items-center space-x-1.5 mt-1.5 mb-1">
                <span className="text-[10px] font-medium text-amber-600 uppercase tracking-wider">
                  {kw.category} • {kw.importance}
                </span>
              </div>
              <p className="text-[11px] text-amber-900/80 leading-relaxed">
                {kw.suggestion}
              </p>
            </div>
          ))}
        </div>

        {filteredKeywords.length === 0 && filteredMissing.length === 0 && (
          <div className="py-8 text-center">
            <p className="text-xs text-slate-500">
              No keywords found matching "{searchQuery}".
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
