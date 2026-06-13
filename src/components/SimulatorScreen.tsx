import React, { useState, useEffect } from 'react';
import {
  Zap,
  Clock,
  TrendingDown,
  Info,
  CalendarRange,
  Users,
  MessageSquare,
  Sparkles,
  RefreshCw,
  Award,
  ArrowRight,
  Calculator,
  Compass
} from 'lucide-react';
import { SimulationInputs, SimulationResult, Project } from '../types';
import { runWhatIfSimulation, formatRupee } from '../data/demoData';
import AiInsightCard from './AiInsightCard';
import simulatorVisual from '../../assets/visuals/budget-risk-simulator.webp';

interface SimulatorScreenProps {
  projects: Project[];
}

export default function SimulatorScreen({ projects }: SimulatorScreenProps) {
  // Input settings state
  const [reduceRecurringPct, setReduceRecurringPct] = useState(25);
  const [shortenSixtyToThirty, setShortenSixtyToThirty] = useState(true);
  const [removeOptionalAttendees, setRemoveOptionalAttendees] = useState(false);
  const [reduceSeniorAttendance, setReduceSeniorAttendance] = useState(true);
  const [moveLowPriorityAsync, setMoveLowPriorityAsync] = useState(true);

  // Computed results state
  const [results, setResults] = useState<SimulationResult>({
    estimatedSavings: 485000,
    hoursSaved: 78,
    projectsImpacted: ['FinFlow App', 'Acme Migration'],
    beforeRiskLevel: 'Critical',
    afterRiskLevel: 'Medium',
    actionPlan: []
  });

  // Hot re-calc on state alter
  useEffect(() => {
    const inputs: SimulationInputs = {
      reduceRecurringPct,
      shortenSixtyToThirty,
      removeOptionalAttendees,
      reduceSeniorAttendance,
      moveLowPriorityAsync
    };
    const calculation = runWhatIfSimulation(inputs, projects);
    setResults(calculation);
  }, [
    reduceRecurringPct,
    shortenSixtyToThirty,
    removeOptionalAttendees,
    reduceSeniorAttendance,
    moveLowPriorityAsync,
    projects
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-indigo-50/50 pb-5">
        <div>
          <span className="text-[10.5px] font-bold font-mono tracking-widest text-indigo-600 bg-indigo-50 px-2 py-1 rounded-sm uppercase">
            Resource Orchestration
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 mt-1.5 font-sans">
            What-If Scenario Simulator
          </h2>
          <p className="text-slate-500 text-xs md:text-sm mt-0.5">
            Model optimization drafts and project financial changes in real-time.
          </p>
        </div>
      </div>

      {/* AI Insight Card */}
      <AiInsightCard
        title="Simulation Matrix Recommendation"
        insight="Adjusting the sliders on the left automatically updates the right panel with simulated savings and action plan deliverables. Currently, reducing meeting duration by 50% and trimming director-level overlaps yields the highest cost-to-productivity ratio."
        visualSrc={simulatorVisual}
        visualAlt="What-if simulator visual showing meeting optimization controls and reduced budget risk"
      />

      {/* Main Grid Simulator controls vs calculations output */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column: input settings configs (span 5) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-150 rounded-xl p-5 shadow-3xs space-y-6">
            <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
              <Calculator className="w-4 h-4 text-indigo-600" />
              Optimization Variables
            </h3>

            {/* Slider 1: Recurring meeting slice */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <CalendarRange className="w-3.5 h-3.5 text-slate-400" />
                  Reduce recurring status syncs
                </label>
                <span className="text-xs font-mono font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                  {reduceRecurringPct}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={reduceRecurringPct}
                onChange={(e) => setReduceRecurringPct(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
              <p className="text-[10px] text-slate-400">
                Removes unnecessary routine sync blocks. Direct hours saved.
              </p>
            </div>

            {/* Toggles Container */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              {/* Toggle 1: Cap at 30 minutes */}
              <div className="flex items-start justify-between gap-4 p-1">
                <div className="space-y-0.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    Shorten meetings (60 to 30 mins)
                  </label>
                  <p className="text-[10px] text-slate-400">
                    Saves exactly 30 minutes on standard dev team syncs.
                  </p>
                </div>
                <button
                  onClick={() => setShortenSixtyToThirty(!shortenSixtyToThirty)}
                  className={`w-11 h-6 rounded-full transition-colors relative ${
                    shortenSixtyToThirty ? 'bg-indigo-600' : 'bg-slate-200'
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${
                      shortenSixtyToThirty ? 'translate-x-5' : ''
                    }`}
                  />
                </button>
              </div>

              {/* Toggle 2: Remove optional attendees */}
              <div className="flex items-start justify-between gap-4 p-1">
                <div className="space-y-0.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    Remove optional attendees
                  </label>
                  <p className="text-[10px] text-slate-400">
                    Excludes non-essential contributors from secondary alignment.
                  </p>
                </div>
                <button
                  onClick={() => setRemoveOptionalAttendees(!removeOptionalAttendees)}
                  className={`w-11 h-6 rounded-full transition-colors relative ${
                    removeOptionalAttendees ? 'bg-indigo-600' : 'bg-slate-200'
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${
                      removeOptionalAttendees ? 'translate-x-5' : ''
                    }`}
                  />
                </button>
              </div>

              {/* Toggle 3: Reduce senior attendance */}
              <div className="flex items-start justify-between gap-4 p-1">
                <div className="space-y-0.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-slate-400" />
                    Reduce senior staff (Directors/VPs)
                  </label>
                  <p className="text-[10px] text-slate-400">
                    Restricts high hourly-cost executive attendance on technical syncs.
                  </p>
                </div>
                <button
                  onClick={() => setReduceSeniorAttendance(!reduceSeniorAttendance)}
                  className={`w-11 h-6 rounded-full transition-colors relative ${
                    reduceSeniorAttendance ? 'bg-indigo-600' : 'bg-slate-200'
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${
                      reduceSeniorAttendance ? 'translate-x-5' : ''
                    }`}
                  />
                </button>
              </div>

              {/* Toggle 4: Move low priority async */}
              <div className="flex items-start justify-between gap-4 p-1">
                <div className="space-y-0.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                    Move low-priority meetings async
                  </label>
                  <p className="text-[10px] text-slate-400">
                    Migrates scorecard briefings directly to Slack/Teams threads.
                  </p>
                </div>
                <button
                  onClick={() => setMoveLowPriorityAsync(!moveLowPriorityAsync)}
                  className={`w-11 h-6 rounded-full transition-colors relative ${
                    moveLowPriorityAsync ? 'bg-indigo-600' : 'bg-slate-200'
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${
                      moveLowPriorityAsync ? 'translate-x-5' : ''
                    }`}
                  />
                </button>
              </div>
            </div>
            
            {/* Status indicators */}
            <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg text-xs leading-relaxed text-slate-500">
              Adjust configurations above to optimize. CostLens UI recalculates cumulative savings coefficients in the right panel.
            </div>
          </div>
        </div>

        {/* Right column: results calculations & details output (span 7) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Key outputs grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            <div className="bg-white border border-slate-150 p-5 rounded-xl shadow-3xs flex flex-col justify-between">
              <span className="text-[10px] uppercase font-mono text-indigo-600 font-bold block">
                Estimated savings
              </span>
              <p className="text-2xl font-bold font-mono text-slate-900 mt-2">
                {formatRupee(results.estimatedSavings, false)}
              </p>
              <div className="text-[10px] text-slate-400 mt-2 font-medium">Monthly capacity recovered</div>
            </div>

            <div className="bg-white border border-slate-150 p-5 rounded-xl shadow-3xs flex flex-col justify-between">
              <span className="text-[10px] uppercase font-mono text-indigo-600 font-bold block">
                Productive Hours Saved
              </span>
              <p className="text-2xl font-bold font-mono text-slate-900 mt-2">
                {results.hoursSaved} Hrs
              </p>
              <div className="text-[10px] text-slate-400 mt-2 font-medium">Engineering focus recovered</div>
            </div>

            {/* Risk profile transformation */}
            <div className="bg-white border border-slate-150 p-5 rounded-xl shadow-3xs flex flex-col justify-between">
              <span className="text-[10px] uppercase font-mono text-indigo-600 font-bold block">
                Risk Transformation
              </span>
              <div className="flex items-center gap-1.5 mt-2">
                <span className="text-xs bg-rose-50 text-rose-800 font-bold border px-1.5 py-0.5 rounded-sm line-through">
                  CRITICAL
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-300" />
                <span className={`text-xs font-bold border px-1.5 py-0.5 rounded-sm uppercase ${
                  results.afterRiskLevel === 'Healthy'
                    ? 'bg-emerald-50 text-emerald-800'
                    : results.afterRiskLevel === 'Medium'
                    ? 'bg-blue-50 text-blue-800'
                    : 'bg-amber-50 text-amber-800'
                }`}>
                  {results.afterRiskLevel}
                </span>
              </div>
              <div className="text-[10px] text-slate-400 mt-2 font-medium">After system optimization</div>
            </div>

          </div>

          {/* Detailed description panel */}
          <div className="bg-white border border-slate-150 rounded-xl p-5 shadow-3xs space-y-4">
            <h3 className="font-semibold text-slate-900 text-sm">
              Impact Assessment Scenario Draft
            </h3>

            <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-xl">
              <div className="flex gap-2 items-start text-xs font-medium text-emerald-950 leading-relaxed">
                <Zap className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5 animate-pulse" />
                <span>
                  Reducing recurring status meetings and shortening overall developer alignment by 30% saves approximately{' '}
                  <strong className="text-slate-950">{formatRupee(results.estimatedSavings)}</strong> / month and moves our most vulnerable operations (Internal Ops & Acme Migration) to a safer threshold level.
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <span className="text-[10px] uppercase font-bold text-slate-400 font-mono tracking-wider block">
                Projects Most Benefited
              </span>
              <div className="flex flex-wrap gap-2">
                {results.projectsImpacted.map((proj) => (
                  <span
                    key={proj}
                    className="px-2.5 py-1 rounded bg-slate-100 text-slate-800 font-semibold text-xs border"
                  >
                    {proj}
                  </span>
                ))}
              </div>
            </div>

            {/* Generated action plan */}
            <div className="space-y-3 pt-3 border-t border-slate-100">
              <span className="text-[10px] uppercase font-bold text-slate-400 font-mono tracking-wider block">
                Simulated Cost-Reduction Roadmap
              </span>
              <div className="space-y-2">
                {results.actionPlan.map((plan, idx) => (
                  <div key={idx} className="flex gap-2.5 items-start text-xs text-slate-700">
                    <span className="w-5 h-5 bg-indigo-50 border border-indigo-100 rounded-full flex items-center justify-center font-bold text-indigo-700 text-[10px] shrink-0 mt-0.5 font-mono">
                      {idx + 1}
                    </span>
                    <span className="font-medium">{plan}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
