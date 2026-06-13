import React, { useEffect, useState } from 'react';
import {
  Flame,
  Search,
  Filter,
  Check,
  ChevronDown,
  Clock,
  Briefcase,
  AlertTriangle,
  HelpCircle,
  Eye,
  Percent,
  Sparkles
} from 'lucide-react';
import { HeatmapMeeting, RiskLevel } from '../types';
import { formatRupee, INITIAL_HEATMAP_MEETINGS } from '../data/demoData';
import AiInsightCard from './AiInsightCard';
import meetingHeatmapVisual from '../../assets/visuals/meeting-cost-heatmap.webp';

interface HeatmapScreenProps {
  heatmapMeetings: HeatmapMeeting[];
  isLiveMode: boolean;
  onOpenSimulator: () => void;
}

export default function HeatmapScreen({ heatmapMeetings, isLiveMode, onOpenSimulator }: HeatmapScreenProps) {
  const [heatmapList, setHeatmapList] = useState<HeatmapMeeting[]>(heatmapMeetings.length ? heatmapMeetings : INITIAL_HEATMAP_MEETINGS);
  const [searchTerm, setSearchTerm] = useState('');
  const [projectFilter, setProjectFilter] = useState('All');
  const [riskFilter, setRiskFilter] = useState('All');
  const [sortByCostDesc, setSortByCostDesc] = useState(true);

  useEffect(() => {
    setHeatmapList(heatmapMeetings.length ? heatmapMeetings : INITIAL_HEATMAP_MEETINGS);
  }, [heatmapMeetings]);

  // Extract filters
  const projects = ['All', ...Array.from(new Set(heatmapList.map(item => item.project)))];
  const risks = ['All', 'Critical', 'High', 'Medium', 'Healthy'];

  const filteredMeetings = heatmapList
    .filter((m) => {
      const matchesSearch = m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            m.insight.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesProj = projectFilter === 'All' || m.project === projectFilter;
      const matchesRisk = riskFilter === 'All' || m.risk === riskFilter;
      return matchesSearch && matchesProj && matchesRisk;
    })
    .sort((a, b) => {
      return sortByCostDesc ? b.monthlyCost - a.monthlyCost : a.monthlyCost - b.monthlyCost;
    });

  const getRiskColor = (level: RiskLevel) => {
    switch (level) {
      case 'Critical': return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'High': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Medium': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Healthy': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-indigo-50/50 pb-5">
        <div>
          <span className="text-[10.5px] font-bold font-mono tracking-widest text-indigo-600 bg-indigo-50 px-2 py-1 rounded-sm uppercase">
            Risk & Waste Discovery
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 mt-1.5 font-sans">
            Meeting Cost Heatmap
          </h2>
          <p className="text-slate-500 text-xs md:text-sm mt-0.5">
            Identify and isolate top recurring calendar items driving corporate drain.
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
        title="Heatmap Risk Analysis"
        insight="The 'Acme Migration War Room' is currently top-ranked at ₹3.84L/month in total expenditure. Removing non-essential senior leads and capping meetings at 45 minutes of scheduled duration is projected to trim ₹1.82L from operational loss immediately."
        actionText="Apply Meeting Hygiene Triggers"
        onActionClick={onOpenSimulator}
        visualSrc={meetingHeatmapVisual}
        visualAlt="Meeting cost heatmap showing recurring meetings ranked by cost and risk"
      />

      {/* Grid: Fast Statistics summaries on Heatmap */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-3xs">
          <span className="text-[10px] uppercase font-bold tracking-wider font-mono text-slate-400">
            Total Recurring Calendar Tax
          </span>
          <p className="text-xl font-bold font-mono text-slate-800 mt-2">
            {formatRupee(heatmapList.reduce((acc, val) => acc + val.monthlyCost, 0))}
          </p>
          <span className="text-[10.5px] text-slate-500 mt-2 block">
            Accumulated monthly routine schedule block
          </span>
        </div>

        <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-3xs">
          <span className="text-[10px] uppercase font-bold tracking-wider font-mono text-slate-400">
            Critical Redundant Events
          </span>
          <p className="text-xl font-bold text-rose-600 font-mono mt-2">
            {heatmapList.filter(m => m.risk === 'Critical').length} Items
          </p>
          <span className="text-[10px] text-rose-500 font-medium mt-1 block flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" /> Requiring immediate intervention
          </span>
        </div>

        <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-3xs">
          <span className="text-[10px] uppercase font-bold tracking-wider font-mono text-slate-400">
            Estimated Wastage Coefficient
          </span>
          <p className="text-xl font-bold text-amber-600 font-mono mt-2">
            35% of total
          </p>
          <span className="text-[10.5px] text-slate-500 mt-2 block">
            Due to senior overstaffing & padding
          </span>
        </div>
      </div>

      {/* Filters bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by meeting title, insight..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-700 outline-hidden focus:border-indigo-500 hover:bg-slate-50/50 shadow-3xs"
            />
          </div>

          <button
            onClick={() => setSortByCostDesc(!sortByCostDesc)}
            className="px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white text-xs hover:bg-slate-50 text-slate-600 flex items-center gap-1 font-semibold whitespace-nowrap shadow-3xs"
          >
            Cost: {sortByCostDesc ? 'High to Low' : 'Low to High'}
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${!sortByCostDesc ? 'rotate-180' : ''}`} />
          </button>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          {/* Project filter */}
          <div className="flex items-center gap-1 bg-slate-50 border rounded-lg px-2.5 py-1 shadow-3xs">
            <Briefcase className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={projectFilter}
              onChange={(e) => setProjectFilter(e.target.value)}
              className="bg-transparent border-0 text-slate-600 font-medium text-xs outline-hidden"
            >
              {projects.map((proj) => (
                <option key={proj} value={proj}>
                  {proj === 'All' ? 'All Projects' : proj}
                </option>
              ))}
            </select>
          </div>

          {/* Risk filter */}
          <div className="flex items-center gap-1 bg-slate-50 border rounded-lg px-2.5 py-1 shadow-3xs">
            <AlertTriangle className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="bg-transparent border-0 text-slate-600 font-medium text-xs outline-hidden"
            >
              {risks.map((r) => (
                <option key={r} value={r}>
                  {r === 'All' ? 'All Risks' : `${r} Risk`}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Heatmap Meetings Table */}
      <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-3xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-150 text-slate-400 text-[10px] font-bold uppercase tracking-wider bg-slate-50/50">
                <th className="py-3 px-4">Meeting Title</th>
                <th className="py-3 px-4">Allocated Project</th>
                <th className="py-3 px-4 text-right">Estimate Monthly Cost</th>
                <th className="py-3 px-4 text-center">Duration</th>
                <th className="py-3 px-4 text-center">Headcount</th>
                <th className="py-3 px-4">Seniority mix / Staffing Layer</th>
                <th className="py-3 px-4">Recurrence Frequency</th>
                <th className="py-3 px-4">Audited Risk Classification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-xs text-slate-700">
              {filteredMeetings.map((m) => (
                <tr key={m.id} className="hover:bg-indigo-50/10 transition-colors">
                  <td className="py-4 px-4 font-semibold text-slate-900">
                    {m.title}
                  </td>
                  <td className="py-4 px-4">
                    <span className="px-2 py-0.5 rounded bg-slate-100 font-medium text-slate-600 text-[10.5px]">
                      {m.project}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right font-mono font-bold text-slate-900 text-sm">
                    {formatRupee(m.monthlyCost, false)}
                  </td>
                  <td className="py-4 px-4 text-center font-mono font-medium text-slate-600">
                    {m.duration} mins
                  </td>
                  <td className="py-4 px-4 text-center font-mono font-medium text-slate-800">
                    {m.attendees} pax
                  </td>
                  <td className="py-4 px-4 text-slate-500 font-medium">
                    <span className="block text-slate-700 font-semibold">{m.seniorityMix}</span>
                    <span className="block text-[10px] text-indigo-600 mt-0.5 font-medium italic">{m.insight}</span>
                  </td>
                  <td className="py-4 px-4 text-slate-600 font-medium">
                    {m.recurrence}
                  </td>
                  <td className="py-4 px-4">
                    <span className={`inline-flex px-2 bg-white ${getRiskColor(m.risk)} border rounded-full text-[10px] font-bold`}>
                      {m.risk}
                    </span>
                  </td>
                </tr>
              ))}
              {filteredMeetings.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    No matching recurring meeting files discovered with selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
