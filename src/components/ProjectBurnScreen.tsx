import React, { useState } from 'react';
import {
  Coins,
  ChevronRight,
  TrendingUp,
  AlertTriangle,
  User,
  ShieldAlert,
  ArrowRight,
  X,
  Plus,
  Compass,
  CheckCircle,
  Clock,
  Sparkles
} from 'lucide-react';
import { CalendarMeeting, Project, RiskLevel } from '../types';
import { formatRupee } from '../data/demoData';
import AiInsightCard from './AiInsightCard';

interface ProjectBurnScreenProps {
  projects: Project[];
  meetings: CalendarMeeting[];
  isLiveMode: boolean;
  onOpenSimulator: () => void;
}

export default function ProjectBurnScreen({ projects, meetings, isLiveMode, onOpenSimulator }: ProjectBurnScreenProps) {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [riskFilter, setRiskFilter] = useState('All');

  // Demo meeting drivers mapped to each project for the detail drawer.
  const getTopMeetingsForProject = (projName: string) => {
    if (isLiveMode) {
      const liveMeetings = meetings
        .filter((meeting) => meeting.suggestedProject === projName)
        .sort((a, b) => b.cost - a.cost)
        .slice(0, 3)
        .map((meeting) => ({ title: meeting.title, cost: meeting.cost, count: 1 }));
      if (liveMeetings.length > 0) return liveMeetings;
    }

    switch (projName) {
      case 'FinFlow App':
        return [
          { title: 'Weekly Platform Alignment', cost: 61750, count: 4 },
          { title: 'FinFlow UI Polish Board', cost: 11250, count: 4 },
          { title: 'Mobile Performance Review', cost: 9120, count: 2 }
        ];
      case 'Acme Migration':
        return [
          { title: 'Acme Migration War Room', cost: 96000, count: 20 },
          { title: 'Emergency Rollback War Room', cost: 48000, count: 1 },
          { title: 'Migration Architecture Sync', cost: 11500, count: 2 }
        ];
      case 'Internal Ops':
        return [
          { title: 'Bi-Weekly Team Retro & Fun', cost: 62000, count: 2 },
          { title: 'Operations & Strategy Retro', cost: 62000, count: 2 },
          { title: 'Friday All-Hands Catchup', cost: 12000, count: 4 }
        ];
      case 'Project Phoenix':
        return [
          { title: 'Phoenix Security Auditing', cost: 29000, count: 2 },
          { title: 'Core R&D Review', cost: 14500, count: 4 },
          { title: 'Phoenix Kickoff and Scope Board', cost: 8200, count: 1 }
        ];
      case 'Hiring Platform':
        return [
          { title: 'Candidate Interview Debriefs', cost: 42000, count: 12 },
          { title: 'Hiring Committee Panel Review', cost: 7500, count: 4 }
        ];
      default:
        return [];
    }
  };

  const getRiskBadgeStyles = (risk: RiskLevel) => {
    switch (risk) {
      case 'Critical':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'High':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Medium':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Healthy':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const filteredProjects = projects.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.owner.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.topCostDriver.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRisk = riskFilter === 'All' || p.risk === riskFilter;
    return matchesSearch && matchesRisk;
  });

  return (
    <div className="space-y-6 relative">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-5">
        <div>
          <span className="text-[10.5px] font-bold font-mono tracking-widest text-indigo-600 bg-indigo-50 px-2 py-1 rounded-sm uppercase">
            Finance & Strategy
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 mt-1.5 font-sans">
            Project Burn Control Deck
          </h2>
          <p className="text-slate-500 text-xs md:text-sm mt-0.5">
            Audit cumulative leadership calendar expenditure alongside official budgets.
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
        title="Burn Threshold Analysis"
        insight="Operational spend alert: Acme Migration has surpassed 97% of budgeted HR meeting allocations with 18 days left in the cycle. This is triggered by a 240% leap in Director-level administrative attendance. Click on a row to explore active mitigation choices."
        actionText="Simulate Recovery Models"
        onActionClick={onOpenSimulator}
      />

      {/* Search & Filter bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
        <div className="relative w-full md:w-96">
          <input
            type="text"
            placeholder="Search projects, owners, drivers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-lg pl-3 pr-3 py-2 text-xs text-slate-700 outline-hidden focus:border-indigo-500 shadow-3xs"
          />
        </div>

        <div className="flex gap-2 w-full md:w-auto">
          {['All', 'Critical', 'High', 'Medium', 'Healthy'].map((level) => (
            <button
              key={level}
              onClick={() => setRiskFilter(level)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                riskFilter === level
                  ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {/* Projects Burn Table */}
      <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-3xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-150 text-slate-400 text-[10px] font-semibold uppercase tracking-wider bg-slate-50/55">
                <th className="py-3 px-4">Project</th>
                <th className="py-3 px-4">Owner</th>
                <th className="py-3 px-4 text-right">Monthly Budget</th>
                <th className="py-3 px-4 text-right font-medium">Calendar Burn Cost</th>
                <th className="py-3 px-4 text-center">Remaining Burn %</th>
                <th className="py-3 px-4 text-right">Forecast Month-End</th>
                <th className="py-3 px-4 text-center">Risk status</th>
                <th className="py-3 px-4">Primary Cost Driver</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-xs text-slate-700">
              {filteredProjects.map((p) => {
                const burnPct = Math.round((p.currentCost / p.monthlyBudget) * 100);
                const overLimit = p.currentCost > p.monthlyBudget;

                return (
                  <tr
                    key={p.id}
                    onClick={() => setSelectedProject(p)}
                    className="hover:bg-indigo-50/20 cursor-pointer transition-colors group"
                  >
                    <td className="py-4 px-4 font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                      {p.name}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-1.5">
                        <div className="w-5 h-5 bg-slate-100 rounded-full flex items-center justify-center text-[8.5px] uppercase font-bold font-mono">
                          {p.owner[0]}
                        </div>
                        <span>{p.owner}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-right font-mono text-slate-500 font-medium">
                      {formatRupee(p.monthlyBudget)}
                    </td>
                    <td className="py-4 px-4 text-right font-mono font-bold text-slate-900">
                      {formatRupee(p.currentCost)}
                    </td>
                    <td className="py-4 px-4 text-center">
                      <div className="flex flex-col items-center gap-1">
                        <div className="w-24 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-1.5 rounded-full ${
                              burnPct >= 95 ? 'bg-red-500' : burnPct >= 70 ? 'bg-amber-500' : 'bg-emerald-500'
                            }`}
                            style={{ width: `${Math.min(burnPct, 100)}%` }}
                          />
                        </div>
                        <span className={`text-[10px] font-mono font-bold ${overLimit ? 'text-rose-600' : 'text-slate-500'}`}>
                          {burnPct}% Burned
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-right font-mono font-bold text-slate-900">
                      {formatRupee(p.forecastedCost)}
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className={`inline-flex px-2 py-0.5 rounded-full border text-[10px] font-bold ${getRiskBadgeStyles(p.risk)}`}>
                        {p.risk}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-slate-500 max-w-xs truncate font-medium">
                      {p.topCostDriver}
                    </td>
                  </tr>
                );
              })}

              {filteredProjects.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    No active projects found matching selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Side drawer for Project details */}
      {selectedProject && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex justify-end transition-opacity">
          <div className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col justify-between overflow-y-auto animate-slide-in p-6 border-l border-slate-100">
            
            {/* Drawer Header */}
            <div>
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div
                    className="w-3.5 h-3.5 rounded-full"
                    style={{ backgroundColor: selectedProject.color }}
                  />
                  <h3 className="text-lg font-bold text-slate-900 font-sans tracking-tight">
                    {selectedProject.name} Details
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedProject(null)}
                  className="p-1 px-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Project owner: <span className="font-semibold text-slate-700">{selectedProject.owner}</span>
              </p>

              {/* Progress gauge area */}
              <div className="mt-6 bg-slate-50 border border-slate-100 p-4 rounded-xl space-y-3">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-500">Monthly Budget Burn Progression</span>
                  <span className="font-mono font-bold text-slate-900">
                    {Math.round((selectedProject.currentCost / selectedProject.monthlyBudget) * 100)}%
                  </span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div
                    className="h-2 rounded-full font-bold bg-indigo-600"
                    style={{ width: `${Math.min((selectedProject.currentCost / selectedProject.monthlyBudget) * 100, 100)}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-slate-500 border-t border-slate-200/50 pt-2.5 font-mono">
                  <span>Spent: <strong>{formatRupee(selectedProject.currentCost)}</strong></span>
                  <span>Cap: <strong>{formatRupee(selectedProject.monthlyBudget)}</strong></span>
                </div>
              </div>

              {/* AI Attribution Reasoning section */}
              <div className="mt-6 space-y-2">
                <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                  AI Intelligence Attribution Logic
                </h4>
                <div className="bg-gradient-to-r from-indigo-50/50 to-blue-50/50 p-4 rounded-xl border border-indigo-100/50 text-xs leading-relaxed text-indigo-950 font-medium">
                  {selectedProject.reasoning}
                </div>
              </div>

              {/* Involved teams tagging */}
              <div className="mt-6 space-y-2">
                <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-400">
                  Associated Operating Bands
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedProject.involvedTeams.map((team) => (
                    <span
                      key={team}
                      className="px-2.5 py-1 rounded bg-slate-100 text-slate-700 font-semibold text-[10.5px] uppercase tracking-wider"
                    >
                      {team}
                    </span>
                  ))}
                </div>
              </div>

              {/* Top corporate meetings contributing to this project */}
              <div className="mt-6 space-y-2">
                <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-400">
                  Primary Cost Calendar Driver
                </h4>
                <div className="space-y-2">
                  {getTopMeetingsForProject(selectedProject.name).map((meet) => (
                    <div
                      key={meet.title}
                      className="bg-white border border-slate-100 p-3 rounded-xl flex justify-between items-center hover:border-slate-300 transition-colors"
                    >
                      <div>
                        <span className="text-xs font-bold text-slate-900 block">
                          {meet.title}
                        </span>
                        <span className="text-[10px] text-slate-500 block mt-0.5">
                          Executed {meet.count} times this cycle
                        </span>
                      </div>
                      <span className="text-xs font-mono font-bold text-rose-600 bg-rose-50 px-2 py-1 rounded">
                        {formatRupee(meet.cost)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommended corrective actions list */}
              <div className="mt-6 space-y-2">
                <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-400">
                  Target Optimization Frameworks
                </h4>
                <div className="space-y-2">
                  {selectedProject.recommendedActions.map((act, idx) => (
                    <div
                      key={idx}
                      className="text-xs text-slate-700 leading-relaxed flex items-start gap-2 bg-slate-50/50 p-2.5 border rounded-lg"
                    >
                      <span className="w-5 h-5 bg-indigo-50 border border-indigo-100 rounded-full flex items-center justify-center font-bold text-indigo-700 font-mono text-[10px] shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{act}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Actions Footer inside drawer */}
            <div className="pt-6 border-t border-slate-50 flex gap-3 mt-8 bg-white">
              <button
                onClick={onOpenSimulator}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-lg text-xs flex items-center justify-center gap-1.5 shadow-2xs transition-all"
              >
                Model Corrections on Simulator <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setSelectedProject(null)}
                className="border border-slate-200 hover:bg-slate-50 text-slate-500 text-xs py-2 px-4 rounded-lg font-semibold transition-colors"
              >
                Dismiss
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
