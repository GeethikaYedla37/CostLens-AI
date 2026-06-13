import React from 'react';
import {
  LayoutDashboard,
  CalendarRange,
  Flame,
  UserCheck,
  Zap,
  Users,
  Settings,
  Coins,
  TrendingDown,
  ChevronRight
} from 'lucide-react';

interface SidebarProps {
  currentView: string;
  setView: (view: string) => void;
  unattributedCount?: number;
}

export default function Sidebar({ currentView, setView, unattributedCount = 0 }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard, badge: null },
    { id: 'calendar-import', name: 'Calendar Import', icon: CalendarRange, badge: 'Connect' },
    { id: 'project-burn', name: 'Project Burn', icon: Coins, badge: 'Alert' },
    { id: 'heatmap', name: 'Meeting Heatmap', icon: Flame, badge: null },
    { id: 'attribution-queue', name: 'Attribution Queue', icon: UserCheck, badge: unattributedCount > 0 ? `${unattributedCount} low` : null },
    { id: 'simulator', name: 'What-If Simulator', icon: Zap, badge: 'Sim' },
    { id: 'employees', name: 'Employees & Cost Bands', icon: Users, badge: 'Admin' },
    { id: 'settings', name: 'Settings', icon: Settings, badge: null },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-100 flex flex-col h-full shrink-0">
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-50 flex items-center gap-3">
        <div className="p-2 bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white rounded-lg shadow-sm font-bold flex items-center justify-center">
          <TrendingDown className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-bold text-slate-900 tracking-tight text-base leading-none flex items-center gap-1">
            CostLens <span className="text-indigo-600 font-medium">AI</span>
          </h1>
          <p className="text-[10px] text-slate-400 mt-0.5 font-medium uppercase tracking-wider">
            Cost Intelligence
          </p>
        </div>
      </div>

      {/* Navigation list */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = currentView === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all duration-150 group ${
                isActive
                  ? 'bg-slate-50 text-indigo-700 shadow-2xs font-semibold'
                  : 'text-slate-500 hover:bg-slate-50/50 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-3">
                <IconComponent
                  className={`w-4 h-4 transition-colors ${
                    isActive ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'
                  }`}
                />
                <span className="truncate">{item.name}</span>
              </div>
              <div className="flex items-center gap-1.5">
                {item.badge && (
                  <span
                    className={`text-[9.5px] px-1.5 py-0.5 rounded-sm uppercase tracking-wider font-mono font-bold font-semibold ${
                      item.badge.includes('low') || item.badge === 'Alert'
                        ? 'bg-amber-100 text-amber-800'
                        : item.badge === 'Sim'
                        ? 'bg-indigo-100 text-indigo-800 animate-pulse'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
                <ChevronRight className="w-3.5 h-3.5 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </button>
          );
        })}
      </nav>

      {/* Sidebar Footer Info */}
      <div className="p-4 border-t border-slate-50 bg-slate-50/40">
        <div className="p-3 bg-white border border-slate-100 rounded-lg">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-[10px] font-medium text-slate-400 uppercase tracking-widest leading-none">
              Calendar Sync
            </span>
          </div>
          <p className="text-slate-700 text-xs mt-1.5 font-bold">
            All systems normal
          </p>
          <p className="text-slate-500 text-[9.5px] mt-0.5">
            Next scan in 8 minutes
          </p>
        </div>
      </div>
    </aside>
  );
}
