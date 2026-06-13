import React, { useEffect, useState } from 'react';
import {
  CalendarRange,
  CheckCircle,
  Clock,
  Search,
  Filter,
  RefreshCw,
  Sparkles,
  Layers,
  ArrowRight,
  AlertOctagon,
  CalendarDays,
  CloudLightning,
  KeyRound,
  ShieldCheck
} from 'lucide-react';
import { CalendarAnalysisResult, CalendarMeeting } from '../types';
import { formatRupee } from '../data/demoData';
import { analyzeCalendarEvents, fetchCalendarEvents, getApiHealth } from '../lib/api';
import AiInsightCard from './AiInsightCard';
import attributionGraphVisual from '../../assets/visuals/hybrid-attribution-graph.webp';

interface CalendarImportScreenProps {
  onLoadDemoData: () => void;
  onLiveAnalysis: (analysis: CalendarAnalysisResult) => void;
  meetings: CalendarMeeting[];
  analysisSummary: string;
  isLiveMode: boolean;
}

export default function CalendarImportScreen({
  onLoadDemoData,
  onLiveAnalysis,
  meetings,
  analysisSummary,
  isLiveMode
}: CalendarImportScreenProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [organizerFilter, setOrganizerFilter] = useState('All');
  const [syncing, setSyncing] = useState(false);
  const [syncStep, setSyncStep] = useState(0);
  const [startDate, setStartDate] = useState('2026-06-01');
  const [endDate, setEndDate] = useState('2026-06-13');
  const [googleClientId, setGoogleClientId] = useState(() => {
    return localStorage.getItem('costlens_google_client_id') || import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
  });
  const [apiReady, setApiReady] = useState(false);
  const [geminiReady, setGeminiReady] = useState(false);
  const [liveError, setLiveError] = useState('');
  const [liveStatus, setLiveStatus] = useState('Ready to connect a real Google Calendar.');
  const [lastImportCount, setLastImportCount] = useState(meetings.length);

  const syncSteps = [
    'Requesting Google Calendar read-only consent...',
    'Fetching calendar events inside the selected date range...',
    'Normalizing attendees, organizers, durations, and recurrence signals...',
    'Running Gemini + hybrid attribution across project taxonomy and role bands...',
    'Updating project burn, heatmap, anomaly alerts, and review queue.'
  ];

  useEffect(() => {
    getApiHealth()
      .then((health) => {
        setApiReady(health.ok);
        setGeminiReady(health.geminiConfigured);
      })
      .catch(() => {
        setApiReady(false);
        setGeminiReady(false);
      });
  }, []);

  useEffect(() => {
    setLastImportCount(meetings.length);
  }, [meetings.length]);

  const handleTriggerSync = () => {
    setSyncing(true);
    setLiveError('');
    setLiveStatus('Loading the curated CostLens demo calendar.');
    setSyncStep(0);
    const interval = setInterval(() => {
      setSyncStep((prev) => {
        if (prev >= syncSteps.length - 1) {
          clearInterval(interval);
          setTimeout(() => {
            setSyncing(false);
            onLoadDemoData();
            setLiveStatus('Demo calendar loaded. Use real Google import when OAuth is configured.');
          }, 1000);
          return prev;
        }
        return prev + 1;
      });
    }, 1200);
  };

  const handleSaveClientId = () => {
    localStorage.setItem('costlens_google_client_id', googleClientId.trim());
    setLiveStatus('Google OAuth client ID saved locally in this browser.');
  };

  const handleRealCalendarImport = async () => {
    setLiveError('');
    if (!apiReady) {
      setLiveError('CostLens API is not running. Start it with npm run dev:api.');
      return;
    }
    if (!googleClientId.trim()) {
      setLiveError('Add a Google OAuth Client ID first. Gemini can analyze data, but OAuth is required to read your private calendar.');
      return;
    }

    setSyncing(true);
    setSyncStep(0);
    setLiveStatus('Opening Google consent for read-only calendar access.');

    try {
      const accessToken = await requestGoogleCalendarToken(googleClientId.trim());
      setSyncStep(1);
      setLiveStatus('Fetching real Google Calendar events.');

      const timeMin = new Date(`${startDate}T00:00:00`).toISOString();
      const timeMax = new Date(`${endDate}T23:59:59`).toISOString();
      const events = await fetchCalendarEvents(accessToken, timeMin, timeMax);
      setSyncStep(2);

      if (events.length === 0) {
        throw new Error('Google Calendar returned 0 events for this date range. Expand the range or choose a calendar with meetings.');
      }

      setLiveStatus(`Fetched ${events.length} real events. Running CostLens AI analysis.`);
      setSyncStep(3);
      const analysis = await analyzeCalendarEvents(events, { start: startDate, end: endDate });
      setSyncStep(4);
      onLiveAnalysis(analysis);
      setLastImportCount(analysis.sourceEventCount);
      setLiveStatus(`Live analysis complete: ${analysis.sourceEventCount} calendar events processed.`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown calendar import error';
      setLiveError(message);
      setLiveStatus('Live import stopped. Check OAuth/API setup and try again.');
    } finally {
      setTimeout(() => setSyncing(false), 700);
    }
  };

  // Extract unique organizers for filter
  const organizers = ['All', ...Array.from(new Set(meetings.map(m => m.organizer)))];

  // Search & Filter meetings
  const filteredMeetings = meetings.filter(m => {
    const matchesSearch = m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.suggestedProject.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = organizerFilter === 'All' || m.organizer === organizerFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-5">
        <div>
          <span className="text-[10.5px] font-bold font-mono tracking-widest text-indigo-600 bg-indigo-50 px-2 py-1 rounded-sm uppercase">
            Data Pipelines
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 mt-1.5 font-sans">
            Calendar Import Panel
          </h2>
          <p className="text-slate-500 text-xs md:text-sm mt-0.5">
            Connect real Google Calendar data, run AI attribution, and update the spend dashboard.
          </p>
        </div>
      </div>

      {/* AI Insight Card */}
      <AiInsightCard
        title={isLiveMode ? 'Live Calendar Analysis Report' : 'Calendar Synchronicity Report'}
        insight={isLiveMode ? analysisSummary : 'Google Workspace import is ready for the demo tenant. Connect a real calendar to let Gemini analyze project burn, meeting waste, attribution confidence, and budget risk from live events.'}
        visualSrc={attributionGraphVisual}
        visualAlt="Hybrid attribution graph converting calendar signals into project cost assignments"
      />

      {/* Main Grid: Card Connections and Timeline Sync */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left: Provider connections & controls */}
        <div className="space-y-6 lg:col-span-1">
          <div className="bg-white border border-slate-150 rounded-xl p-5 shadow-3xs space-y-4">
            <h3 className="font-semibold text-slate-900 text-sm">
              Workplace Calendar Sync
            </h3>

            {/* Google Calendar Card */}
            <div className="bg-slate-50 border border-slate-100 p-4 rounded-lg relative overflow-hidden">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-lg border border-slate-100 flex items-center justify-center font-bold text-blue-600 shadow-3xs text-lg">
                    G
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-800 text-xs">
                      Google Workspace Sync
                    </h4>
                    <p className="text-[11px] text-slate-500 font-medium">
                      {isLiveMode ? 'Live calendar analysis active' : 'Read-only OAuth required for real data'}
                    </p>
                  </div>
                </div>
                <span className={`text-[9.5px] py-0.5 px-2 rounded-full font-bold uppercase tracking-wider font-mono ${
                  isLiveMode ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                }`}>
                  {isLiveMode ? 'Live' : 'Setup'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-4 text-[11px] text-slate-500 border-t border-slate-200/50 pt-3">
                <div>
                  <span className="block text-[10px] text-slate-400">LAST IMPORT:</span>
                  <span className="font-semibold text-slate-700">{isLiveMode ? 'Live session' : 'Demo fixture'}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-400">IMPORTED EVENTS:</span>
                  <span className="font-semibold text-slate-700">{lastImportCount} events</span>
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-100 p-4 rounded-lg space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-semibold text-slate-800 text-xs flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-indigo-600" />
                  Google OAuth Client ID
                </h4>
                <span className={`text-[9.5px] px-2 py-0.5 rounded-full font-bold uppercase font-mono whitespace-nowrap ${
                  apiReady && geminiReady ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                }`}>
                  API {apiReady ? 'Online' : 'Offline'} / Gemini {geminiReady ? 'Ready' : 'Missing'}
                </span>
              </div>
              <input
                value={googleClientId}
                onChange={(event) => setGoogleClientId(event.target.value)}
                placeholder="Paste OAuth client ID ending in .apps.googleusercontent.com"
                className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-slate-50 text-slate-700 focus:outline-hidden focus:border-indigo-500"
              />
              <button
                onClick={handleSaveClientId}
                className="w-full text-center text-indigo-700 hover:text-indigo-950 text-[11px] font-semibold border border-indigo-100 py-1.5 rounded-lg bg-indigo-50 shadow-3xs"
              >
                Save Client ID Locally
              </button>
              <p className="text-[10.5px] text-slate-500 leading-relaxed flex gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                Gemini stays server-side. Google grants read-only calendar access for this browser session.
              </p>
            </div>

            {/* Outlook Card */}
            <div className="border border-dashed border-slate-200 p-4 rounded-lg opacity-60 bg-white">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-50 rounded-lg flex items-center justify-center font-bold text-blue-800 text-lg">
                    O
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-800 text-xs">
                      Microsoft Outlook Sync
                    </h4>
                    <p className="text-[10px] text-indigo-600 font-semibold uppercase tracking-wider">
                      Roadmap
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Date Range & Actions */}
            <div className="space-y-3 pt-3 border-t border-slate-50">
              <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider leading-none">
                Select Cycle Focus Range
              </label>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-slate-50 text-slate-700 focus:outline-hidden font-mono"
                />
                <input
                  type="date"
                  value={endDate}
                  onChange={(event) => setEndDate(event.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-slate-50 text-slate-700 focus:outline-hidden font-mono"
                />
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <button
                  disabled={syncing}
                  onClick={handleRealCalendarImport}
                  className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 shadow-2xs transition-all ${
                    syncing
                      ? 'bg-indigo-50 border border-indigo-100 text-indigo-600 cursor-not-allowed'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700'
                  }`}
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                  {syncing ? 'Analyzing Calendar...' : 'Connect Real Google Calendar'}
                </button>
                
                <button
                  onClick={handleTriggerSync}
                  className="w-full text-center text-slate-500 hover:text-slate-800 text-[11px] font-semibold border border-slate-150 py-1.5 rounded-lg bg-white shadow-3xs"
                >
                  Load Demo Calendar
                </button>
                {liveError && (
                  <p className="text-[10.5px] text-rose-600 bg-rose-50 border border-rose-100 rounded-lg p-2 leading-relaxed">
                    {liveError}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Sync Status / Timeline Simulation */}
        <div className="bg-white border border-slate-150 rounded-xl p-5 shadow-3xs lg:col-span-2">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <h3 className="font-semibold text-slate-900 text-sm">
              Attribution Timeline & Status Channel
            </h3>
            <span className="text-[10px] bg-slate-100 font-mono text-slate-500 py-1 px-2 rounded-sm font-semibold">
              Live Thread Log
            </span>
          </div>

          {!syncing ? (
            <div className="p-8 text-center text-slate-400 space-y-3">
              <div className="w-12 h-12 bg-slate-50 border rounded-full flex items-center justify-center mx-auto text-slate-400 shadow-3xs">
                <CalendarDays className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-700">No active sync process running</p>
                <p className="text-[11px] mt-0.5">{liveStatus}</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-indigo-600 flex items-center gap-1">
                    <CloudLightning className="w-3.5 h-3.5 animate-bounce" /> Analyzing
                  </span>
                  <span className="font-mono text-slate-500 font-semibold">
                    {Math.round(((syncStep + 1) / syncSteps.length) * 100)}% Complete
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-indigo-600 h-1.5 rounded-full transition-all duration-500"
                    style={{ width: `${((syncStep + 1) / syncSteps.length) * 100}%` }}
                  />
                </div>
              </div>

              {/* Steps rendering */}
              <div className="space-y-2 border-t border-slate-50 pt-3">
                {syncSteps.map((step, index) => {
                  const isDone = index < syncStep;
                  const isCurrent = index === syncStep;

                  return (
                    <div
                      key={index}
                      className={`flex gap-3 items-center p-2 rounded-lg text-xs leading-relaxed transition-all ${
                        isCurrent
                          ? 'bg-indigo-50/50 border border-indigo-100/50 font-medium text-slate-900'
                          : isDone
                          ? 'text-slate-500 opacity-80'
                          : 'text-slate-300 opacity-50'
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                      ) : isCurrent ? (
                        <div className="w-4 h-4 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin shrink-0" />
                      ) : (
                        <div className="w-4 h-4 rounded-full bg-slate-100 border shrink-0" />
                      )}
                      <span>{step}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Recent Imported Meetings Table */}
      <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-3xs">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 pb-4 border-b border-slate-50 mb-4">
          <div>
            <h3 className="font-semibold text-slate-900 text-sm">
              Live Calendar Import History
            </h3>
            <p className="text-slate-400 text-[11px] mt-0.5">
              Review raw calendar attributes matched into active finance projects.
            </p>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search meeting, project..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200/80 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-700 outline-hidden hover:bg-slate-50/80 focus:bg-white focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center gap-1 bg-slate-50 border rounded-lg px-2 py-1">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={organizerFilter}
                onChange={(e) => setOrganizerFilter(e.target.value)}
                className="bg-transparent border-0 text-slate-600 text-xs font-medium outline-hidden"
              >
                {organizers.map((org) => (
                  <option key={org} value={org}>
                    {org === 'All' ? 'All Organizers' : org}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider bg-slate-50/50">
                <th className="py-3 px-4">Event Details</th>
                <th className="py-3 px-4">Organizer</th>
                <th className="py-3 px-4">Recurrence</th>
                <th className="py-3 px-4 text-center">Attendees</th>
                <th className="py-3 px-4 text-center">Duration</th>
                <th className="py-3 px-4 text-right">Calculated Cost</th>
                <th className="py-3 px-4">AI Suggested Project</th>
                <th className="py-3 px-4 text-center">Confidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-xs text-slate-700">
              {filteredMeetings.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50/40 transition-colors">
                  <td className="py-3.5 px-4">
                    <span className="font-semibold text-slate-900 block">{m.title}</span>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">{m.date}</span>
                  </td>
                  <td className="py-3.5 px-4">{m.organizer}</td>
                  <td className="py-3.5 px-4">
                    <span className="font-medium text-slate-600">{m.recurrence}</span>
                  </td>
                  <td className="py-3.5 px-4 text-center font-mono">{m.attendeesCount} pax</td>
                  <td className="py-3.5 px-4 text-center font-mono">{m.duration} mins</td>
                  <td className="py-3.5 px-4 text-right font-mono font-medium text-slate-900">
                    {formatRupee(m.cost)}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-slate-100 font-medium text-slate-700 text-[11px]">
                      {m.suggestedProject}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2 justify-center">
                      <span className={`text-[10.5px] font-mono font-bold ${
                        m.confidence >= 80 ? 'text-emerald-700' : m.confidence >= 50 ? 'text-amber-700' : 'text-rose-700'
                      }`}>
                        {m.confidence}%
                      </span>
                      <div className="w-12 bg-slate-100 h-1 rounded-full overflow-hidden">
                        <div
                          className={`h-1 rounded-full ${
                            m.confidence >= 80 ? 'bg-emerald-500' : m.confidence >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                          }`}
                          style={{ width: `${m.confidence}%` }}
                        />
                      </div>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredMeetings.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No imported meetings found matching search criteria.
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

async function requestGoogleCalendarToken(clientId: string): Promise<string> {
  await loadGoogleIdentityServices();

  return new Promise((resolve, reject) => {
    const google = (window as any).google;
    if (!google?.accounts?.oauth2) {
      reject(new Error('Google Identity Services failed to load.'));
      return;
    }

    const tokenClient = google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: 'https://www.googleapis.com/auth/calendar.readonly',
      prompt: 'consent',
      callback: (response: { access_token?: string; error?: string }) => {
        if (response.error) {
          reject(new Error(`Google OAuth error: ${response.error}`));
          return;
        }
        if (!response.access_token) {
          reject(new Error('Google OAuth did not return an access token.'));
          return;
        }
        resolve(response.access_token);
      }
    });

    tokenClient.requestAccessToken();
  });
}

function loadGoogleIdentityServices(): Promise<void> {
  if ((window as any).google?.accounts?.oauth2) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const existingScript = document.querySelector<HTMLScriptElement>('script[src="https://accounts.google.com/gsi/client"]');
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(), { once: true });
      existingScript.addEventListener('error', () => reject(new Error('Unable to load Google Identity Services.')), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Unable to load Google Identity Services.'));
    document.head.appendChild(script);
  });
}
