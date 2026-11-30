import { describe, expect, it } from 'vitest';
import initialTasks from '../src/data/initialTasks.json';
import { getDeadlineState, diffDays } from '../src/utils/dateUtils.js';
import {
  computeDashboardMetrics,
  computePicRanking,
  generateNextTaskId,
  getPersonRoleMeta,
} from '../src/utils/kpiEngine.js';

describe('kpiEngine & dateUtils', () => {
  it('loads all 47 merged tasks with SDM-034, SDM-043, and SDM-047 reconciled', () => {
    expect(initialTasks).toHaveLength(47);
    const sdm34 = initialTasks.find((t) => t.id === 'SDM-034');
    const sdm43 = initialTasks.find((t) => t.id === 'SDM-043');
    const sdm47 = initialTasks.find((t) => t.id === 'SDM-047');

    expect(sdm34.pics).toEqual(['Sutrisman', 'Lesmajar']);
    expect(sdm34.deadline).toBe('2026-11-23');
    expect(sdm43.status).toBe('Selesai');
    expect(sdm43.completedDate).toBe('2026-11-26');
    expect(sdm47.name).toContain('Penderes');
  });

  it('enforces final cohort KPI definition (never > 100%, N/A when cohort empty)', () => {
    const sample = [
      { id: 'SDM-001', name: 'Tepat waktu', pics: ['A'], deadline: '2026-11-20', status: 'Selesai', completedDate: '2026-11-20' },
      { id: 'SDM-002', name: 'Selesai telat', pics: ['A'], deadline: '2026-11-20', status: 'Selesai', completedDate: '2026-11-22' },
      { id: 'SDM-003', name: 'Aktif overdue', pics: ['A'], deadline: '2026-11-21', status: 'Dalam Proses', completedDate: '' },
      { id: 'SDM-004', name: 'Deadline hari ini (bukan overdue/cohort)', pics: ['A'], deadline: '2026-11-29', status: 'Dalam Proses', completedDate: '' },
      { id: 'SDM-005', name: 'H-1 besok & selesai awal', pics: ['A'], deadline: '2026-11-30', status: 'Selesai', completedDate: '2026-11-28' },
    ];

    const m = computeDashboardMetrics(sample, '2026-11-29');
    expect(m.totalTasks).toBe(5);
    expect(m.cohortDueCount).toBe(3); // SDM-001, SDM-002, SDM-003 (< 2026-11-29)
    expect(m.cohortOnTimeCount).toBe(1); // SDM-001 only (SDM-005 future deadline excluded)
    expect(m.onTimeRatePercent).toBe(33.3);
    expect(m.overdueCount).toBe(1); // SDM-003 only
    expect(m.dueTodayCount).toBe(1); // SDM-004

    // Empty cohort returns null (displayed as N/A)
    const emptyCohort = computeDashboardMetrics(
      [{ id: 'SDM-010', name: 'Future', pics: ['B'], deadline: '2026-12-05', status: 'Belum Mulai', completedDate: '' }],
      '2026-11-29'
    );
    expect(emptyCohort.cohortDueCount).toBe(0);
    expect(emptyCohort.onTimeRatePercent).toBeNull();
  });

  it('distinguishes overdue (< today), due-today (== today), and H-1 (== tomorrow)', () => {
    const today = '2026-11-29';
    expect(getDeadlineState({ deadline: '2026-11-28', status: 'Dalam Proses' }, today)).toBe('overdue');
    expect(getDeadlineState({ deadline: '2026-11-29', status: 'Dalam Proses' }, today)).toBe('due-today');
    expect(getDeadlineState({ deadline: '2026-11-30', status: 'Belum Mulai' }, today)).toBe('due-soon');
    expect(getDeadlineState({ deadline: '2026-11-28', status: 'Selesai', completedDate: '2026-11-28' }, today)).toBe('completed-ontime');
    expect(diffDays('2026-11-29', '2026-11-30')).toBe(1);
  });

  it('splits multi-PIC tasks accurately in ranking and generates collision-free next IDs', () => {
    const ranking = computePicRanking(initialTasks, '2026-11-29');
    const sutrisman = ranking.find((r) => r.pic === 'Sutrisman');
    const lesmajar = ranking.find((r) => r.pic === 'Lesmajar');
    const zul = ranking.find((r) => r.pic === 'Zul');
    const jengger = ranking.find((r) => r.pic === 'Jengger');
    const apk = ranking.find((r) => r.pic === 'APK');
    expect(sutrisman).toBeTruthy();
    expect(lesmajar).toBeTruthy();
    expect(zul.roleTitle).toBe('Krani I');
    expect(jengger.roleTitle).toBe('Pengamanan');
    expect(apk).toBeUndefined();
    expect(getPersonRoleMeta('Danton').displayLabel).toBe('Pengamanan · Danton');
    expect(sutrisman.total).toBeGreaterThan(5);

    const afterDelete = initialTasks.filter((t) => t.id !== 'SDM-010');
    expect(generateNextTaskId(afterDelete)).toBe('SDM-048');
  });
});
