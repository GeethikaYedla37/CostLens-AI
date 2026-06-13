import React from 'react';
import {
  TrendingDown,
  AlertTriangle,
  Clock,
  Sparkles,
  Search,
  SlidersHorizontal,
  ChevronRight,
  TrendingUp,
  Brain,
  HelpCircle,
  Percent,
  Download,
  ShieldCheck,
  Zap,
  ArrowRight
} from 'lucide-react';
import { Project, HighlightAlert } from '../types';
import { formatRupee } from '../data/demoData';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import AiInsightCard from './AiInsightCard';
import controlRoomVisual from '../../assets/visuals/costlens-hero-control-room.webp';

interface DashboardScreenProps {
  projects: Project[];
  alerts: HighlightAlert[];
  setView: (view: string) => void;
  unattributedCost: number;
  analysisSummary: string;
  isLiveMode: boolean;
}

export default function DashboardScreen({
  projects,
  alerts,
  setView,
  unattributedCost,
  analysisSummary,
  isLiveMode
}: DashboardScreenProps) {
  // Compute some statistics
  const totalCost = projects.reduce((acc, p) => acc + p.currentCost, 0);
  const totalBudget = projects.reduce((acc, p) => acc + p.monthlyBudget, 0);
  const totalForecasted = projects.reduce((acc, p) => acc + p.forecastedCost, 0);
  
  // Budget at risk = sum of overruns or projected overruns
  const totalAtRisk = projects.reduce((acc, p) => {
    if (p.forecastedCost > p.monthlyBudget) {
      return acc + (p.forecastedCost - p.monthlyBudget);
    }
    return acc;
  }, 0);

  const teamPalette = ['#4F46E5', '#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#7C3AED'];
  const teamCostMap = projects.reduce((map, project) => {
    const teams = project.involvedTeams.length ? project.involvedTeams : ['Unmapped'];
    const splitCost = project.currentCost / teams.length;
    teams.forEach((team) => map.set(team, (map.get(team) || 0) + splitCost));
    return map;
  }, new Map<string, number>());
  const teamCostData = Array.from(teamCostMap.entries())
    .map(([name, value], index) => ({ name, value: Math.round(value), color: teamPalette[index % teamPalette.length] }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  // Weekly historical trend data for Line Chart
  const weeklyTrendData = [
    { name: 'Week 1', Spent: Math.round(totalCost * 0.25), BudgetLimit: Math.round(totalBudget * 0.25), ProjectSpent: Math.round(totalForecasted * 0.2) },
    { name: 'Week 2', Spent: Math.round(totalCost * 0.55), BudgetLimit: Math.round(totalBudget * 0.5), ProjectSpent: Math.round(totalForecasted * 0.45) },
    { name: 'Week 3 (Current)', Spent: totalCost, BudgetLimit: Math.round(totalBudget * 0.75), ProjectSpent: Math.round(totalForecasted * 0.72) },
    { name: 'Week 4 (Proj)', Spent: totalForecasted, BudgetLimit: totalBudget, ProjectSpent: totalForecasted },
  ];

  // Project formatted chart data
  const chartProjectData = projects.map(p => ({
    name: p.name,
    'Spent to Date': p.currentCost,
    'Allocated Budget': p.monthlyBudget,
    'Forecasted Monthly': p.forecastedCost,
  }));

  const RADIAN = Math.PI / 180;
  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" className="text-[10px] font-bold">
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Control Panel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-5">
        <div>
          <span className="text-[10.5px] font-bold font-mono tracking-widest text-indigo-600 bg-indigo-50 px-2 py-1 rounded-sm uppercase">
            Project Burn Control Tower
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 mt-1.5 font-sans">
            HR Spend Intelligence
          </h2>
          <p className="text-slate-500 text-xs md:text-sm mt-0.5">
            Real-time visual monitoring of cross-project leadership meeting allocations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-white border border-slate-200/80 rounded-lg px-3 py-1.5 flex items-center gap-2 text-xs text-slate-700 shadow-3xs">
            <span className="font-mono text-slate-500">Cycle:</span>
            <span className="font-semibold text-slate-900">June 1 - June 30</span>
          </div>
          <button 
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white transition-colors px-3 py-1.5 rounded-lg text-xs font-medium shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            Export Report
          </button>
        </div>
      </div>

      {/* Screen AI Insight */}
      <AiInsightCard
        title={isLiveMode ? 'Live Control Tower Assessment' : 'Control Tower Spend Assessment'}
        insight={isLiveMode ? analysisSummary : 'Redundant recurring syncs are driving rapid budget overruns. By shifting FinFlow UI polish reviews and Hiring Committee panels async, CostLens projects saving ₹4.8L this billing cycle. Senior director time spent in meetings is up 28 hours from target threshold.'}
        actionText="Simulate These Savings Now"
        onActionClick={() => setView('simulator')}
        visualSrc={controlRoomVisual}
        visualAlt="CostLens executive control tower showing calendar costs flowing into project spend intelligence"
      />

      {/* KPI Cards Deck */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Metric 1 */}
        <div className="bg-white border border-slate-100 p-5 rounded-xl shadow-3xs relative overflow-hidden flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start">
              <span className="text-[10.5px] font-semibold text-slate-500 uppercase tracking-wider font-mono">
                Total Meeting cost
              </span>
              <div className="p-1 px-1.5 bg-indigo-50 text-indigo-700 rounded-md text-[10px] font-bold">
                MONTH TO DATE
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-3 font-mono">
              {formatRupee(totalCost, false)}
            </p>
          </div>
          <p className="text-[10.5px] text-slate-500 mt-4 flex items-center gap-1">
            <span className="text-rose-500 font-bold inline-flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" /> +14.2%
            </span>
            vs last month
          </p>
        </div>

        {/* Metric 2 */}
        <div className="bg-white border border-slate-100 p-5 rounded-xl shadow-3xs relative overflow-hidden flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start">
              <span className="text-[10.5px] font-semibold text-slate-500 uppercase tracking-wider font-mono">
                Budget overrun Risk
              </span>
              <div className="p-1 px-1.5 bg-rose-50 text-rose-700 rounded-md text-[10px] font-bold">
                FORECAST
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-3 font-mono">
              {formatRupee(totalAtRisk, false)}
            </p>
          </div>
          <p className="text-[10.5px] text-slate-500 mt-4 flex items-center gap-1">
            <span className="text-rose-500 font-bold inline-flex items-center gap-0.5">
              <AlertTriangle className="w-3 h-3" /> Critical
            </span>
            for 2 main projects
          </p>
        </div>

        {/* Metric 3 */}
        <div className="bg-white border border-slate-100 p-5 rounded-xl shadow-3xs overflow-hidden flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start">
              <span className="text-[10.5px] font-semibold text-slate-500 uppercase tracking-wider font-mono">
                Potential monthly savings
              </span>
              <div className="p-1 px-1.5 bg-emerald-50 text-emerald-700 rounded-md text-[10px] font-bold">
                RECOMMENDATION
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-3 font-mono">
              ₹4.82L
            </p>
          </div>
          <button
            onClick={() => setView('simulator')}
            className="text-[10.5px] text-indigo-600 hover:text-indigo-950 hover:underline mt-4 flex items-center gap-1 text-left font-semibold"
          >
            Review optimization draft <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* Metric 4 */}
        <div className="bg-white border border-slate-100 p-5 rounded-xl shadow-3xs overflow-hidden flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start">
              <span className="text-[10.5px] font-semibold text-slate-500 uppercase tracking-wider font-mono">
                Unattributed cost
              </span>
              <div className="p-1 px-1.5 bg-amber-50 text-amber-700 rounded-md text-[10px] font-bold">
                QUEUE
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-3 font-mono">
              {formatRupee(unattributedCost, false)}
            </p>
          </div>
          <button
            onClick={() => setView('attribution-queue')}
            className="text-[10.5px] text-amber-700 hover:text-amber-950 hover:underline mt-4 flex items-center gap-1 text-left font-semibold"
          >
            Categorize 4 low-confidence syncs <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* Metric 5 */}
        <div className="bg-white border border-slate-100 p-5 rounded-xl shadow-3xs overflow-hidden flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start">
              <span className="text-[10.5px] font-semibold text-slate-500 uppercase tracking-wider font-mono">
                AI Attribution Accuracy
              </span>
              <div className="p-1 px-1.5 bg-indigo-50 text-indigo-700 rounded-md text-[10px] font-bold font-mono">
                LLM CONF
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-3 font-mono">
              94.6%
            </p>
          </div>
          <p className="text-[10.5px] text-slate-500 mt-4 flex items-center gap-1">
            <span className="text-emerald-500 font-bold inline-flex items-center gap-0.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Optimal
            </span>
            feedback score
          </p>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart 1: Project Spend vs Budget */}
        <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-3xs lg:col-span-2">
          <div className="flex items-center justify-between pb-4 border-b border-slate-50 mb-4">
            <div>
              <h3 className="font-semibold text-slate-900 text-sm">
                Project Spend vs Budget
              </h3>
              <p className="text-slate-400 text-[11px] mt-0.5">
                Current month allocated corporate capacity compared with active calendar burn.
              </p>
            </div>
          </div>
          
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartProjectData}
                margin={{ top: 20, right: 30, left: 10, bottom: 5 }}
                barSize={24}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" tick={{ fill: '#64748B', fontSize: 11 }} />
                <YAxis tickFormatter={(v: number) => `₹${v / 100000}L`} tick={{ fill: '#64748B', fontSize: 11 }} />
                <Tooltip
                  formatter={(value: any) => [formatRupee(Number(value)), '']}
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: '8px' }}
                />
                <Legend iconSize={8} iconType="circle" wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
                <Bar dataKey="Allocated Budget" fill="#E2E8F0" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Spent to Date" fill="#4F46E5" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Forecasted Monthly" fill="#F59E0B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Cost by Team / Role */}
        <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-3xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-50 mb-4">
            <div>
              <h3 className="font-semibold text-slate-900 text-sm">
                Cost Contribution by Team
              </h3>
              <p className="text-slate-400 text-[11px] mt-0.5">
                Distribution of calendar spend across operating bands.
              </p>
            </div>
          </div>

          <div className="h-48 w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={teamCostData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                  label={true}
                  labelLine={false}
                >
                  {teamCostData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: any) => formatRupee(Number(value))} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 mt-4">
            {teamCostData.map((team) => (
              <div key={team.name} className="flex justify-between items-center text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: team.color }} />
                  <span className="text-slate-700 font-medium">{team.name}</span>
                </div>
                <span className="font-semibold font-mono text-slate-800">
                  {formatRupee(team.value, true)}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Second Row: Risk Forecast Trend & Executive Alerts Side-By-Side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Risk Trend Chart */}
        <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-3xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-50 mb-4">
            <div>
              <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-1.5">
                <Brain className="w-4 h-4 text-indigo-500" />
                Budget Risk Run-Rate Chart
              </h3>
              <p className="text-slate-400 text-[11px] mt-0.5">
                Week-over-week cumulative active calendar cost vs configured threshold.
              </p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyTrendData} margin={{ top: 10, right: 30, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tickFormatter={(v: number) => `₹${v / 100000}L`} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip formatter={(value: any) => formatRupee(Number(value))} />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 5 }} />
                <Line type="monotone" dataKey="Spent" name="Projected Run-rate" stroke="#EF4444" strokeWidth={3} activeDot={{ r: 8 }} />
                <Line type="monotone" dataKey="ProjectSpent" name="Standard Burn rate" stroke="#4F46E5" strokeWidth={2} />
                <Line type="monotone" dataKey="BudgetLimit" name="Target Boundary" stroke="#10B981" strokeWidth={2} strokeDasharray="4 4" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Executive Alerts Panel */}
        <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-3xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-50 mb-4">
              <div>
                <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  Executive Anomaly Detection Alerts
                </h3>
                <p className="text-slate-400 text-[11px] mt-0.5">
                  Automated LLM scan identifying negative pattern spend overlays.
                </p>
              </div>
            </div>

            <div className="space-y-3 max-h-60 overflow-y-auto">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`border rounded-lg p-3 flex gap-3 transition-colors ${
                    alert.type === 'critical'
                      ? 'border-red-100 bg-red-50/40 text-red-900'
                      : 'border-amber-100 bg-amber-50/40 text-amber-900'
                  }`}
                >
                  <div className="p-1.5 bg-white rounded border self-start">
                    <AlertTriangle className={`w-3.5 h-3.5 ${alert.type === 'critical' ? 'text-red-500' : 'text-amber-500'}`} />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold leading-relaxed">
                      {alert.text}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-[10px] font-mono bg-white border px-1.5 py-0.5 rounded-sm font-medium">
                        Impact: <strong className="text-slate-800">{alert.impactValue}</strong>
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {alert.timeAgo}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-50 flex justify-between items-center mt-4">
            <span className="text-xs text-slate-500 font-mono">
              Confidence threshold is locked at 80%
            </span>
            <button
              onClick={() => setView('project-burn')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-950 flex items-center gap-1"
            >
              Examine project breakdown <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
