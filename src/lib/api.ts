import type { ApiHealth, CalendarAnalysisResult, RawCalendarEvent } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8787';

export async function getApiHealth(): Promise<ApiHealth> {
  const response = await fetch(`${API_BASE}/api/health`);
  return parseApiResponse<ApiHealth>(response);
}

export async function fetchCalendarEvents(
  accessToken: string,
  timeMin: string,
  timeMax: string
): Promise<RawCalendarEvent[]> {
  const response = await fetch(`${API_BASE}/api/calendar/events`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ timeMin, timeMax })
  });
  const payload = await parseApiResponse<{ events: RawCalendarEvent[]; count: number }>(response);
  return payload.events;
}

export async function analyzeCalendarEvents(
  events: RawCalendarEvent[],
  dateRange: { start: string; end: string }
): Promise<CalendarAnalysisResult> {
  const response = await fetch(`${API_BASE}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ events, dateRange, persist: true })
  });
  return parseApiResponse<CalendarAnalysisResult>(response);
}

export async function getLatestAnalysis(): Promise<CalendarAnalysisResult | null> {
  const response = await fetch(`${API_BASE}/api/analysis/latest`);
  if (response.status === 404) return null;
  return parseApiResponse<CalendarAnalysisResult>(response);
}

async function parseApiResponse<T>(response: Response): Promise<T> {
  const text = await response.text();
  const payload = text ? JSON.parse(text) : {};
  if (!response.ok) {
    const message = payload.error || payload.detail || `Request failed with ${response.status}`;
    throw new Error(typeof message === 'string' ? message : JSON.stringify(message));
  }
  return payload as T;
}
