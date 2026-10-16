import React, { useState, useEffect } from 'react';
import { Sparkles, CheckCircle2, Clock } from 'lucide-react';

const STEPS = [
  'Extracting core competencies & target qualifications from job description...',
  'Calculating baseline ATS match score & keyword density...',
  'Identifying matched, missing, and newly addressable job keywords...',
  'Synthesizing STAR-format bullet rewrites with quantified metrics...',
  'Generating final tailored resume & "What Changed" old → new diffs...',
];

export const LoadingState: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev < STEPS.length - 1 ? prev + 1 : prev));
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden p-8 sm:p-12 text-center my-8">
      {/* Top Google gradient bar */}
      <div className="w-full h-1.5 google-gradient-bar rounded-full mb-8" />

      <div className="inline-flex p-3 rounded-2xl bg-blue-50 text-blue-600 mb-4 animate-bounce">
        <Sparkles className="w-7 h-7 text-blue-600" />
      </div>

      <h3 className="text-xl font-bold text-slate-900 mb-2">
        Tailoring Your Resume with Gemini
      </h3>
      <p className="text-sm text-slate-500 max-w-md mx-auto mb-8">
        Analyzing your experience against the role's requirements to maximize your interview conversion rate.
      </p>

      {/* Progress Steps */}
      <div className="max-w-md mx-auto space-y-3 text-left">
        {STEPS.map((step, idx) => {
          const isDone = idx < currentStep;
          const isCurrent = idx === currentStep;

          return (
            <div
              key={idx}
              className={`p-3 rounded-xl border flex items-center space-x-3 transition-all duration-300 ${
                isCurrent
                  ? 'bg-blue-50/80 border-blue-200 text-blue-900 font-semibold shadow-2xs'
                  : isDone
                  ? 'bg-slate-50 border-slate-200/60 text-slate-700'
                  : 'bg-white border-transparent text-slate-400 opacity-60'
              }`}
            >
              {isDone ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : isCurrent ? (
                <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin shrink-0" />
              ) : (
                <Clock className="w-4 h-4 text-slate-300 shrink-0" />
              )}
              <span className="text-xs leading-snug">{step}</span>
            </div>
          );
        })}
      </div>

      <div className="mt-8 text-xs text-slate-400">
        Takes about 5–10 seconds. We preserve your factual experience while upgrading phrasing and keywords.
      </div>
    </div>
  );
};
