const JAKARTA_TZ = 'Asia/Jakarta';

/**
 * Return current YYYY-MM-DD string in Asia/Jakarta timezone.
 */
export function getJakartaDateStr(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: JAKARTA_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/**
 * Return current ISO-like timestamp string in Asia/Jakarta.
 */
export function getJakartaTimestamp(date = new Date()) {
  const parts = new Intl.DateTimeFormat('sv-SE', {
    timeZone: JAKARTA_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);
  return parts.replace(' ', 'T') + '+07:00';
}

/**
 * Parse YYYY-MM-DD strictly as UTC midnight to prevent local DST/offset drift.
 */
export function parseDateStrUtc(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const ms = Date.UTC(year, month, day);
  const d = new Date(ms);
  if (
    d.getUTCFullYear() !== year ||
    d.getUTCMonth() !== month ||
    d.getUTCDate() !== day
  ) {
    return null;
  }
  return d;
}

/**
 * Add signed integer days to a YYYY-MM-DD string.
 */
export function addDaysToDateStr(dateStr, days) {
  const d = parseDateStrUtc(dateStr);
  if (!d) return '';
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/**
 * Signed day difference (toStr - fromStr). Positive means future; negative means past.
 */
export function diffDays(fromStr, toStr) {
  const from = parseDateStrUtc(fromStr);
  const to = parseDateStrUtc(toStr);
  if (!from || !to) return null;
  return Math.round((to.getTime() - from.getTime()) / 86400000);
}

/**
 * Format YYYY-MM-DD into Indonesian short readable date, e.g. "29 Nov 2026".
 */
export function formatDateIndo(dateStr) {
  const d = parseDateStrUtc(dateStr);
  if (!d) return '—';
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'UTC',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

/**
 * Extract display parts for the top-left calendar card matching the reference dashboard.
 */
export function getCalendarHeaderParts(dateStr) {
  const d = parseDateStrUtc(dateStr) || parseDateStrUtc(getJakartaDateStr());
  return {
    monthName: new Intl.DateTimeFormat('id-ID', { timeZone: 'UTC', month: 'long' }).format(d),
    weekdayName: new Intl.DateTimeFormat('id-ID', { timeZone: 'UTC', weekday: 'long' }).format(d),
    dayNumber: String(d.getUTCDate()),
    year: String(d.getUTCFullYear()),
  };
}

/**
 * Compute semantic deadline state per README (3) & (4) rules:
 * - Deadline < today & not Selesai => overdue (Red)
 * - Deadline == today + 1 & not Selesai => due-soon / H-1 (Yellow)
 * - Deadline == today & not Selesai => due-today (NOT overdue yet)
 * - Selesai with completedDate <= deadline => completed-ontime
 * - Selesai with completedDate > deadline => completed-late
 */
export function getDeadlineState(task, referenceTodayStr) {
  const tomorrowStr = addDaysToDateStr(referenceTodayStr, 1);
  const deadline = task.deadline || '';
  const completed = task.completedDate || '';

  if (task.status === 'Selesai') {
    if (!deadline || !completed) return 'completed-nodate';
    return completed <= deadline ? 'completed-ontime' : 'completed-late';
  }

  if (!deadline) return 'no-deadline';
  if (deadline < referenceTodayStr) return 'overdue';
  if (deadline === tomorrowStr) return 'due-soon';
  if (deadline === referenceTodayStr) return 'due-today';
  return 'on-track';
}
