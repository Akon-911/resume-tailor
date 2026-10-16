import React from 'react';
import { HelpCircle, CheckCircle } from 'lucide-react';

interface InterviewTipsCardProps {
  tips: string[];
}

export const InterviewTipsCard: React.FC<InterviewTipsCardProps> = ({ tips }) => {
  if (!tips || tips.length === 0) return null;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6">
      <div className="flex items-center space-x-2 mb-3">
        <span className="p-1.5 rounded-lg bg-blue-50 text-blue-700">
          <HelpCircle className="w-4 h-4" />
        </span>
        <h3 className="text-sm font-bold text-slate-900">
          Strategic Interview Preparation Tips
        </h3>
      </div>
      <p className="text-xs text-slate-500 mb-4">
        Hiring managers will ask about the new achievements and keywords highlighted in your tailored resume:
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {tips.map((tip, idx) => (
          <div
            key={idx}
            className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-700 flex items-start space-x-2.5 leading-relaxed"
          >
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>{tip}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
