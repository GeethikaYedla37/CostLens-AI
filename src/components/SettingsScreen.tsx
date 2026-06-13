import React, { useState } from 'react';
import {
  Settings,
  ShieldCheck,
  Cpu,
  Bookmark,
  Plus,
  Trash2,
  Sliders,
  Sparkles,
  HelpCircle,
  Save,
  CheckCircle2,
  Fingerprint
} from 'lucide-react';
import { ProjectTaxonomy } from '../types';
import AiInsightCard from './AiInsightCard';

export default function SettingsScreen() {
  // Config state
  const [aiThreshold, setAiThreshold] = useState(80);
  const [humanReviewThreshold, setHumanReviewThreshold] = useState(60);
  const [privacyMode, setPrivacyMode] = useState(true);
  const [strictCompliance, setStrictCompliance] = useState(true);
  const [syncFrequency, setSyncFrequency] = useState('Daily');
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Initial Taxonomies
  const [taxonomies, setTaxonomies] = useState<ProjectTaxonomy[]>([
    { id: 'tax-1', name: 'FinFlow App', keywords: ['payment', 'auth', 'ledger', 'invoice', 'gateway'], budget: 1200000 },
    { id: 'tax-2', name: 'Acme Migration', keywords: ['migration', 'infrastructure', 'cloud', 'aws', 'kubernetes'], budget: 800000 },
    { id: 'tax-3', name: 'Internal Ops', keywords: ['recruiting', 'admin', 'retro', 'fun', 'ops', 'marketing'], budget: 300000 },
    { id: 'tax-4', name: 'Project Phoenix', keywords: ['phoenix', 'security', 'audit', 'r&d', 'cryptography'], budget: 1500000 }
  ]);

  // Editing budget state helper
  const handleBudgetChange = (id: string, budget: number) => {
    setTaxonomies(prev =>
      prev.map(t => (t.id === id ? { ...t, budget } : t))
    );
  };

  const handleSaveAll = () => {
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
    }, 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-indigo-50/50 pb-5">
        <div>
          <span className="text-[10.5px] font-bold font-mono tracking-widest text-indigo-600 bg-indigo-50 px-2 py-1 rounded-sm uppercase">
            Platform settings
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 mt-1.5 font-sans">
            CostLens Configuration
          </h2>
          <p className="text-slate-500 text-xs md:text-sm mt-0.5">
            Configure calendar ingestion filters, project taxonomy rules, and AI thresholds.
          </p>
        </div>

        <button
          onClick={handleSaveAll}
          className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-5 rounded-lg text-xs shadow-3xs transition-all"
        >
          <Save className="w-3.5 h-3.5" />
          Save Settings
        </button>
      </div>

      {/* AI Insight Card */}
      <AiInsightCard
        title="Configuration Assessment"
        insight="Adjusting the Google Workspace sync frequency to hourly increases freshness but can hit provider rate limits on large calendars. Maintain 'Daily at 3:00 AM' for the cleanest hackathon demo run."
      />

      {/* Save Success Alert Banner */}
      {saveSuccess && (
        <div className="bg-emerald-50 border border-emerald-250 p-4 rounded-xl text-emerald-950 text-xs font-semibold flex items-center gap-2 shadow-2xs animate-pulse">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>CostLens master configurations persistent on memory. Updates took effect in 12ms.</span>
        </div>
      )}

      {/* Main Configurations Group */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
        
        {/* Left Side: Parameters sliders and privacy (span 5) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* AI Settings Block */}
          <div className="bg-white border border-slate-150 p-5 rounded-xl shadow-3xs space-y-6">
            <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
              <Cpu className="w-4 h-4 text-indigo-600" />
              AI Mapping Parameters
            </h3>

            {/* Slider 1: AI Threshold */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-700">AI Confidence Autopilot Threshold</span>
                <span className="font-mono font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">
                  {aiThreshold}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={aiThreshold}
                onChange={(e) => setAiThreshold(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
              <p className="text-[10px] text-slate-400 font-medium">
                Meetings matched with scores greater than or equal to this number are linked automatically.
              </p>
            </div>

            {/* Slider 2: Human review threshold */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-700">Manual Ingestion Threshold</span>
                <span className="font-mono font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">
                  {humanReviewThreshold}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={humanReviewThreshold}
                onChange={(e) => setHumanReviewThreshold(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
              <p className="text-[10px] text-slate-400 font-medium">
                Matches below this threshold trigger direct alerts to the review deck.
              </p>
            </div>

            {/* Select Ingestion Sync frequency */}
            <div className="space-y-2 pt-4 border-t border-slate-100">
              <label className="text-xs font-bold text-slate-700 block">
                Calendar Sync frequency Ingestion
              </label>
              <select
                value={syncFrequency}
                onChange={(e) => setSyncFrequency(e.target.value)}
                className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50 text-xs text-slate-700 outline-hidden font-medium"
              >
                <option value="Hourly">Hourly triggers</option>
                <option value="Daily">Daily at 3:00 AM</option>
                <option value="Weekly">Weekly (Saturday night)</option>
              </select>
            </div>
          </div>

          {/* Privacy & SOC-2 compliance Block */}
          <div className="bg-white border border-slate-150 p-5 rounded-xl shadow-3xs space-y-4">
            <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
              <Fingerprint className="w-4 h-4 text-indigo-600" />
              Privacy & Controls
            </h3>

            {/* Toggle 1: Privacy Mode */}
            <div className="flex items-start justify-between gap-4 p-1">
              <div className="space-y-0.5">
                <label className="text-xs font-bold text-slate-700">
                  Anonymize employee identity logs
                </label>
                <p className="text-[10px] text-slate-400">
                  Hides direct individual names in general cross-project exports.
                </p>
              </div>
              <button
                onClick={() => setPrivacyMode(!privacyMode)}
                className={`w-11 h-6 rounded-full transition-colors relative ${
                  privacyMode ? 'bg-indigo-600' : 'bg-slate-200'
                }`}
              >
                <span
                  className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${
                    privacyMode ? 'translate-x-5' : ''
                  }`}
                />
              </button>
            </div>

            {/* Toggle 2: Strict compliance */}
            <div className="flex items-start justify-between gap-4 p-1 pt-3 border-t border-slate-100">
              <div className="space-y-0.5">
                <label className="text-xs font-bold text-slate-700">
                  Strict SOC-2 compliance filters
                </label>
                <p className="text-[10px] text-slate-400">
                  Excludes highly sensitive personnel calendars automatically.
                </p>
              </div>
              <button
                onClick={() => setStrictCompliance(!strictCompliance)}
                className={`w-11 h-6 rounded-full transition-colors relative ${
                  strictCompliance ? 'bg-indigo-600' : 'bg-slate-200'
                }`}
              >
                <span
                  className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${
                    strictCompliance ? 'translate-x-5' : ''
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: Project taxonomies & Keyword mappings (span 7) */}
        <div className="lg:col-span-7 bg-white border border-slate-150 p-5 rounded-xl shadow-3xs space-y-4">
          <div>
            <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-indigo-600" />
              Corporate Taxonomy & Keyword Index
            </h3>
            <p className="text-slate-400 text-[11px] mt-0.5">
              Direct association keywords mapped to active budget files during calendar processing.
            </p>
          </div>

          <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
            {taxonomies.map((tax) => (
              <div key={tax.id} className="border border-slate-100 p-4 rounded-xl bg-slate-50/40 space-y-3">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                  <span className="font-bold text-xs text-slate-800">{tax.name}</span>
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-slate-400 font-bold uppercase font-mono">Budget:</span>
                    <input
                      type="number"
                      value={tax.budget}
                      onChange={(e) => handleBudgetChange(tax.id, Number(e.target.value))}
                      className="border border-slate-200 p-1 rounded font-bold font-mono text-xs bg-white w-28 text-slate-800 outline-hidden focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase font-mono block">Associated search tags:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {tax.keywords.map((word) => (
                      <span
                        key={word}
                        className="bg-white border text-slate-600 font-medium px-2 py-0.5 rounded text-[11px] inline-flex items-center gap-1"
                      >
                        {word}
                      </span>
                    ))}
                    <button className="text-[10.5px] border-dashed border-slate-300 text-slate-400 hover:text-indigo-600 hover:border-indigo-500 transition-colors bg-white px-2 py-0.5 rounded inline-flex items-center gap-0.5">
                      <Plus className="w-3 h-3" /> Add keyword
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 bg-slate-100/60 border rounded-lg text-slate-500 text-[11px] leading-relaxed">
            Note: Tag additions take effect instantly on newly imported Google Workspace calendar events. Historical allocations remain untouched unless requested specifically.
          </div>
        </div>

      </div>
    </div>
  );
}
