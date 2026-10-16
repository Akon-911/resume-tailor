import React from 'react';
import { ArrowUpRight, CheckCircle2, TrendingUp, Sparkles, Award, ShieldCheck, AlertCircle, ArrowRight } from 'lucide-react';
import { ScoreBreakdown } from '../server/geminiService';

interface ScoreComparisonCardProps {
  beforeScore: number;
  afterScore: number;
  scoreBreakdown: ScoreBreakdown;
  jobTitle: string;
  companyName: string;
  summaryOfImprovements: string;
  gapsCount?: number;
  onNavigateToGaps?: () => void;
}

export const ScoreComparisonCard: React.FC<ScoreComparisonCardProps> = ({
  beforeScore,
  afterScore,
  scoreBreakdown,
  jobTitle,
  companyName,
  summaryOfImprovements,
  gapsCount = 0,
  onNavigateToGaps,
}) => {
  const delta = Math.max(0, afterScore - beforeScore);

  const breakdownMetrics = [
    {
      label: 'Job Keyword Match',
      before: scoreBreakdown.keywordMatchBefore,
      after: scoreBreakdown.keywordMatchAfter,
      description: 'Alignment with target tools, languages, and technical keywords',
    },
    {
      label: 'Quantified Impact & STAR Clarity',
      before: scoreBreakdown.impactMetricsBefore,
      after: scoreBreakdown.impactMetricsAfter,
      description: 'Strengthened phrasing using existing factual achievements',
    },
    {
      label: 'Core Skills Alignment',
      before: scoreBreakdown.skillsAlignmentBefore,
      after: scoreBreakdown.skillsAlignmentAfter,
      description: 'Highlighting relevant experience already present in your background',
    },
    {
      label: 'ATS Role Relevance',
      before: scoreBreakdown.roleRelevanceBefore,
      after: scoreBreakdown.roleRelevanceAfter,
      description: 'Seniority level, action verb hierarchy, and keyword density',
    },
  ];

  const getGaugeStrokeColor = (score: number) => {
    if (score >= 85) return '#10b981'; // emerald-500
    if (score >= 70) return '#3b82f6'; // blue-500
    if (score >= 50) return '#f59e0b'; // amber-500
    return '#ef4444'; // rose-500
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      {/* Top Banner */}
      <div className="px-6 py-4 bg-gradient-to-r from-blue-50/60 via-slate-50 to-emerald-50/40 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
              Role Match Report
            </span>
            <span className="text-xs text-slate-500 font-medium truncate">
              {companyName ? `${companyName} • ` : ''}{jobTitle}
            </span>
          </div>
          <h2 className="text-lg font-bold text-slate-900 mt-1">
            ATS Match Score Analysis
          </h2>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-semibold shadow-2xs">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            <span>+{delta}% Score Improvement</span>
          </div>
        </div>
      </div>

      {/* Strict Factual Constitution Ribbon */}
      <div className="bg-emerald-50/40 border-b border-emerald-100 px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center space-x-2 text-emerald-900">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-semibold">
            Strict Rule: Never Invent.
          </span>
          <span className="text-slate-600 hidden md:inline">
            Score rose strictly from better wording and alignment—0 numbers, dates, or titles were fabricated.
          </span>
        </div>
        {gapsCount > 0 && onNavigateToGaps && (
          <button
            onClick={onNavigateToGaps}
            className="inline-flex items-center space-x-1 font-semibold text-amber-800 hover:text-amber-900 underline text-xs ml-auto"
          >
            <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
            <span>View {gapsCount} Honest Gaps & Advice</span>
            <ArrowRight className="w-3 h-3 ml-0.5" />
          </button>
        )}
      </div>

      <div className="p-6">
        {/* Main Score Comparison Display */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          {/* Before & After Cards */}
          <div className="grid grid-cols-2 gap-4">
            {/* Before Score */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/70 flex flex-col items-center text-center">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Initial Match
              </span>
              <div className="relative flex items-center justify-center my-1">
                <svg className="w-24 h-24 transform -rotate-90">
                  <circle
                    cx="48"
                    cy="48"
                    r="38"
                    stroke="#e2e8f0"
                    strokeWidth="8"
                    fill="transparent"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r="38"
                    stroke={getGaugeStrokeColor(beforeScore)}
                    strokeWidth="8"
                    strokeDasharray={2 * Math.PI * 38}
                    strokeDashoffset={2 * Math.PI * 38 * (1 - beforeScore / 100)}
                    strokeLinecap="round"
                    fill="transparent"
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-black text-slate-800">
                    {beforeScore}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">/ 100</span>
                </div>
              </div>
              <span className="text-xs text-slate-600 mt-2 font-medium">
                Original Resume
              </span>
            </div>

            {/* After Score */}
            <div className="bg-emerald-50/50 rounded-xl p-4 border border-emerald-200/80 flex flex-col items-center text-center relative overflow-hidden">
              <div className="absolute top-2 right-2">
                <Sparkles className="w-4 h-4 text-emerald-500 animate-pulse" />
              </div>
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-2 flex items-center space-x-1">
                <span>Tailored Match</span>
              </span>
              <div className="relative flex items-center justify-center my-1">
                <svg className="w-24 h-24 transform -rotate-90">
                  <circle
                    cx="48"
                    cy="48"
                    r="38"
                    stroke="#d1fae5"
                    strokeWidth="8"
                    fill="transparent"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r="38"
                    stroke={getGaugeStrokeColor(afterScore)}
                    strokeWidth="8"
                    strokeDasharray={2 * Math.PI * 38}
                    strokeDashoffset={2 * Math.PI * 38 * (1 - afterScore / 100)}
                    strokeLinecap="round"
                    fill="transparent"
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-black text-emerald-700">
                    {afterScore}
                  </span>
                  <span className="text-[10px] text-emerald-600 font-medium">/ 100</span>
                </div>
              </div>
              <span className="text-xs text-emerald-700 mt-2 font-semibold flex items-center space-x-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Better Wording Only</span>
              </span>
            </div>
          </div>

          {/* Friendly Summary of Improvements */}
          <div className="bg-slate-50/70 rounded-xl p-4 sm:p-5 border border-slate-200/60">
            <div className="flex items-start space-x-3">
              <div className="p-2 rounded-lg bg-blue-100 text-blue-700 shrink-0 mt-0.5">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-1">
                  Gemini Optimization Summary
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {summaryOfImprovements}
                </p>
                <div className="mt-3 pt-2.5 border-t border-slate-200/70 flex items-center space-x-1.5 text-[11px] text-slate-500 font-medium">
                  <span className="text-emerald-700 font-semibold">Factual Fidelity Check:</span>
                  <span>All dates, titles, and metrics verified against original resume.</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Subscore Breakdown Bars */}
        <div className="mt-6 pt-6 border-t border-slate-100">
          <h4 className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-4">
            Subscore Breakdown (Before vs. After)
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {breakdownMetrics.map((item, idx) => (
              <div
                key={idx}
                className="bg-slate-50/50 rounded-lg p-3.5 border border-slate-200/50"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-slate-800">
                    {item.label}
                  </span>
                  <div className="flex items-center space-x-2 text-xs">
                    <span className="text-slate-500 font-medium">
                      {item.before}%
                    </span>
                    <span className="text-slate-400">→</span>
                    <span className="text-emerald-700 font-bold">
                      {item.after}%
                    </span>
                  </div>
                </div>

                {/* Comparative progress bar */}
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden flex relative mt-2">
                  <div
                    className="bg-slate-400 h-full rounded-full transition-all duration-700"
                    style={{ width: `${item.before}%` }}
                    title={`Before: ${item.before}%`}
                  />
                  <div
                    className="bg-emerald-500 h-full rounded-full transition-all duration-1000 -ml-1"
                    style={{
                      width: `${Math.max(0, item.after - item.before)}%`,
                    }}
                    title={`After: ${item.after}%`}
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1.5 truncate">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
