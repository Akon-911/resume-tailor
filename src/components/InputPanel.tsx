import React, { useState } from 'react';
import { Sparkles, FileText, Briefcase, Sliders, ArrowRight, Clipboard, Trash2, Zap } from 'lucide-react';
import { SAMPLE_PROFILES, SampleProfile } from '../data/sampleData';

interface InputPanelProps {
  resumeText: string;
  setResumeText: (text: string) => void;
  jobDescription: string;
  setJobDescription: (text: string) => void;
  targetTone: string;
  setTargetTone: (tone: string) => void;
  onTailor: () => void;
  isLoading: boolean;
  onSelectSample: (sample: SampleProfile) => void;
}

export const InputPanel: React.FC<InputPanelProps> = ({
  resumeText,
  setResumeText,
  jobDescription,
  setJobDescription,
  targetTone,
  setTargetTone,
  onTailor,
  isLoading,
  onSelectSample,
}) => {
  const [pasteFeedbackLeft, setPasteFeedbackLeft] = useState(false);
  const [pasteFeedbackRight, setPasteFeedbackRight] = useState(false);

  const handlePasteLeft = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setResumeText(text);
        setPasteFeedbackLeft(true);
        setTimeout(() => setPasteFeedbackLeft(false), 1500);
      }
    } catch {
      // fallback
    }
  };

  const handlePasteRight = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setJobDescription(text);
        setPasteFeedbackRight(true);
        setTimeout(() => setPasteFeedbackRight(false), 1500);
      }
    } catch {
      // fallback
    }
  };

  const resumeWordCount = resumeText.trim() ? resumeText.trim().split(/\s+/).length : 0;
  const jobWordCount = jobDescription.trim() ? jobDescription.trim().split(/\s+/).length : 0;

  const toneOptions = [
    {
      id: 'balanced',
      label: 'Balanced (ATS + Human)',
      desc: 'Optimized for ATS keyword scanning and recruiter readability',
    },
    {
      id: 'technical',
      label: 'Technical & Metrics-Heavy',
      desc: 'Focus on quantified STAR achievements and technical architecture',
    },
    {
      id: 'leadership',
      label: 'Executive & Leadership',
      desc: 'Emphasis on cross-functional impact, team scaling, and strategy',
    },
    {
      id: 'concise',
      label: 'Concise & High Impact',
      desc: 'Punchy action bullets designed for modern 1-page tech resumes',
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden no-print">
      {/* Sample Quick Bar if both fields are empty */}
      {(!resumeText.trim() || !jobDescription.trim()) && (
        <div className="bg-blue-50/70 border-b border-blue-100/80 px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center space-x-2 text-blue-900 font-medium">
            <Zap className="w-3.5 h-3.5 text-blue-600" />
            <span>Want a quick test drive? Click any pre-filled role:</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {SAMPLE_PROFILES.map((sample) => (
              <button
                key={sample.id}
                onClick={() => onSelectSample(sample)}
                className="px-2.5 py-1 rounded-md bg-white border border-blue-200 text-blue-700 hover:bg-blue-600 hover:text-white hover:border-blue-600 font-semibold transition-all shadow-2xs"
              >
                {sample.badge}: {sample.title.split('→')[0].trim()}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="p-6">
        {/* Two-column Input Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Original Resume */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-1.5">
                <FileText className="w-4 h-4 text-blue-600" />
                <label className="text-sm font-bold text-slate-900">
                  1. Paste Your Current Resume
                </label>
              </div>
              <div className="flex items-center space-x-2 text-xs text-slate-500">
                {resumeWordCount > 0 && <span>{resumeWordCount} words</span>}
                <button
                  type="button"
                  onClick={handlePasteLeft}
                  className="text-blue-600 hover:text-blue-800 font-medium inline-flex items-center space-x-1"
                >
                  <Clipboard className="w-3 h-3" />
                  <span>{pasteFeedbackLeft ? 'Pasted!' : 'Paste'}</span>
                </button>
                {resumeText && (
                  <button
                    type="button"
                    onClick={() => setResumeText('')}
                    className="text-slate-400 hover:text-rose-600 transition-colors"
                    title="Clear resume"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            <div className="relative flex-1">
              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your raw resume text here (Contact info, Summary, Work Experience, Skills, Education)..."
                rows={12}
                disabled={isLoading}
                className="w-full h-full min-h-[280px] p-4 text-xs sm:text-sm text-slate-800 bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition-all leading-relaxed placeholder-slate-400 resize-y"
              />
            </div>
          </div>

          {/* Right: Target Job Description */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-1.5">
                <Briefcase className="w-4 h-4 text-emerald-600" />
                <label className="text-sm font-bold text-slate-900">
                  2. Paste Target Job Description
                </label>
              </div>
              <div className="flex items-center space-x-2 text-xs text-slate-500">
                {jobWordCount > 0 && <span>{jobWordCount} words</span>}
                <button
                  type="button"
                  onClick={handlePasteRight}
                  className="text-emerald-600 hover:text-emerald-800 font-medium inline-flex items-center space-x-1"
                >
                  <Clipboard className="w-3 h-3" />
                  <span>{pasteFeedbackRight ? 'Pasted!' : 'Paste'}</span>
                </button>
                {jobDescription && (
                  <button
                    type="button"
                    onClick={() => setJobDescription('')}
                    className="text-slate-400 hover:text-rose-600 transition-colors"
                    title="Clear job description"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            <div className="relative flex-1">
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the target job description here (Role overview, responsibilities, required skills, tools, qualifications)..."
                rows={12}
                disabled={isLoading}
                className="w-full h-full min-h-[280px] p-4 text-xs sm:text-sm text-slate-800 bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-all leading-relaxed placeholder-slate-400 resize-y"
              />
            </div>
          </div>
        </div>

        {/* Tone and Options Bar */}
        <div className="mt-6 pt-6 border-t border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div className="flex items-center space-x-2">
              <Sliders className="w-4 h-4 text-slate-500" />
              <span className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Tailoring Strategy & Tone
              </span>
            </div>
            <span className="text-xs text-slate-500">
              Gemini will align bullet points, metrics, and vocabulary with this style
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {toneOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTargetTone(opt.id)}
                className={`p-3 rounded-xl border text-left transition-all ${
                  targetTone === opt.id
                    ? 'border-blue-600 bg-blue-50/60 ring-2 ring-blue-500/10'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span
                    className={`text-xs font-bold ${
                      targetTone === opt.id ? 'text-blue-700' : 'text-slate-800'
                    }`}
                  >
                    {opt.label}
                  </span>
                  {targetTone === opt.id && (
                    <span className="w-2 h-2 rounded-full bg-blue-600" />
                  )}
                </div>
                <p className="text-[11px] text-slate-500 leading-snug">
                  {opt.desc}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Primary CTA */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100">
          <div className="text-xs text-slate-500 text-center sm:text-left">
            {!resumeText.trim() || !jobDescription.trim() ? (
              <span className="text-amber-700 bg-amber-50 px-2 py-1 rounded">
                Tip: Paste both your resume and job description to begin.
              </span>
            ) : (
              <span>
                Ready to analyze keyword density, ATS match score, and generate STAR rewrites.
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onTailor}
            disabled={isLoading || !resumeText.trim() || !jobDescription.trim()}
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-3 rounded-xl text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg transition-all"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Tailoring with Gemini...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Tailor My Resume Now</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
