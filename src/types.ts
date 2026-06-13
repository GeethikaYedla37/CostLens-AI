export type RiskLevel = 'Healthy' | 'Medium' | 'High' | 'Critical';

export interface Project {
  id: string;
  name: string;
  owner: string;
  monthlyBudget: number;
  currentCost: number;
  forecastedCost: number;
  risk: RiskLevel;
  topCostDriver: string;
  involvedTeams: string[];
  reasoning: string;
  recommendedActions: string[];
  color: string;
}

export interface HighlightAlert {
  id: string;
  text: string;
  type: 'info' | 'warning' | 'critical';
  impactValue: string;
  timeAgo: string;
}

export interface CalendarMeeting {
  id: string;
  title: string;
  organizer: string;
  attendeesCount: number;
  duration: number; // in minutes
  recurrence: string;
  status: 'Imported' | 'Pending' | 'Flagged';
  suggestedProject: string;
  confidence: number; // 0 to 100
  cost: number; // calculated cost
  date: string;
}

export interface HeatmapMeeting {
  id: string;
  title: string;
  project: string;
  monthlyCost: number;
  duration: number; // minutes
  attendees: number;
  seniorityMix: string; // e.g. "Director, 2 PMs, 3 Devs"
  recurrence: string;
  insight: string;
  risk: RiskLevel;
}

export interface AttributionItem {
  id: string;
  title: string;
  suggestedProject: string;
  confidence: number; // 0 to 100
  reason: string;
  organizer: string;
  duration: number;
  attendeesCount: number;
  cost: number;
  date: string;
  splits: { [projectId: string]: number }; // e.g. { 'proj-1': 60, 'proj-2': 40 }
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  team: string;
  role: string;
  salaryBand: string; // references Role title
  activeProjects: string[];
}

export interface SalaryBand {
  role: string;
  hourlyCost: number;
  overheadMultiplier: number; // e.g. 1.25 for benefits/office
}

export interface SimulationInputs {
  reduceRecurringPct: number; // 0 to 100
  shortenSixtyToThirty: boolean;
  removeOptionalAttendees: boolean;
  reduceSeniorAttendance: boolean;
  moveLowPriorityAsync: boolean;
}

export interface SimulationResult {
  estimatedSavings: number;
  hoursSaved: number;
  projectsImpacted: string[];
  beforeRiskLevel: string;
  afterRiskLevel: string;
  actionPlan: string[];
}

export interface ProjectTaxonomy {
  id: string;
  name: string;
  keywords: string[];
  budget: number;
}

export interface RawCalendarEvent {
  id: string;
  summary: string;
  description?: string;
  start: string;
  end: string;
  organizerEmail?: string;
  organizerName?: string;
  attendees: {
    email?: string;
    displayName?: string;
    responseStatus?: string;
    optional?: boolean;
  }[];
  recurringEventId?: string;
  recurrence?: string[];
  htmlLink?: string;
}

export interface CalendarAnalysisResult {
  projects: Project[];
  alerts: HighlightAlert[];
  meetings: CalendarMeeting[];
  queue: AttributionItem[];
  heatmap: HeatmapMeeting[];
  executiveSummary: string;
  sourceEventCount: number;
  generatedAt: string;
}

export interface ApiHealth {
  ok: boolean;
  geminiConfigured: boolean;
}
