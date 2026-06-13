import React, { useState } from 'react';
import {
  UserCheck,
  Check,
  Sliders,
  HelpCircle,
  AlertTriangle,
  RefreshCw,
  Sparkles,
  Percent,
  X,
  Plus,
  Compass,
  ArrowRight
} from 'lucide-react';
import { AttributionItem, Project } from '../types';
import { formatRupee } from '../data/demoData';
import AiInsightCard from './AiInsightCard';

interface AttributionQueueScreenProps {
  queue: AttributionItem[];
  projects: Project[];
  isLiveMode: boolean;
  onAccept: (id: string, projectId: string, splits?: { [pId: string]: number }) => void;
  onIgnore: (id: string) => void;
}

export default function AttributionQueueScreen({
  queue,
  projects,
  isLiveMode,
  onAccept,
  onIgnore
}: AttributionQueueScreenProps) {
  const [activeSplitId, setActiveSplitId] = useState<string | null>(null);
  const [splitState, setSplitState] = useState<{ [projId: string]: number }>({});
  const [selectedMainProj, setSelectedMainProj] = useState<string>('');

  // Open multi-project allocation drawer/card state
  const handleOpenSplit = (item: AttributionItem) => {
    setActiveSplitId(item.id);
    const initialSplits: { [key: string]: number } = {};
    if (projects.length >= 2) {
      initialSplits[projects[0].id] = 60;
      initialSplits[projects[1].id] = 40;
    }
    setSplitState(initialSplits);
  };

  const handleAdjustPercent = (pId: string, value: number) => {
    // Basic dynamic constraint to keep overall sum equal to 100
    const keys = Object.keys(splitState);
    if (keys.length === 2) {
      const otherKey = keys.find(k => k !== pId)!;
      const targetVal = Math.max(0, Math.min(100, value));
      setSplitState({
        [pId]: targetVal,
        [otherKey]: 100 - targetVal
      });
    } else {
      setSplitState(prev => ({
        ...prev,
        [pId]: value
      }));
    }
  };

  const handleSaveSplit = (item: AttributionItem) => {
    // Generate human representation
    const projectSummary = Object.entries(splitState)
      .map(([pId, percent]) => {
        const p = projects.find(proj => proj.id === pId);
        return `${p ? p.name : pId} (${percent}%)`;
      })
      .join(' + ');

    onAccept(item.id, projectSummary, splitState);
    setActiveSplitId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-indigo-50/50 pb-5">
        <div>
          <span className="text-[10.5px] font-bold font-mono tracking-widest text-indigo-600 bg-indigo-50 px-2 py-1 rounded-sm uppercase">
            Data Quality & Auditing
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 mt-1.5 font-sans">
            AI Attribution Queue
          </h2>
          <p className="text-slate-500 text-xs md:text-sm mt-0.5">
            Evaluate, allocate, or split high-value meetings falling below your AI confidence rules.
          </p>
        </div>
        <span className={`text-[10px] font-bold uppercase tracking-wider font-mono px-2.5 py-1 rounded-full ${
          isLiveMode ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
        }`}>
          {isLiveMode ? 'Live Google Calendar' : 'Demo Fixture'}
        </span>
      </div>

      {/* AI Insight Card */}
      <AiInsightCard
        title="Attribution Pipeline Status"
        insight="A total of 4 calendar files are marked low confidence (<60%) in alignment rules. These are typical cross-functional discussions where multiple internal deliverables are mentioned. Splitting allocation directly reduces unattributed leak calculations."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left: Queue Listing */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center bg-white border border-slate-100 p-4 rounded-xl shadow-3xs">
            <span className="text-xs font-bold font-mono uppercase text-slate-400">
              Low Confidence Events ({queue.length} items remaining)
            </span>
            <span className="text-[10px] bg-amber-50 text-amber-700 py-1 px-2.5 rounded-full font-bold font-mono uppercase">
              Action Required
            </span>
          </div>

          <div className="space-y-4">
            {queue.map((item) => {
              const isSplitting = activeSplitId === item.id;

              return (
                <div
                  key={item.id}
                  className={`bg-white border rounded-xl overflow-hidden transition-all shadow-3xs ${
                    isSplitting ? 'ring-2 ring-indigo-500 border-transparent' : 'border-slate-150'
                  }`}
                >
                  {/* Item Header */}
                  <div className="p-5 space-y-3">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">
                          {item.title}
                        </h4>
                        <div className="flex flex-wrap gap-2 mt-2 text-[11px] text-slate-500">
                          <span>Organizer: <strong className="text-slate-700">{item.organizer}</strong></span>
                          <span>•</span>
                          <span>Duration: <strong>{item.duration} mins</strong></span>
                          <span>•</span>
                          <span>Cost: <strong className="text-slate-900">{formatRupee(item.cost)}</strong></span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                          item.confidence >= 50
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}>
                          {item.confidence}% Confidence
                        </span>
                        <div className="text-[10px] text-slate-400 mt-1 font-mono">{item.date}</div>
                      </div>
                    </div>

                    {/* AI Reasoning Text */}
                    <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-lg">
                      <div className="flex gap-1.5 items-start">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-400 font-mono tracking-wider block">
                            Inference reasoning notes
                          </span>
                          <p className="text-slate-700 text-[11.5px] leading-relaxed mt-1 font-medium">
                            {item.reason}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Row action buttons */}
                    <div className="flex flex-wrap justify-between items-center gap-2 pt-3 border-t border-slate-100">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <span>Suggested:</span>
                        <span className="px-2 py-0.5 font-bold text-slate-700 bg-slate-100 border rounded">
                          {item.suggestedProject}
                        </span>
                      </div>

                      <div className="flex gap-1.5">
                        <button
                          onClick={() => onAccept(item.id, item.suggestedProject)}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-3xs transition-colors"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Accept Suggestion
                        </button>

                        <button
                          onClick={() => handleOpenSplit(item)}
                          className="px-3 py-1.5 border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
                        >
                          <Sliders className="w-3.5 h-3.5" />
                          Split Allocation
                        </button>

                        <button
                          onClick={() => onIgnore(item.id)}
                          className="px-3 py-1.5 border hover:bg-slate-50 text-slate-500 rounded-lg text-xs font-medium transition-colors"
                        >
                          Mark Unknown
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Expandable Interactive Split Allocation Block */}
                  {isSplitting && (
                    <div className="bg-slate-50/70 border-t border-indigo-100 p-5 space-y-4 animate-slide-down">
                      <div className="flex justify-between items-center pb-2 border-b border-indigo-100/50">
                        <span className="text-xs font-bold text-slate-800 flex items-center gap-1">
                          <Sliders className="w-4 h-4 text-indigo-600 animate-pulse" />
                          Multi-Project Ratio Slider Engine
                        </span>
                        <button onClick={() => setActiveSplitId(null)} className="text-slate-400 hover:text-slate-600">
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {projects.slice(0, 2).map((proj) => {
                          const val = splitState[proj.id] || 0;

                          return (
                            <div key={proj.id} className="bg-white border rounded-xl p-3.5 space-y-2 shadow-2xs">
                              <div className="flex justify-between items-center">
                                <span className="text-xs font-bold text-slate-800">{proj.name}</span>
                                <span className="text-xs font-mono font-bold text-indigo-600">{val}%</span>
                              </div>
                              <input
                                type="range"
                                min="0"
                                max="100"
                                value={val}
                                onChange={(e) => handleAdjustPercent(proj.id, Number(e.target.value))}
                                className="w-full accent-indigo-600 cursor-pointer"
                              />
                              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                                <span>Allocation cost:</span>
                                <strong className="text-slate-800">
                                  {formatRupee(Math.round((item.cost * val) / 100))}
                                </strong>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="flex justify-between items-center pt-3 border-t border-indigo-100/30">
                        <span className="text-slate-500 text-[11px] font-medium leading-none">
                          Allocation total sum must equal 100%
                        </span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleSaveSplit(item)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-1.5 px-4 rounded-lg text-xs shadow-3xs transition-colors"
                          >
                            Apply Audit Split
                          </button>
                          <button
                            onClick={() => setActiveSplitId(null)}
                            className="border hover:bg-white text-slate-600 py-1.5 px-3 rounded-lg text-xs transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {queue.length === 0 && (
              <div className="bg-emerald-50 border border-emerald-150 p-8 rounded-xl text-center space-y-3">
                <Check className="w-8 h-8 text-emerald-600 mx-auto" />
                <div>
                  <h4 className="font-bold text-emerald-950 text-sm">All Clear! No Pending Items</h4>
                  <p className="text-emerald-800 text-[11px] mt-0.5">
                    Your meetings have been attributed with high confidence metrics. Optimal synchronization achieved.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Help Instructions & Project Registry config */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-100 p-5 rounded-xl shadow-3xs space-y-4">
            <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-500" />
              How AI Mapping Works
            </h3>
            
            <p className="text-slate-600 text-xs leading-relaxed">
              CostLens AI monitors calendar signals such as title keywords, organizer history, attendee overlap, and recurrence patterns.
              If the probability matches below <strong>80% threshold</strong>, the event is routed to this review desk.
            </p>

            <div className="space-y-3 pt-3 border-t border-slate-150">
              <span className="text-[10px] uppercase font-bold text-slate-400 font-mono tracking-wider block">
                Active Projects Directory
              </span>
              <div className="space-y-2">
                {projects.map((proj) => (
                  <div key={proj.id} className="flex justify-between items-center text-xs">
                    <span className="text-slate-700 font-semibold">{proj.name}</span>
                    <span className="text-slate-400 font-mono text-[10px]">
                      {proj.involvedTeams.length} teams linked
                    </span>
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
