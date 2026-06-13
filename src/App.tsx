import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import DashboardScreen from './components/DashboardScreen';
import CalendarImportScreen from './components/CalendarImportScreen';
import ProjectBurnScreen from './components/ProjectBurnScreen';
import HeatmapScreen from './components/HeatmapScreen';
import AttributionQueueScreen from './components/AttributionQueueScreen';
import SimulatorScreen from './components/SimulatorScreen';
import EmployeesScreen from './components/EmployeesScreen';
import SettingsScreen from './components/SettingsScreen';
import { AttributionItem, CalendarAnalysisResult, CalendarMeeting, HeatmapMeeting, HighlightAlert, Project } from './types';
import {
  INITIAL_PROJECTS,
  INITIAL_ALERTS,
  INITIAL_IMPORT_MEETINGS,
  INITIAL_ATTRIBUTION_QUEUE,
  INITIAL_HEATMAP_MEETINGS,
  formatRupee
} from './data/demoData';
import { Bell, User, CalendarDays, Search, HelpCircle, Eye, RefreshCw, Layers } from 'lucide-react';

export default function App() {
  const [view, setView] = useState<string>('dashboard');
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [alerts, setAlerts] = useState<HighlightAlert[]>(INITIAL_ALERTS);
  const [meetings, setMeetings] = useState<CalendarMeeting[]>(INITIAL_IMPORT_MEETINGS);
  const [queue, setQueue] = useState<AttributionItem[]>(INITIAL_ATTRIBUTION_QUEUE);
  const [heatmapMeetings, setHeatmapMeetings] = useState<HeatmapMeeting[]>(INITIAL_HEATMAP_MEETINGS);
  const [isLiveMode, setIsLiveMode] = useState(false);
  const [analysisSummary, setAnalysisSummary] = useState('Demo calendar data is loaded. Connect Google Calendar to analyze real meeting spend.');

  // Unattributed sum computed from active queue
  const unattributedSum = queue.reduce((acc, val) => acc + val.cost, 0);

  // Dynamic reload trigger simulations
  const handleLoadDemoData = () => {
    setProjects(INITIAL_PROJECTS);
    setAlerts(INITIAL_ALERTS);
    setMeetings(INITIAL_IMPORT_MEETINGS);
    setQueue(INITIAL_ATTRIBUTION_QUEUE);
    setHeatmapMeetings(INITIAL_HEATMAP_MEETINGS);
    setIsLiveMode(false);
    setAnalysisSummary('Demo calendar data is loaded. Connect Google Calendar to analyze real meeting spend.');
  };

  const handleLiveAnalysis = (analysis: CalendarAnalysisResult) => {
    setProjects(analysis.projects);
    setAlerts(analysis.alerts);
    setMeetings(analysis.meetings);
    setQueue(analysis.queue);
    setHeatmapMeetings(analysis.heatmap);
    setIsLiveMode(true);
    setAnalysisSummary(analysis.executiveSummary);
  };

  // State interaction handler when accepting AI split suggestion
  const handleAcceptAttribution = (id: string, projectName: string, splits?: { [pId: string]: number }) => {
    // 1. Locate matched attribution item
    const item = queue.find((q) => q.id === id);
    if (!item) return;

    // 2. Remove from queue list
    setQueue((prev) => prev.filter((q) => q.id !== id));

    // 3. Insert newly annotated item into general meetings log
    const validatedNewMeeting: CalendarMeeting = {
      id: `m-added-${Date.now()}`,
      title: item.title,
      organizer: item.organizer,
      attendeesCount: item.attendeesCount,
      duration: item.duration,
      recurrence: 'Ad-hoc',
      status: 'Imported',
      suggestedProject: projectName,
      confidence: 100,
      cost: item.cost,
      date: item.date
    };
    setMeetings((prev) => [validatedNewMeeting, ...prev]);

    // 4. Distribute and update actual project spends reactively!
    setProjects((prevProjects) => {
      return prevProjects.map((proj) => {
        if (splits) {
          // If split is configured, add matching portion
          const splitPercent = splits[proj.id];
          if (splitPercent) {
            const addedCost = (item.cost * splitPercent) / 100;
            return {
              ...proj,
              currentCost: proj.currentCost + addedCost
            };
          }
        } else if (proj.name === projectName) {
          // Add full cost to the single main matched project
          return {
            ...proj,
            currentCost: proj.currentCost + item.cost
          };
        }
        return proj;
      });
    });

    // 5. Add an audit alert noting the approved allocation.
    const newAlert: HighlightAlert = {
      id: `alert-${Date.now()}`,
      text: `Attribution approved: "${item.title}" linked ₹${(item.cost / 1000).toFixed(1)}k of meeting cost to project spend.`,
      type: 'info',
      impactValue: `₹${(item.cost / 1000).toFixed(1)}k Linked`,
      timeAgo: 'Just now'
    };
    setAlerts((prev) => [newAlert, ...prev]);
  };

  const handleIgnoreAttribution = (id: string) => {
    setQueue((prev) => prev.filter((q) => q.id !== id));
  };

  // Direct render switcher
  const renderStageContent = () => {
    switch (view) {
      case 'dashboard':
        return (
          <DashboardScreen
            projects={projects}
            alerts={alerts}
            setView={setView}
            unattributedCost={unattributedSum}
            analysisSummary={analysisSummary}
            isLiveMode={isLiveMode}
          />
        );
      case 'calendar-import':
        return (
          <CalendarImportScreen
            onLoadDemoData={handleLoadDemoData}
            onLiveAnalysis={handleLiveAnalysis}
            meetings={meetings}
            analysisSummary={analysisSummary}
            isLiveMode={isLiveMode}
          />
        );
      case 'project-burn':
        return (
          <ProjectBurnScreen
            projects={projects}
            meetings={meetings}
            isLiveMode={isLiveMode}
            onOpenSimulator={() => setView('simulator')}
          />
        );
      case 'heatmap':
        return (
          <HeatmapScreen
            heatmapMeetings={heatmapMeetings}
            isLiveMode={isLiveMode}
            onOpenSimulator={() => setView('simulator')}
          />
        );
      case 'attribution-queue':
        return (
          <AttributionQueueScreen
            queue={queue}
            projects={projects}
            isLiveMode={isLiveMode}
            onAccept={handleAcceptAttribution}
            onIgnore={handleIgnoreAttribution}
          />
        );
      case 'simulator':
        return <SimulatorScreen projects={projects} />;
      case 'employees':
        return <EmployeesScreen />;
      case 'settings':
        return <SettingsScreen />;
      default:
        return (
          <div className="p-8 text-center text-slate-500">
            Navigation focus is missing. Directing back to the main tower.
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex font-sans antialiased text-slate-800">
      {/* Navigation Sidebar */}
      <Sidebar currentView={view} setView={setView} unattributedCount={queue.length} />

      {/* Primary Application Workspace */}
      <div className="flex-1 flex flex-col min-w-0 max-h-screen overflow-y-auto">
        
        {/* Top Operational Navigation Bar */}
        <header className="bg-white border-b border-slate-100 h-16 flex items-center justify-between px-8 shrink-0 sticky top-0 z-30">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest font-mono">
              Enterprise Tenant: {isLiveMode ? 'Live Google Calendar' : 'CostLens Demo Org'}
            </span>
          </div>

          <div className="flex items-center gap-5">
            {/* Search and help widgets */}
            <div className="hidden sm:flex text-slate-400 gap-1.5 items-center mr-2">
              <span className="text-xs font-semibold uppercase tracking-wider font-mono text-slate-400">
                LOB: R&D Operations
              </span>
            </div>

            {/* In-app notifications/alerts count indicator */}
            <div className="relative cursor-pointer hover:bg-slate-50 p-2 rounded-full transition-colors flex items-center justify-center">
              <Bell className="w-4.5 h-4.5 text-slate-500" />
              {alerts.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-rose-500 text-white font-bold font-mono text-[9px] w-4 h-4 rounded-full flex items-center justify-center">
                  {alerts.length}
                </span>
              )}
            </div>

            {/* Profile Avatar credentials */}
            <div className="flex items-center gap-2 border-l border-slate-100 pl-4">
              <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-2xs font-mono">
                YG
              </div>
              <div className="hidden md:block text-left">
                <span className="text-slate-800 text-xs font-bold block leading-none">
                  Asha Mehta
                </span>
                <span className="text-slate-400 text-[10px] mt-0.5 block leading-none">
                  People Spend Lead
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Content Container Canvas */}
        <main className="flex-1 p-8">
          {renderStageContent()}
        </main>
      </div>
    </div>
  );
}
