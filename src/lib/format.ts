import type { ExperienceEntry, ProjectStatus } from '@/types/content';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026" → "2026", "2026-08" → "Aug 2026". */
export function formatPartialDate(value: string): string {
  const [year, month] = value.split('-');
  if (!month) return year ?? value;
  return `${MONTHS[Number(month) - 1] ?? month} ${year}`;
}

/** Formats an experience date range, e.g. "2026–Present" or "Aug 2026 – May 2027". */
export function formatDateRange(entry: Pick<ExperienceEntry, 'start' | 'end' | 'type'>): string {
  const start = formatPartialDate(entry.start);
  if (entry.type === 'award' && !entry.end) return start;
  const end = entry.end ? formatPartialDate(entry.end) : 'Present';
  if (end === start) return start;
  const spaced = start.includes(' ') || end.includes(' ');
  return spaced ? `${start} – ${end}` : `${start}–${end}`;
}

export const STATUS_LABELS: Record<ProjectStatus, string> = {
  completed: 'Completed',
  'in-progress': 'In progress',
  planned: 'Planned',
};
