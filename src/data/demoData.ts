import { Project, HighlightAlert, CalendarMeeting, HeatmapMeeting, AttributionItem, Employee, SalaryBand, SimulationInputs, SimulationResult } from '../types';

// Seeded demo scenario for the hackathon walkthrough.
export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'proj-1',
    name: 'FinFlow App',
    owner: 'Aravind Sharma',
    monthlyBudget: 1200000, // ₹12.0L
    currentCost: 1024000,  // ₹10.2L
    forecastedCost: 1340000,
    risk: 'High',
    topCostDriver: 'Weekly Platform Alignment',
    involvedTeams: ['Engineering', 'Product Management', 'Design'],
    reasoning: 'High executive and director-level involvement in standard status updates. Weekly alignment consists of 14 people, draining ₹1.2L per week.',
    recommendedActions: [
      'Shorten status sync from 60 to 25 minutes.',
      'Require written updates beforehand and make attendance optional for non-presenters.',
      'Transition QA updates completely to async reports.'
    ],
    color: '#F59E0B' // Amber
  },
  {
    id: 'proj-2',
    name: 'Acme Migration',
    owner: 'Priya Patel',
    monthlyBudget: 800000,  // ₹8.0L
    currentCost: 776000,  // ₹7.7L
    forecastedCost: 1050000,
    risk: 'Critical',
    topCostDriver: 'Emergency Rollout Syncs',
    involvedTeams: ['DevOps', 'Infrastructure', 'Security'],
    reasoning: '97% of the monthly HR budget has been consumed by June 13. Critical risk due to massive over-scheduling of senior architecture reviews and daily war rooms.',
    recommendedActions: [
      'Migrate to structured async updates in Slack with structured templates.',
      'Limit Senior Architect attendance to milestone reviews only.',
      'Cancel post-mortem pre-meetings; consolidate into a single 45-minute sprint retro.'
    ],
    color: '#EF4444' // Red
  },
  {
    id: 'proj-3',
    name: 'Internal Ops',
    owner: 'Devendra Singh',
    monthlyBudget: 300000,  // ₹3.0L
    currentCost: 420000,  // ₹4.2L
    forecastedCost: 550000,
    risk: 'Critical',
    topCostDriver: 'Bi-weekly All Hands & Retro',
    involvedTeams: ['HR', 'Operations', 'Leadership'],
    reasoning: 'Non-revenue-generating ops meetings have ballooned by 240% compared to last month. Director-level time on general administration has exceeded 40 hours this month.',
    recommendedActions: [
      'Cancel the Friday virtual 1-hour social and replace with dynamic 15-min team banter.',
      'Consolidate Operations updates with general HR email digests.',
      'Limit high-salary employees from attending non-essential status alignment boards.'
    ],
    color: '#EF4444' // Red
  },
  {
    id: 'proj-4',
    name: 'Project Phoenix',
    owner: 'Meera Nair',
    monthlyBudget: 1500000, // ₹15.0L
    currentCost: 450000,   // ₹4.5L
    forecastedCost: 580000,
    risk: 'Healthy',
    topCostDriver: 'Kickoff & Architecture Review',
    involvedTeams: ['Security', 'Core R&D', 'Engineering'],
    reasoning: 'Engineering hours spent are aligned perfectly with the product timeline and initial budget estimates. Meeting hygiene is high—85% of invites have agendas.',
    recommendedActions: [
      'No critical risk detected. Maintain current rhythm.',
      'Keep enforcing the 45-minute meeting cap.'
    ],
    color: '#10B981' // Green
  },
  {
    id: 'proj-5',
    name: 'Hiring Platform',
    owner: 'Nikhil Rao',
    monthlyBudget: 500000,  // ₹5.0L
    currentCost: 210000,  // ₹2.1L
    forecastedCost: 320000,
    risk: 'Medium',
    topCostDriver: 'Interviewer Panel Syncs',
    involvedTeams: ['Talent Acquisition', 'Engineering'],
    reasoning: 'Candidate debriefs and interviewer alignment sessions take up 15% of engineering leader hours. While hiring is high priority, these coordination meetings are highly expensive.',
    recommendedActions: [
      'Replace live panel discussions with asynchronous scorecards on our Greenhouse/Lever ATS.',
      'Train coordinators to consolidate multiple candidate debriefs into a single batch agenda.'
    ],
    color: '#3B82F6' // Blue
  }
];

export const INITIAL_ALERTS: HighlightAlert[] = [
  {
    id: 'alt-1',
    text: 'Acme Migration has consumed 97% of monthly HR budget by June 13.',
    type: 'critical',
    impactValue: '₹7.76L Spent',
    timeAgo: '2 hours ago'
  },
  {
    id: 'alt-2',
    text: '12 meetings this week were unattributed, representing ₹1.1L in hidden cost.',
    type: 'warning',
    impactValue: '₹1.10L At Risk',
    timeAgo: '4 hours ago'
  },
  {
    id: 'alt-3',
    text: 'Director-level time on Internal Ops increased 240% compared to last month.',
    type: 'critical',
    impactValue: '28 Hrs Added',
    timeAgo: '1 day ago'
  },
  {
    id: 'alt-4',
    text: 'Project Phoenix is low priority but consumed 18% of senior engineering time this week.',
    type: 'warning',
    impactValue: '₹1.85L Burned',
    timeAgo: '1 day ago'
  }
];

export const INITIAL_IMPORT_MEETINGS: CalendarMeeting[] = [
  {
    id: 'meet-1',
    title: 'Platform Architecture Sync',
    organizer: 'Aravind Sharma',
    attendeesCount: 9,
    duration: 60,
    recurrence: 'Weekly',
    status: 'Imported',
    suggestedProject: 'FinFlow App',
    confidence: 94,
    cost: 16500, // ₹16,500 per occurrence
    date: '2026-06-12'
  },
  {
    id: 'meet-2',
    title: 'Acme Migration Rollback War Room',
    organizer: 'Priya Patel',
    attendeesCount: 14,
    duration: 90,
    recurrence: 'Ad-hoc (Daily this week)',
    status: 'Imported',
    suggestedProject: 'Acme Migration',
    confidence: 98,
    cost: 48000,
    date: '2026-06-12'
  },
  {
    id: 'meet-3',
    title: 'Bi-Weekly Team Retro & Fun',
    organizer: 'Devendra Singh',
    attendeesCount: 18,
    duration: 60,
    recurrence: 'Bi-weekly',
    status: 'Flagged',
    suggestedProject: 'Internal Ops',
    confidence: 42,
    cost: 31000,
    date: '2026-06-11'
  },
  {
    id: 'meet-4',
    title: 'Core R&D Review',
    organizer: 'Meera Nair',
    attendeesCount: 6,
    duration: 45,
    recurrence: 'Weekly',
    status: 'Imported',
    suggestedProject: 'Project Phoenix',
    confidence: 91,
    cost: 14500,
    date: '2026-06-11'
  },
  {
    id: 'meet-5',
    title: 'Cross-platform Dependencies Review',
    organizer: 'Aravind Sharma',
    attendeesCount: 11,
    duration: 60,
    recurrence: 'Weekly',
    status: 'Pending',
    suggestedProject: 'FinFlow App',
    confidence: 52,
    cost: 29000,
    date: '2026-06-10'
  },
  {
    id: 'meet-6',
    title: 'Hiring Committee Panel Review',
    organizer: 'Nikhil Rao',
    attendeesCount: 5,
    duration: 30,
    recurrence: 'Weekly',
    status: 'Imported',
    suggestedProject: 'Hiring Platform',
    confidence: 87,
    cost: 7500,
    date: '2026-06-09'
  },
  {
    id: 'meet-7',
    title: 'Unattributed General Catchup',
    organizer: 'Kabir Mehta',
    attendeesCount: 4,
    duration: 60,
    recurrence: 'Weekly',
    status: 'Flagged',
    suggestedProject: 'Unattributed',
    confidence: 18,
    cost: 12000,
    date: '2026-06-08'
  }
];

export const INITIAL_HEATMAP_MEETINGS: HeatmapMeeting[] = [
  {
    id: 'hm-1',
    title: 'Acme Migration War Room',
    project: 'Acme Migration',
    monthlyCost: 384000, // ₹3.84L
    duration: 90,
    attendees: 14,
    seniorityMix: '1 Director, 2 Principals, 6 Sr Engineers, 5 DevOps',
    recurrence: 'Daily (5x/week)',
    insight: 'Too senior-heavy. Executive involvement is 65% over target.',
    risk: 'Critical'
  },
  {
    id: 'hm-2',
    title: 'Weekly Platform Alignment',
    project: 'FinFlow App',
    monthlyCost: 247000, // ₹2.47L
    duration: 60,
    attendees: 18,
    seniorityMix: '2 Directors, 1 VP, 3 PMs, 12 Developers',
    recurrence: 'Weekly',
    insight: 'Too many attendees. 40% of standard developers remaining silent.',
    risk: 'High'
  },
  {
    id: 'hm-3',
    title: 'Operations & Strategy Retro',
    project: 'Internal Ops',
    monthlyCost: 124000, // ₹1.24L
    duration: 60,
    attendees: 12,
    seniorityMix: '1 VP, 2 Directors, 4 HR Leads, 5 Lead Ops',
    recurrence: 'Bi-weekly',
    insight: 'Recurring meeting tax is increasing. Poor agenda alignment.',
    risk: 'Critical'
  },
  {
    id: 'hm-4',
    title: 'Candidate Interview Debriefs',
    project: 'Hiring Platform',
    monthlyCost: 84000, // ₹84k
    duration: 30,
    attendees: 6,
    seniorityMix: '2 Sr Engineering Leads, 1 Product Director, 3 Devs',
    recurrence: 'Weekly (3x/week)',
    insight: 'Low priority, high cost. Debriefs can easily be completed async in ATS.',
    risk: 'Medium'
  },
  {
    id: 'hm-5',
    title: 'Phoenix Security Auditing',
    project: 'Project Phoenix',
    monthlyCost: 58000, // ₹58k
    duration: 60,
    attendees: 5,
    seniorityMix: '1 Security Director, 2 SecOps, 2 Architects',
    recurrence: 'Bi-weekly',
    insight: 'Well optimized. Essential risk mitigation process.',
    risk: 'Healthy'
  },
  {
    id: 'hm-6',
    title: 'FinFlow UI Polish Board',
    project: 'FinFlow App',
    monthlyCost: 45000, // ₹45k
    duration: 45,
    attendees: 8,
    seniorityMix: '1 Principal Designer, 2 PMs, 5 Frontend Devs',
    recurrence: 'Weekly',
    insight: 'Slightly over-staffed PM layer. Consolidate to 1 PM.',
    risk: 'Medium'
  }
];

export const INITIAL_ATTRIBUTION_QUEUE: AttributionItem[] = [
  {
    id: 'at-1',
    title: 'Platform roadmap: FinFlow + Acme dependencies',
    suggestedProject: 'FinFlow App',
    confidence: 52,
    reason: 'Title contains "roadmap" and "dependencies". Calendar descriptions mention user auth modules shared between Acme Infrastructure and FinFlow App core APIs.',
    organizer: 'Aravind Sharma',
    duration: 60,
    attendeesCount: 11,
    cost: 29000,
    date: '2026-06-10',
    splits: { 'proj-1': 60, 'proj-2': 40 }
  },
  {
    id: 'at-2',
    title: 'Unattributed Strategy Alignment',
    suggestedProject: 'Internal Ops',
    confidence: 31,
    reason: 'Zero contextual keywords in agenda. Organizers calendar has overlapping events. Invitees span Engineering, Sales, and Corporate HR groups.',
    organizer: 'Kabir Mehta',
    duration: 60,
    attendeesCount: 8,
    cost: 18500,
    date: '2026-06-11',
    splits: { 'proj-3': 100 }
  },
  {
    id: 'at-3',
    title: 'Phoenix vs Hiring Pipeline Integration',
    suggestedProject: 'Project Phoenix',
    confidence: 45,
    reason: 'Brief mentions security vetting of modern ATS API connectors for R&D contractors.',
    organizer: 'Meera Nair',
    duration: 60,
    attendeesCount: 7,
    cost: 16200,
    date: '2026-06-12',
    splits: { 'proj-4': 50, 'proj-5': 50 }
  },
  {
    id: 'at-4',
    title: 'Urgent Sync: Mobile Client Performance',
    suggestedProject: 'FinFlow App',
    confidence: 58,
    reason: 'Involves core iOS engineers but mentions both payment services (FinFlow) & server deployments (Acme Migration).',
    organizer: 'Rohan Deshmukh',
    duration: 45,
    attendeesCount: 5,
    cost: 11400,
    date: '2026-06-12',
    splits: { 'proj-1': 80, 'proj-2': 20 }
  }
];

export const INITIAL_EMPLOYEES: Employee[] = [
  { id: 'emp-1', name: 'Kabir Mehta', email: 'kabir@costlens.ai', team: 'Executive', role: 'Director', salaryBand: 'Director', activeProjects: ['FinFlow App', 'Internal Ops'] },
  { id: 'emp-2', name: 'Aravind Sharma', email: 'aravind@costlens.ai', team: 'Product', role: 'Product Manager', salaryBand: 'Product Manager', activeProjects: ['FinFlow App', 'Project Phoenix'] },
  { id: 'emp-3', name: 'Priya Patel', email: 'priya@costlens.ai', team: 'DevOps', role: 'Senior Developer', salaryBand: 'Senior Developer', activeProjects: ['Acme Migration'] },
  { id: 'emp-4', name: 'Meera Nair', email: 'meera@costlens.ai', team: 'Core R&D', role: 'Director', salaryBand: 'Director', activeProjects: ['Project Phoenix'] },
  { id: 'emp-5', name: 'Nikhil Rao', email: 'nikhil@costlens.ai', team: 'Engineering', role: 'Senior Developer', salaryBand: 'Senior Developer', activeProjects: ['Hiring Platform', 'Project Phoenix'] },
  { id: 'emp-6', name: 'Rohan Deshmukh', email: 'rohan.d@costlens.ai', team: 'Mobile', role: 'Developer', salaryBand: 'Developer', activeProjects: ['FinFlow App'] },
  { id: 'emp-7', name: 'Shivani Iyer', email: 'shivani@costlens.ai', team: 'Frontend', role: 'Developer', salaryBand: 'Developer', activeProjects: ['FinFlow App', 'Hiring Platform'] },
  { id: 'emp-8', name: 'Arjun Das', email: 'arjun@costlens.ai', team: 'Quality Assurance', role: 'Intern', salaryBand: 'Intern', activeProjects: ['FinFlow App'] }
];

export const INITIAL_SALARY_BANDS: SalaryBand[] = [
  { role: 'Intern', hourlyCost: 300, overheadMultiplier: 1.15 },
  { role: 'Developer', hourlyCost: 1200, overheadMultiplier: 1.20 },
  { role: 'Senior Developer', hourlyCost: 2000, overheadMultiplier: 1.25 },
  { role: 'Product Manager', hourlyCost: 2500, overheadMultiplier: 1.25 },
  { role: 'Director', hourlyCost: 5000, overheadMultiplier: 1.30 }
];

// Helper to format values as Indian Rupee (Lakhs or direct number format)
export function formatRupee(value: number, abbreviate: boolean = false): string {
  if (abbreviate) {
    if (value >= 100000) {
      const lakhs = value / 100000;
      return `₹${lakhs.toFixed(2)}L`;
    }
    if (value >= 1000) {
      return `₹${(value / 1000).toFixed(1)}k`;
    }
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(value);
}

// ----------------------------------------------------
// Backend handoff functions. These keep demo data isolated behind API-shaped helpers.
// ----------------------------------------------------

export function getProjectCosts(projects: Project[] = INITIAL_PROJECTS): Project[] {
  // Returns sorted or formatted project costs
  return [...projects];
}

export function getMeetingAttributions(meetings: CalendarMeeting[] = INITIAL_IMPORT_MEETINGS): CalendarMeeting[] {
  return [...meetings];
}

export function getAnomalyAlerts(alerts: HighlightAlert[] = INITIAL_ALERTS): HighlightAlert[] {
  return [...alerts];
}

export function runWhatIfSimulation(inputs: SimulationInputs, projectsSnapshot: Project[]): SimulationResult {
  // Logic to simulate dynamic financial forecasts based on user manipulation
  let baseSavings = 0;
  let hoursSavedTotal = 0;
  const projectImpactsSet = new Set<string>();

  // Rule 1: Reduce recurring meetings
  if (inputs.reduceRecurringPct > 0) {
    // 25% reduce averages to ₹1.8L monthly savings, say ~ ₹7,200 savings per percent
    baseSavings += inputs.reduceRecurringPct * 8500;
    hoursSavedTotal += inputs.reduceRecurringPct * 1.8;
  }

  // Rule 2: Shorten from 60 to 30 min
  if (inputs.shortenSixtyToThirty) {
    baseSavings += 140000; // saving of ₹1.4L
    hoursSavedTotal += 32;
    projectImpactsSet.add('FinFlow App');
    projectImpactsSet.add('Internal Ops');
  }

  // Rule 3: Remove optional attendees
  if (inputs.removeOptionalAttendees) {
    baseSavings += 75000; // ₹75k
    hoursSavedTotal += 18;
    projectImpactsSet.add('Hiring Platform');
  }

  // Rule 4: Reduce senior leadership
  if (inputs.reduceSeniorAttendance) {
    baseSavings += 210000; // ₹2.1L saved by removing Director hours
    hoursSavedTotal += 24;
    projectImpactsSet.add('Acme Migration');
    projectImpactsSet.add('Internal Ops');
    projectImpactsSet.add('FinFlow App');
  }

  // Rule 5: Move low-priority async
  if (inputs.moveLowPriorityAsync) {
    baseSavings += 95000; // ₹95k
    hoursSavedTotal += 22;
    projectImpactsSet.add('Hiring Platform');
    projectImpactsSet.add('Project Phoenix');
  }

  const projectsImpacted = projectImpactsSet.size > 0 ? Array.from(projectImpactsSet) : ['FinFlow App', 'Acme Migration'];

  let beforeRiskLevel = 'Critical';
  let afterRiskLevel = 'High';

  if (baseSavings > 350000) {
    afterRiskLevel = 'Medium';
  }
  if (baseSavings > 550000) {
    afterRiskLevel = 'Healthy';
  }

  // Create customized recommendations based on toggle combination
  const actionPlan: string[] = [];
  if (inputs.reduceRecurringPct > 0) {
    actionPlan.push(`Implement meeting audits to slash top-recurring sync frequencies by ${inputs.reduceRecurringPct}%.`);
  }
  if (inputs.shortenSixtyToThirty) {
    actionPlan.push('Establish a strict 30-minute limit on developer alignment meetings.');
  }
  if (inputs.reduceSeniorAttendance) {
    actionPlan.push('Remove leadership (VPs/Directors) from routine daily status review pipelines.');
  }
  if (inputs.moveLowPriorityAsync) {
    actionPlan.push('Migrate hiring feedback loops and scorecard briefings to Slack async threads.');
  }
  if (actionPlan.length === 0) {
    actionPlan.push('Adjust filters on the left panel to trigger simulation model algorithms.');
  }

  return {
    estimatedSavings: Math.round(baseSavings),
    hoursSaved: Math.round(hoursSavedTotal),
    projectsImpacted,
    beforeRiskLevel,
    afterRiskLevel,
    actionPlan
  };
}

export function updateAttribution(
  queue: AttributionItem[],
  id: string,
  acceptedProject: string,
  splits?: { [projectId: string]: number }
): AttributionItem[] {
  return queue.map(item => {
    if (item.id === id) {
      return {
        ...item,
        suggestedProject: acceptedProject,
        confidence: 100,
        splits: splits || { [acceptedProject]: 100 }
      };
    }
    return item;
  });
}
