import { createServer, IncomingMessage, ServerResponse } from 'node:http';
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  INITIAL_ALERTS,
  INITIAL_EMPLOYEES,
  INITIAL_HEATMAP_MEETINGS,
  INITIAL_PROJECTS,
  INITIAL_SALARY_BANDS
} from '../src/data/demoData';
import type {
  AttributionItem,
  CalendarAnalysisResult,
  CalendarMeeting,
  Employee,
  HeatmapMeeting,
  HighlightAlert,
  Project,
  RawCalendarEvent,
  RiskLevel,
  SalaryBand
} from '../src/types';

type JsonRecord = Record<string, unknown>;

const PORT = Number(process.env.API_PORT || 8787);
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const INR = '\u20b9';
const DATA_DIR = resolve(process.cwd(), '.costlens-data');
const ANALYSIS_HISTORY_PATH = resolve(DATA_DIR, 'analysis-history.json');

loadLocalEnv();

const projectKeywordMap: Record<string, string[]> = {
  'FinFlow App': [
    'finflow',
    'payment',
    'invoice',
    'upi',
    'ledger',
    'reconciliation',
    'gateway',
    'retry',
    'mobile',
    'api',
    'platform'
  ],
  'Acme Migration': [
    'acme',
    'migration',
    'cloud',
    'aws',
    'kubernetes',
    'infra',
    'infrastructure',
    'rollback',
    'deployment',
    'war room'
  ],
  'Internal Ops': ['ops', 'operations', 'hr', 'all hands', 'retro', 'strategy', 'admin', 'policy', 'leadership'],
  'Project Phoenix': ['phoenix', 'security', 'audit', 'r&d', 'research', 'architecture', 'core'],
  'Hiring Platform': ['hiring', 'candidate', 'interview', 'recruiting', 'ats', 'talent', 'panel', 'debrief']
};

const server = createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    return sendJson(res, 204, {});
  }

  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

    if (req.method === 'GET' && url.pathname === '/api/health') {
      return sendJson(res, 200, {
        ok: true,
        geminiConfigured: Boolean(process.env.GEMINI_API_KEY)
      });
    }

    if (req.method === 'POST' && url.pathname === '/api/calendar/events') {
      return handleCalendarEvents(req, res);
    }

    if (req.method === 'POST' && url.pathname === '/api/analyze') {
      return handleAnalyze(req, res);
    }

    if (req.method === 'GET' && url.pathname === '/api/analysis/latest') {
      const latest = readAnalysisHistory()[0];
      return latest ? sendJson(res, 200, latest) : sendJson(res, 404, { error: 'No persisted analysis found' });
    }

    if (req.method === 'GET' && url.pathname === '/api/analysis/history') {
      return sendJson(res, 200, { items: readAnalysisHistory() });
    }

    return sendJson(res, 404, { error: 'Route not found' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown server error';
    return sendJson(res, 500, { error: message });
  }
});

server.listen(PORT, () => {
  console.log(`CostLens API server running on http://localhost:${PORT}`);
  console.log(`Gemini configured: ${Boolean(process.env.GEMINI_API_KEY)}`);
});

async function handleCalendarEvents(req: IncomingMessage, res: ServerResponse) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) {
    return sendJson(res, 401, { error: 'Missing Google OAuth bearer token' });
  }

  const body = await readJson(req);
  const timeMin = String(body.timeMin || '');
  const timeMax = String(body.timeMax || '');
  if (!timeMin || !timeMax) {
    return sendJson(res, 400, { error: 'timeMin and timeMax are required' });
  }

  const params = new URLSearchParams({
    timeMin,
    timeMax,
    maxResults: '250',
    singleEvents: 'true',
    orderBy: 'startTime'
  });

  const googleResponse = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?${params}`, {
    headers: { Authorization: auth }
  });

  if (!googleResponse.ok) {
    return sendJson(res, googleResponse.status, {
      error: 'Google Calendar request failed',
      detail: await googleResponse.text()
    });
  }

  const googlePayload = await googleResponse.json() as { items?: JsonRecord[] };
  const events = (googlePayload.items || [])
    .filter((event) => event.status !== 'cancelled')
    .map(normalizeGoogleEvent)
    .filter((event) => event.start && event.end);

  return sendJson(res, 200, { events, count: events.length });
}

async function handleAnalyze(req: IncomingMessage, res: ServerResponse) {
  const body = await readJson(req);
  const events = Array.isArray(body.events) ? body.events as RawCalendarEvent[] : [];
  if (events.length === 0) {
    return sendJson(res, 400, { error: 'At least one calendar event is required for analysis' });
  }

  const dateRange = normalizeDateRange(body.dateRange as JsonRecord | undefined, events);
  const fallback = buildDeterministicAnalysis(events, dateRange);

  let result: CalendarAnalysisResult;

  if (!process.env.GEMINI_API_KEY) {
    result = {
      ...fallback,
      executiveSummary: `${fallback.executiveSummary} Gemini is not configured, so this result used the local rules engine.`
    };
  } else {
    const gemini = await analyzeWithGemini(events, fallback, dateRange);
    result = mergeAnalysis(fallback, gemini);
  }

  if (body.persist === true) {
    saveAnalysis(result);
  }

  return sendJson(res, 200, result);
}

function loadLocalEnv() {
  for (const file of ['.env.local', '.env']) {
    const envPath = resolve(process.cwd(), file);
    if (!existsSync(envPath)) continue;

    const content = readFileSync(envPath, 'utf8');
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#') || !line.includes('=')) continue;
      const [key, ...rest] = line.split('=');
      const value = rest.join('=').trim().replace(/^["']|["']$/g, '');
      if (!process.env[key.trim()]) {
        process.env[key.trim()] = value;
      }
    }
  }
}

function normalizeGoogleEvent(event: JsonRecord): RawCalendarEvent {
  const start = event.start as JsonRecord | undefined;
  const end = event.end as JsonRecord | undefined;
  const organizer = event.organizer as JsonRecord | undefined;
  const attendees = Array.isArray(event.attendees) ? event.attendees as JsonRecord[] : [];

  return {
    id: String(event.id || crypto.randomUUID()),
    summary: String(event.summary || 'Untitled calendar event'),
    description: stripHtml(String(event.description || '')),
    start: String(start?.dateTime || start?.date || ''),
    end: String(end?.dateTime || end?.date || ''),
    organizerEmail: organizer?.email ? String(organizer.email) : undefined,
    organizerName: organizer?.displayName ? String(organizer.displayName) : undefined,
    attendees: attendees.map((attendee) => ({
      email: attendee.email ? String(attendee.email) : undefined,
      displayName: attendee.displayName ? String(attendee.displayName) : undefined,
      responseStatus: attendee.responseStatus ? String(attendee.responseStatus) : undefined,
      optional: Boolean(attendee.optional)
    })),
    recurringEventId: event.recurringEventId ? String(event.recurringEventId) : undefined,
    recurrence: Array.isArray(event.recurrence) ? event.recurrence.map(String) : undefined,
    htmlLink: event.htmlLink ? String(event.htmlLink) : undefined
  };
}

function buildDeterministicAnalysis(
  events: RawCalendarEvent[],
  dateRange: { start: string; end: string; days: number }
): CalendarAnalysisResult {
  const employeeByEmail = new Map(INITIAL_EMPLOYEES.map((employee) => [employee.email.toLowerCase(), employee]));
  const salaryByRole = new Map(INITIAL_SALARY_BANDS.map((band) => [band.role, band]));
  const averageHourlyCost = Math.round(
    INITIAL_SALARY_BANDS.reduce((sum, band) => sum + band.hourlyCost * band.overheadMultiplier, 0) /
      INITIAL_SALARY_BANDS.length
  );

  const projectCosts = new Map<string, number>();
  const projectMeetingCounts = new Map<string, number>();
  const topDrivers = new Map<string, { title: string; cost: number }>();
  const heatmapGroups = new Map<string, HeatmapMeeting & { occurrences: number }>();
  const meetings: CalendarMeeting[] = [];
  const queue: AttributionItem[] = [];

  for (const event of events) {
    const duration = getDurationMinutes(event);
    if (duration <= 0) continue;

    const attribution = inferProject(event, employeeByEmail);
    const attendeeCount = getBillableAttendeeCount(event);
    const cost = calculateMeetingCost(event, duration, employeeByEmail, salaryByRole, averageHourlyCost);
    const projectName = attribution.project?.name || 'Unattributed';
    const projectId = attribution.project?.id || 'unknown';
    const status: CalendarMeeting['status'] = attribution.confidence < 55 ? 'Flagged' : attribution.confidence < 70 ? 'Pending' : 'Imported';

    const calendarMeeting: CalendarMeeting = {
      id: event.id,
      title: event.summary,
      organizer: event.organizerName || event.organizerEmail || 'Unknown organizer',
      attendeesCount: attendeeCount,
      duration,
      recurrence: getRecurrenceLabel(event),
      status,
      suggestedProject: projectName,
      confidence: attribution.confidence,
      cost,
      date: event.start.slice(0, 10)
    };
    meetings.push(calendarMeeting);

    if (attribution.project) {
      projectCosts.set(projectId, (projectCosts.get(projectId) || 0) + cost);
      projectMeetingCounts.set(projectId, (projectMeetingCounts.get(projectId) || 0) + 1);
      const driver = topDrivers.get(projectId);
      if (!driver || cost > driver.cost) {
        topDrivers.set(projectId, { title: event.summary, cost });
      }
    }

    if (attribution.confidence < 65 || projectName === 'Unattributed') {
      queue.push({
        id: `review-${event.id}`,
        title: event.summary,
        suggestedProject: projectName,
        confidence: attribution.confidence,
        reason: attribution.reason,
        organizer: calendarMeeting.organizer,
        duration,
        attendeesCount: attendeeCount,
        cost,
        date: calendarMeeting.date,
        splits: { [projectId]: 100 }
      });
    }

    const heatmapKey = `${projectName}:${event.summary.toLowerCase()}`;
    const existing = heatmapGroups.get(heatmapKey);
    const monthlyCost = scaleToMonthly(cost, dateRange.days, event);
    if (existing) {
      existing.monthlyCost += monthlyCost;
      existing.occurrences += 1;
      existing.risk = getMeetingRisk(existing.monthlyCost, existing.attendees, existing.duration);
    } else {
      heatmapGroups.set(heatmapKey, {
        id: `hm-live-${heatmapGroups.size + 1}`,
        title: event.summary,
        project: projectName,
        monthlyCost,
        duration,
        attendees: attendeeCount,
        seniorityMix: summarizeSeniority(event, employeeByEmail),
        recurrence: getRecurrenceLabel(event),
        insight: buildMeetingInsight(event, monthlyCost, attendeeCount, duration),
        risk: getMeetingRisk(monthlyCost, attendeeCount, duration),
        occurrences: 1
      });
    }
  }

  const projects = INITIAL_PROJECTS.map((project) => {
    const currentCost = Math.round(projectCosts.get(project.id) || 0);
    const forecastedCost = Math.round(currentCost * (30 / Math.max(1, dateRange.days)));
    const topDriver = topDrivers.get(project.id)?.title || project.topCostDriver;
    const risk = getProjectRisk(forecastedCost, project.monthlyBudget);
    return {
      ...project,
      currentCost,
      forecastedCost,
      risk,
      topCostDriver: topDriver,
      reasoning: buildProjectReasoning(project, currentCost, forecastedCost, projectMeetingCounts.get(project.id) || 0),
      recommendedActions: buildProjectActions(project, risk, topDriver)
    };
  });

  const heatmap = Array.from(heatmapGroups.values())
    .map(({ occurrences, ...item }) => ({
      ...item,
      insight: `${item.insight} Observed ${occurrences} time${occurrences === 1 ? '' : 's'} in selected range.`
    }))
    .sort((a, b) => b.monthlyCost - a.monthlyCost)
    .slice(0, 12);

  const alerts = buildAlerts(projects, queue, heatmap);
  const executiveSummary = buildExecutiveSummary(projects, queue, heatmap, events.length);

  return {
    projects,
    alerts,
    meetings: meetings.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 80),
    queue: queue.slice(0, 20),
    heatmap: heatmap.length ? heatmap : INITIAL_HEATMAP_MEETINGS,
    executiveSummary,
    sourceEventCount: events.length,
    generatedAt: new Date().toISOString()
  };
}

async function analyzeWithGemini(
  events: RawCalendarEvent[],
  fallback: CalendarAnalysisResult,
  dateRange: { start: string; end: string; days: number }
): Promise<Partial<CalendarAnalysisResult> | null> {
  const compactEvents = events.slice(0, 80).map((event) => ({
    id: event.id,
    title: event.summary,
    description: event.description?.slice(0, 400) || '',
    start: event.start,
    end: event.end,
    organizer: event.organizerName || event.organizerEmail,
    attendees: event.attendees.slice(0, 20),
    recurrence: getRecurrenceLabel(event)
  }));

  const prompt = `
You are CostLens AI, an enterprise HR cost intelligence engine.
Analyze real Google Calendar events and return ONLY valid JSON matching this TypeScript shape:
{
  "projects": Project[],
  "alerts": HighlightAlert[],
  "meetings": CalendarMeeting[],
  "queue": AttributionItem[],
  "heatmap": HeatmapMeeting[],
  "executiveSummary": string,
  "sourceEventCount": number,
  "generatedAt": string
}

Rules:
- Use only these known project ids and names: ${INITIAL_PROJECTS.map((p) => `${p.id}:${p.name}`).join(', ')}.
- Never invent a project. Use "Unattributed" when unclear.
- Keep numeric costs in INR as numbers, not strings.
- Use confidence 0-100.
- Flag low confidence meetings below 65 in queue.
- Explain budget risk, meeting waste, recurring meeting tax, senior-time leakage, and attribution ambiguity.
- Preserve the fallback math unless there is a clear semantic reason to adjust project attribution or reasoning.
- Return concise dashboard-ready copy. No markdown.

Date range: ${dateRange.start} to ${dateRange.end}
Salary bands: ${JSON.stringify(INITIAL_SALARY_BANDS)}
Employees: ${JSON.stringify(INITIAL_EMPLOYEES)}
Projects: ${JSON.stringify(INITIAL_PROJECTS)}
Calendar events: ${JSON.stringify(compactEvents)}
Fallback computed result: ${JSON.stringify(fallback)}
`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json'
        }
      })
    }
  );

  if (!response.ok) {
    console.warn('Gemini analysis failed:', await response.text());
    return null;
  }

  const data = await response.json() as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return null;

  try {
    return JSON.parse(stripCodeFence(text)) as Partial<CalendarAnalysisResult>;
  } catch (error) {
    console.warn('Gemini JSON parse failed:', error);
    return null;
  }
}

function mergeAnalysis(fallback: CalendarAnalysisResult, gemini: Partial<CalendarAnalysisResult> | null): CalendarAnalysisResult {
  if (!gemini) return fallback;

  return {
    projects: sanitizeProjects(gemini.projects, fallback.projects),
    alerts: sanitizeAlerts(gemini.alerts, fallback.alerts),
    meetings: sanitizeMeetings(gemini.meetings, fallback.meetings),
    queue: sanitizeQueue(gemini.queue, fallback.queue),
    heatmap: sanitizeHeatmap(gemini.heatmap, fallback.heatmap),
    executiveSummary: typeof gemini.executiveSummary === 'string' ? gemini.executiveSummary : fallback.executiveSummary,
    sourceEventCount: Number(gemini.sourceEventCount || fallback.sourceEventCount),
    generatedAt: typeof gemini.generatedAt === 'string' ? gemini.generatedAt : new Date().toISOString()
  };
}

function inferProject(event: RawCalendarEvent, employeeByEmail: Map<string, Employee>) {
  const text = `${event.summary} ${event.description || ''}`.toLowerCase();
  const scores = INITIAL_PROJECTS.map((project) => {
    const keywords = projectKeywordMap[project.name] || [];
    let score = 0;
    const reasons: string[] = [];

    for (const keyword of keywords) {
      if (text.includes(keyword.toLowerCase())) {
        score += keyword.length > 6 ? 20 : 12;
        reasons.push(`matched "${keyword}"`);
      }
    }

    for (const attendee of event.attendees) {
      const employee = attendee.email ? employeeByEmail.get(attendee.email.toLowerCase()) : undefined;
      if (employee?.activeProjects.includes(project.name)) {
        score += 10;
        reasons.push(`${employee.name} works on ${project.name}`);
      }
    }

    if (event.organizerEmail) {
      const organizer = employeeByEmail.get(event.organizerEmail.toLowerCase());
      if (organizer?.activeProjects.includes(project.name)) {
        score += 12;
        reasons.push(`organizer history points to ${project.name}`);
      }
    }

    return { project, score, reasons };
  }).sort((a, b) => b.score - a.score);

  const best = scores[0];
  if (!best || best.score <= 0) {
    return {
      project: undefined,
      confidence: 28,
      reason: 'No strong project keyword, organizer, or attendee overlap was detected.'
    };
  }

  const runnerUp = scores[1]?.score || 0;
  const confidence = clamp(50 + best.score - Math.round(runnerUp * 0.45), 45, 96);
  return {
    project: best.project,
    confidence,
    reason: best.reasons.slice(0, 3).join('; ') || `Best semantic match is ${best.project.name}.`
  };
}

function calculateMeetingCost(
  event: RawCalendarEvent,
  durationMinutes: number,
  employeeByEmail: Map<string, Employee>,
  salaryByRole: Map<string, SalaryBand>,
  fallbackHourlyCost: number
): number {
  const billable = event.attendees.filter((attendee) => attendee.responseStatus !== 'declined');
  const participants = billable.length ? billable : [{ email: event.organizerEmail }];
  const hourlySum = participants.reduce((sum, attendee) => {
    const email = attendee.email?.toLowerCase();
    const employee = email ? employeeByEmail.get(email) : undefined;
    const band = employee ? salaryByRole.get(employee.salaryBand) : undefined;
    return sum + (band ? band.hourlyCost * band.overheadMultiplier : fallbackHourlyCost);
  }, 0);

  return Math.round((durationMinutes / 60) * hourlySum);
}

function getDurationMinutes(event: RawCalendarEvent): number {
  const start = new Date(event.start).getTime();
  const end = new Date(event.end).getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return 0;
  return Math.round((end - start) / 60000);
}

function getBillableAttendeeCount(event: RawCalendarEvent): number {
  const count = event.attendees.filter((attendee) => attendee.responseStatus !== 'declined').length;
  return Math.max(1, count || (event.organizerEmail ? 1 : 0));
}

function getRecurrenceLabel(event: RawCalendarEvent): string {
  if (event.recurringEventId || event.recurrence?.length) return 'Recurring';
  return 'Ad-hoc';
}

function scaleToMonthly(cost: number, days: number, event: RawCalendarEvent): number {
  const multiplier = event.recurringEventId || event.recurrence?.length ? 30 / Math.max(1, days) : 1;
  return Math.round(cost * multiplier);
}

function summarizeSeniority(event: RawCalendarEvent, employeeByEmail: Map<string, Employee>): string {
  const roleCounts = new Map<string, number>();
  for (const attendee of event.attendees) {
    const employee = attendee.email ? employeeByEmail.get(attendee.email.toLowerCase()) : undefined;
    const role = employee?.role || 'Unknown role';
    roleCounts.set(role, (roleCounts.get(role) || 0) + 1);
  }
  if (roleCounts.size === 0) return 'Organizer only / attendee roles unknown';
  return Array.from(roleCounts.entries())
    .map(([role, count]) => `${count} ${role}${count === 1 ? '' : 's'}`)
    .join(', ');
}

function getProjectRisk(forecastedCost: number, budget: number): RiskLevel {
  if (forecastedCost >= budget * 1.15) return 'Critical';
  if (forecastedCost >= budget) return 'High';
  if (forecastedCost >= budget * 0.75) return 'Medium';
  return 'Healthy';
}

function getMeetingRisk(monthlyCost: number, attendees: number, duration: number): RiskLevel {
  if (monthlyCost >= 250000 || (attendees >= 12 && duration >= 60)) return 'Critical';
  if (monthlyCost >= 125000 || attendees >= 10) return 'High';
  if (monthlyCost >= 60000 || duration >= 60) return 'Medium';
  return 'Healthy';
}

function buildProjectReasoning(project: Project, currentCost: number, forecastedCost: number, meetingCount: number): string {
  if (currentCost === 0) {
    return `No matched calendar cost was attributed to ${project.name} in the selected range.`;
  }
  return `${meetingCount} matched meetings produced ${INR}${Math.round(currentCost / 1000)}k of current HR meeting cost. Forecasted month-end spend is ${INR}${Math.round(forecastedCost / 1000)}k against a ${INR}${Math.round(project.monthlyBudget / 1000)}k budget.`;
}

function buildProjectActions(project: Project, risk: RiskLevel, topDriver: string): string[] {
  if (risk === 'Healthy') {
    return ['Maintain current meeting cadence.', 'Keep agenda and attendee hygiene checks active.'];
  }
  return [
    `Review "${topDriver}" as the top meeting cost driver.`,
    'Shorten recurring alignment meetings and remove optional attendees.',
    `Route low-confidence ${project.name} meetings through the attribution queue before month-end reporting.`
  ];
}

function buildMeetingInsight(event: RawCalendarEvent, monthlyCost: number, attendees: number, duration: number): string {
  if (attendees >= 12) return `Large attendee load detected with projected monthly cost of ${INR}${Math.round(monthlyCost / 1000)}k.`;
  if (duration >= 60) return `Long meeting block detected with projected monthly cost of ${INR}${Math.round(monthlyCost / 1000)}k.`;
  if (event.recurringEventId || event.recurrence?.length) return `Recurring meeting tax projected at ${INR}${Math.round(monthlyCost / 1000)}k.`;
  return `Cost is controlled, but attribution should remain monitored.`;
}

function buildAlerts(projects: Project[], queue: AttributionItem[], heatmap: HeatmapMeeting[]): HighlightAlert[] {
  const alerts: HighlightAlert[] = [];

  for (const project of projects.filter((p) => p.risk === 'Critical' || p.risk === 'High').slice(0, 3)) {
    alerts.push({
      id: `live-alert-${project.id}`,
      text: `${project.name} is forecasted at ${INR}${Math.round(project.forecastedCost / 1000)}k against a ${INR}${Math.round(project.monthlyBudget / 1000)}k budget.`,
      type: project.risk === 'Critical' ? 'critical' : 'warning',
      impactValue: `${project.risk} Risk`,
      timeAgo: 'Live'
    });
  }

  const queueCost = queue.reduce((sum, item) => sum + item.cost, 0);
  if (queue.length > 0) {
    alerts.push({
      id: 'live-alert-queue',
      text: `${queue.length} meetings need human attribution review, representing ${INR}${Math.round(queueCost / 1000)}k of ambiguous HR cost.`,
      type: 'warning',
      impactValue: `${INR}${Math.round(queueCost / 1000)}k Review`,
      timeAgo: 'Live'
    });
  }

  const topMeeting = heatmap[0];
  if (topMeeting) {
    alerts.push({
      id: 'live-alert-heatmap',
      text: `${topMeeting.title} is the highest recurring cost driver at ${INR}${Math.round(topMeeting.monthlyCost / 1000)}k/month.`,
      type: topMeeting.risk === 'Critical' ? 'critical' : 'info',
      impactValue: topMeeting.project,
      timeAgo: 'Live'
    });
  }

  return alerts.length ? alerts : INITIAL_ALERTS;
}

function buildExecutiveSummary(projects: Project[], queue: AttributionItem[], heatmap: HeatmapMeeting[], eventCount: number): string {
  const totalForecast = projects.reduce((sum, project) => sum + project.forecastedCost, 0);
  const criticalCount = projects.filter((project) => project.risk === 'Critical' || project.risk === 'High').length;
  const topDriver = heatmap[0]?.title || 'No dominant cost driver';
  return `Analyzed ${eventCount} real calendar events. Forecasted HR meeting spend is ${INR}${Math.round(totalForecast / 1000)}k, with ${criticalCount} projects at elevated budget risk. ${queue.length} meetings need attribution review. Top cost driver: ${topDriver}.`;
}

function normalizeDateRange(body: JsonRecord | undefined, events: RawCalendarEvent[]) {
  const start = String(body?.start || events[0]?.start || new Date().toISOString()).slice(0, 10);
  const end = String(body?.end || events[events.length - 1]?.end || new Date().toISOString()).slice(0, 10);
  const startMs = new Date(start).getTime();
  const endMs = new Date(end).getTime();
  const days = Number.isFinite(startMs) && Number.isFinite(endMs)
    ? Math.max(1, Math.round((endMs - startMs) / 86400000) + 1)
    : 30;
  return { start, end, days };
}

function sanitizeProjects(value: unknown, fallback: Project[]): Project[] {
  if (!Array.isArray(value) || value.length === 0) return fallback;
  return value.map((project, index) => ({ ...fallback[index % fallback.length], ...(project as Partial<Project>) }));
}

function sanitizeAlerts(value: unknown, fallback: HighlightAlert[]): HighlightAlert[] {
  if (!Array.isArray(value) || value.length === 0) return fallback;
  return value as HighlightAlert[];
}

function sanitizeMeetings(value: unknown, fallback: CalendarMeeting[]): CalendarMeeting[] {
  if (!Array.isArray(value) || value.length === 0) return fallback;
  return value as CalendarMeeting[];
}

function sanitizeQueue(value: unknown, fallback: AttributionItem[]): AttributionItem[] {
  if (!Array.isArray(value)) return fallback;
  return value as AttributionItem[];
}

function sanitizeHeatmap(value: unknown, fallback: HeatmapMeeting[]): HeatmapMeeting[] {
  if (!Array.isArray(value) || value.length === 0) return fallback;
  return value as HeatmapMeeting[];
}

function stripHtml(value: string): string {
  return value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function stripCodeFence(value: string): string {
  return value.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

async function readJson(req: IncomingMessage): Promise<JsonRecord> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  if (chunks.length === 0) return {};
  return JSON.parse(Buffer.concat(chunks).toString('utf8')) as JsonRecord;
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.writeHead(status, {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Content-Type': 'application/json'
  });
  if (status === 204) {
    return res.end();
  }
  return res.end(JSON.stringify(payload));
}

function readAnalysisHistory(): CalendarAnalysisResult[] {
  try {
    if (!existsSync(ANALYSIS_HISTORY_PATH)) return [];
    const payload = JSON.parse(readFileSync(ANALYSIS_HISTORY_PATH, 'utf8')) as { items?: CalendarAnalysisResult[] };
    return Array.isArray(payload.items) ? payload.items : [];
  } catch (error) {
    console.warn('Unable to read analysis history:', error);
    return [];
  }
}

function saveAnalysis(analysis: CalendarAnalysisResult) {
  mkdirSync(DATA_DIR, { recursive: true });
  const history = readAnalysisHistory();
  const nextHistory = [analysis, ...history].slice(0, 20);
  writeFileSync(ANALYSIS_HISTORY_PATH, JSON.stringify({ items: nextHistory }, null, 2));
}
