import { getDeadlineState, parseDateStrUtc } from './dateUtils.js';

export const TASK_STATUSES = [
  'Belum Mulai',
  'Dalam Proses',
  'Menunggu Pihak Lain',
  'Selesai',
];

export const TASK_SOURCES = [
  'Disposisi Manajer',
  'Rapat',
  'Temuan audit',
  'Pekerjaan rutin',
  'Tindak lanjut antarbagian',
  'Lainnya',
];

export const TASK_PRIORITIES = ['Urgent', 'High', 'Med', 'Low'];

const PENGAMANAN_PICS = new Set(['Jengger', 'Danton']);
const KRANI_I_PICS = new Set(['Zul']);
const NON_STAFF_PICS = new Set(['APK']);

/**
 * Resolve organizational role label & group for a person name.
 */
export function getPersonRoleMeta(name) {
  const clean = String(name || '').trim();
  if (NON_STAFF_PICS.has(clean)) {
    return { name: clean, group: 'apk', roleTitle: 'APK', displayLabel: 'APK / Asisten' };
  }
  if (PENGAMANAN_PICS.has(clean)) {
    return { name: clean, group: 'pengamanan', roleTitle: 'Pengamanan', displayLabel: `Pengamanan · ${clean}` };
  }
  if (KRANI_I_PICS.has(clean)) {
    return { name: clean, group: 'krani', roleTitle: 'Krani I', displayLabel: `Krani I · ${clean}` };
  }
  return { name: clean, group: 'krani', roleTitle: 'Krani', displayLabel: `Krani · ${clean}` };
}

export function isStaffAccountPic(name) {
  return Boolean(name) && !NON_STAFF_PICS.has(String(name).trim());
}

/**
 * Generate next unique SDM-NNN ID safely using max existing numeric suffix + 1.
 */
export function generateNextTaskId(tasks) {
  let maxNum = 0;
  for (const task of tasks) {
    const match = /^SDM-(\d+)$/i.exec(String(task.id || '').trim());
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return `SDM-${String(maxNum + 1).padStart(3, '0')}`;
}

/**
 * Compute all KPI cards and chart aggregations using the final cohort KPI definition:
 * - Denominator for on-time KPI: all valid tasks with deadline < referenceTodayStr (regardless of status)
 * - Numerator: tasks in that cohort with status === 'Selesai' and valid completedDate <= deadline
 * - If denominator is 0, onTimeRatePercent is null (rendered as N/A).
 */
export function computeDashboardMetrics(tasks, referenceTodayStr) {
  const statusCounts = {
    'Belum Mulai': 0,
    'Dalam Proses': 0,
    'Menunggu Pihak Lain': 0,
    Selesai: 0,
  };

  const priorityCounts = {
    Urgent: 0,
    High: 0,
    Med: 0,
    Low: 0,
  };

  const exclusiveStatusCounts = {
    Selesai: 0,
    Terlambat: 0,
    'Dalam Proses': 0,
    'Menunggu Pihak Lain': 0,
    'Belum Mulai': 0,
  };

  const assigneeMap = new Map();
  const weeklyMap = new Map();

  let totalTasks = 0;
  let dueTodayCount = 0;
  let h1Count = 0;
  let overdueCount = 0;
  let completedOnTimeCount = 0;
  let completedLateCount = 0;
  let completedNoDateCount = 0;
  let cohortDueCount = 0;
  let cohortOnTimeCount = 0;

  for (const task of tasks) {
    if (!task.id || !task.name) continue;
    totalTasks += 1;

    const status = TASK_STATUSES.includes(task.status) ? task.status : 'Belum Mulai';
    statusCounts[status] += 1;

    const priority = TASK_PRIORITIES.includes(task.priority) ? task.priority : 'Med';
    priorityCounts[priority] += 1;

    const state = getDeadlineState(task, referenceTodayStr);
    if (state === 'overdue') overdueCount += 1;
    if (state === 'due-soon') h1Count += 1;
    if (state === 'due-today') dueTodayCount += 1;
    if (state === 'completed-ontime') completedOnTimeCount += 1;
    if (state === 'completed-late') completedLateCount += 1;
    if (state === 'completed-nodate') completedNoDateCount += 1;

    // Exclusive status distribution for non-overlapping chart totals
    if (status === 'Selesai') {
      exclusiveStatusCounts.Selesai += 1;
    } else if (state === 'overdue') {
      exclusiveStatusCounts.Terlambat += 1;
    } else {
      exclusiveStatusCounts[status] += 1;
    }

    // Final cohort KPI definition: tasks whose deadline has passed (< referenceTodayStr)
    const hasValidDeadline = Boolean(parseDateStrUtc(task.deadline));
    if (hasValidDeadline && task.deadline < referenceTodayStr) {
      cohortDueCount += 1;
      if (state === 'completed-ontime') {
        cohortOnTimeCount += 1;
      }

      // Group weekly cohort trend by deadline week (Monday start)
      const weekKey = getWeekStartStr(task.deadline);
      if (!weeklyMap.has(weekKey)) {
        weeklyMap.set(weekKey, { week: weekKey, onTime: 0, lateOrOverdue: 0 });
      }
      const wk = weeklyMap.get(weekKey);
      if (state === 'completed-ontime') {
        wk.onTime += 1;
      } else {
        wk.lateOrOverdue += 1;
      }
    }

    // Assignee count (split multi-PIC fairly)
    const pics = Array.isArray(task.pics) && task.pics.length > 0 ? task.pics : ['Belum Ditentukan'];
    for (const pic of pics) {
      assigneeMap.set(pic, (assigneeMap.get(pic) || 0) + 1);
    }
  }

  const completedCount = statusCounts.Selesai;
  const onTimeRatePercent =
    cohortDueCount > 0 ? Math.round((cohortOnTimeCount / cohortDueCount) * 1000) / 10 : null;
  const completionRatePercent =
    totalTasks > 0 ? Math.round((completedCount / totalTasks) * 1000) / 10 : null;

  const byAssignee = Array.from(assigneeMap.entries())
    .map(([pic, count]) => ({ pic, count }))
    .sort((a, b) => b.count - a.count || a.pic.localeCompare(b.pic));

  const weeklyTrend = Array.from(weeklyMap.values()).sort((a, b) => a.week.localeCompare(b.week));

  return {
    totalTasks,
    completedCount,
    statusCounts,
    priorityCounts,
    exclusiveStatusCounts,
    dueTodayCount,
    h1Count,
    overdueCount,
    completedOnTimeCount,
    completedLateCount,
    completedNoDateCount,
    cohortDueCount,
    cohortOnTimeCount,
    onTimeRatePercent,
    completionRatePercent,
    byAssignee,
    weeklyTrend,
  };
}

/**
 * Compute per-PIC reward evaluation ranking using the final cohort definition.
 */
export function computePicRanking(tasks, referenceTodayStr, options = {}) {
  const { monthFilter = '' } = options; // optional "YYYY-MM"
  const map = new Map();

  for (const task of tasks) {
    if (!task.id || !task.name) continue;
    if (monthFilter && !(task.deadline || '').startsWith(monthFilter)) continue;

    const pics = Array.isArray(task.pics) ? task.pics.filter(Boolean) : [];
    const state = getDeadlineState(task, referenceTodayStr);
    const inCohort = Boolean(parseDateStrUtc(task.deadline)) && task.deadline < referenceTodayStr;

    for (const pic of pics) {
      if (!isStaffAccountPic(pic)) continue;
      if (!map.has(pic)) {
        map.set(pic, {
          pic,
          total: 0,
          cohortDue: 0,
          onTime: 0,
          completedLate: 0,
          overdueActive: 0,
          completedTotal: 0,
          inProgressActive: 0,
        });
      }
      const entry = map.get(pic);
      entry.total += 1;
      if (task.status === 'Selesai') {
        entry.completedTotal += 1;
      } else if (state === 'overdue') {
        entry.overdueActive += 1;
      } else {
        entry.inProgressActive += 1;
      }

      if (inCohort) {
        entry.cohortDue += 1;
        if (state === 'completed-ontime') {
          entry.onTime += 1;
        } else if (state === 'completed-late') {
          entry.completedLate += 1;
        }
      } else if (state === 'completed-ontime') {
        // Early completion ahead of future deadline still counts toward total completed
      }
    }
  }

  return Array.from(map.values())
    .map((entry) => ({
      ...entry,
      roleTitle: getPersonRoleMeta(entry.pic).roleTitle,
      onTimeRate:
        entry.cohortDue > 0 ? Math.round((entry.onTime / entry.cohortDue) * 1000) / 10 : null,
      completionRate:
        entry.total > 0 ? Math.round((entry.completedTotal / entry.total) * 1000) / 10 : 0,
    }))
    .sort((a, b) => {
      if (b.onTime !== a.onTime) return b.onTime - a.onTime;
      const rateA = a.onTimeRate ?? -1;
      const rateB = b.onTimeRate ?? -1;
      if (rateB !== rateA) return rateB - rateA;
      if (b.total !== a.total) return b.total - a.total;
      return a.pic.localeCompare(b.pic);
    });
}

function getWeekStartStr(dateStr) {
  const d = parseDateStrUtc(dateStr);
  if (!d) return dateStr;
  const day = d.getUTCDay(); // 0=Sun..6=Sat
  const diffToMon = day === 0 ? -6 : 1 - day;
  d.setUTCDate(d.getUTCDate() + diffToMon);
  return d.toISOString().slice(0, 10);
}
