import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';

vi.mock('vue-chartjs', () => ({
  Bar: { name: 'Bar', props: ['data', 'options'], template: '<div class="chart-stub" />' },
  Doughnut: { name: 'Doughnut', props: ['data', 'options'], template: '<div class="chart-stub" />' },
  Line: { name: 'Line', props: ['data', 'options'], template: '<div class="chart-stub" />' },
}));

import App from '../src/App.vue';
import { useTaskStore } from '../src/composables/useTaskStore.js';
import { getJakartaDateStr } from '../src/utils/dateUtils.js';

beforeEach(async () => {
  window.localStorage.clear();
  const store = useTaskStore();
  await store.resetToSeed();
  store.logout();
});

afterEach(() => {
  vi.useRealTimers();
});

async function submitLogin(wrapper, username, pin) {
  await wrapper.find('#login-username').setValue(username);
  await wrapper.find('#login-pin').setValue(pin);
  await wrapper.find('form').trigger('submit.prevent');
}

describe('App integration, login, & POV permissions', () => {
  it('shows login screen initially, rejects invalid PIN, and enforces per-account permissions', async () => {
    const wrapper = mount(App);
    expect(wrapper.text()).toContain('PAMELA TASK CONTROL');
    expect(wrapper.find('#login-username').exists()).toBe(true);

    // Wrong PIN fails
    await submitLogin(wrapper, 'apk', '0000');
    expect(wrapper.text()).toContain('PIN tidak sesuai.');

    // Login as APK (All Access + POV preview)
    await submitLogin(wrapper, 'apk', '1000');
    expect(wrapper.text()).toContain('SDM-001');
    expect(wrapper.text()).toContain('SDM-047');
    expect(wrapper.text()).toContain('Tambah Tugas');
    expect(wrapper.text().toLowerCase()).not.toContain('nabila');
    expect(wrapper.find('select[aria-label="Pilih POV Akun"]').exists()).toBe(true);

    // Logout -> Login as Zul (Krani I)
    await wrapper.find('button[title="Keluar / Ganti Akun"]').trigger('click');
    expect(wrapper.find('#login-username').exists()).toBe(true);

    await submitLogin(wrapper, 'zul', '3001');
    expect(wrapper.text()).toContain('Krani I · Zul');
    expect(wrapper.text()).toContain('Tambah Tugas');
    expect(wrapper.find('select[aria-label="Pilih POV Akun"]').exists()).toBe(false);
    expect(wrapper.find('button[title="Hapus Tugas"]').exists()).toBe(false);

    // Logout -> Login as Jengger (Pengamanan)
    await wrapper.find('button[title="Keluar / Ganti Akun"]').trigger('click');
    await submitLogin(wrapper, 'jengger', '4002');
    expect(wrapper.text()).toContain('Pengamanan · Jengger');
    expect(wrapper.text()).toContain('SDM-004');
    expect(wrapper.text()).not.toContain('SDM-002');

    // Logout -> Login as Manajer (View Only)
    await wrapper.find('button[title="Keluar / Ganti Akun"]').trigger('click');
    await submitLogin(wrapper, 'manajer', '2000');
    expect(wrapper.text()).toContain('Manajer (View Only)');
    expect(wrapper.text()).toContain('Mode View Only');
    expect(wrapper.text()).not.toContain('Tambah Tugas');
    expect(wrapper.find('button[title="Hapus Tugas"]').exists()).toBe(false);
    expect(wrapper.find('button[title="Edit Tugas"]').exists()).toBe(false);
  });

  it('defaults to real-time today date, allows historical dates, and resets on login/Hari Ini click', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-08T10:00:00+07:00'));

    // Stale referenceTodayStr in localStorage must be ignored when store initializes
    window.localStorage.setItem(
      'pamela_task_control_v1',
      JSON.stringify({
        tasks: [{ id: 'SDM-001', name: 'Test', pics: ['Zul'], deadline: '2026-12-08', status: 'Belum Mulai' }],
        referenceTodayStr: '2026-11-29',
        povMode: 'apk',
        povPic: '',
        currentUser: null,
        customPinMap: {},
      })
    );

    vi.resetModules();
    const freshStoreMod = await import('../src/composables/useTaskStore.js');
    const freshStore = freshStoreMod.useTaskStore();
    expect(freshStore.referenceTodayStr.value).toBe('2026-12-08');
    expect(freshStore.liveTodayStr.value).toBe('2026-12-08');
    expect(freshStore.isViewingCustomDate.value).toBe(false);

    // Also verify UI behavior with App + main store
    const wrapper = mount(App);
    await submitLogin(wrapper, 'apk', '1000');

    const store = useTaskStore();
    const todayStr = getJakartaDateStr();
    const dateInput = wrapper.find('input[aria-label="Tanggal acuan evaluasi KPI"]');
    expect(dateInput.element.value).toBe(todayStr);
    expect(wrapper.find('button[title="Kembali ke tanggal hari ini (real-time)"]').exists()).toBe(false);

    // User can still access an older date
    await dateInput.setValue('2026-11-20');
    await dateInput.trigger('change');
    expect(store.referenceTodayStr.value).toBe('2026-11-20');
    expect(store.isViewingCustomDate.value).toBe(true);
    expect(wrapper.text()).toContain('Tanggal Acuan');

    const resetBtn = wrapper.find('button[title="Kembali ke tanggal hari ini (real-time)"]');
    expect(resetBtn.exists()).toBe(true);
    await resetBtn.trigger('click');
    expect(store.referenceTodayStr.value).toBe(todayStr);
    expect(store.isViewingCustomDate.value).toBe(false);

    // Midnight rollover updates referenceTodayStr automatically when not pinned to custom date
    vi.setSystemTime(new Date('2026-12-09T00:05:00+07:00'));
    store.syncLiveDate();
    expect(store.liveTodayStr.value).toBe('2026-12-09');
    expect(store.referenceTodayStr.value).toBe('2026-12-09');

    // Manual custom date stays pinned even if syncLiveDate runs, until login resets to today
    store.setReferenceDate('2026-11-25');
    expect(store.isViewingCustomDate.value).toBe(true);
    vi.setSystemTime(new Date('2026-12-10T08:00:00+07:00'));
    store.syncLiveDate();
    expect(store.liveTodayStr.value).toBe('2026-12-10');
    expect(store.referenceTodayStr.value).toBe('2026-11-25');

    // Re-entering app via login resets reference date to today
    await wrapper.find('button[title="Keluar / Ganti Akun"]').trigger('click');
    await submitLogin(wrapper, 'apk', '1000');
    expect(store.referenceTodayStr.value).toBe('2026-12-10');
  });

  it('allows Krani to rename task titles while blocking delete and core field edits', async () => {
    const wrapper = mount(App);
    const store = useTaskStore();

    await submitLogin(wrapper, 'zul', '3001');
    expect(store.povInfo.value.canEditTitle).toBe(true);
    expect(store.povInfo.value.canEditFullTask).toBe(false);
    expect(store.povInfo.value.canDeleteTask).toBe(false);

    // Attach a mock saved attachment metadata to SDM-043 (first task in Zul's list) to test attachment delete guard
    const zulTask = store.tasks.value.find((t) => t.id === 'SDM-043');
    expect(zulTask).toBeTruthy();
    const originalDeadline = zulTask.deadline;
    const originalPriority = zulTask.priority;
    zulTask.attachmentIds = ['att-test-1'];
    store.attachmentsById['att-test-1'] = { id: 'att-test-1', taskId: 'SDM-043', name: 'bukti.pdf' };

    // Open edit modal for SDM-043 as Krani
    const editBtn = wrapper.find('button[title="Edit Judul, Progres & Upload Dokumen"]');
    expect(editBtn.exists()).toBe(true);
    await editBtn.trigger('click');

    expect(wrapper.text()).toContain('Edit Judul & Progres · SDM-043');
    const nameInput = wrapper.find('input[placeholder*="Validasi data KPI"]');
    expect(nameInput.attributes('disabled')).toBeUndefined();

    // Saved attachment delete button must be hidden for Krani
    expect(wrapper.find('button[aria-label="Hapus dokumen tersimpan"]').exists()).toBe(false);

    // Core fields (PIC, deadline, priority) remain disabled for Krani
    const picInput = wrapper.find('input[placeholder*="Sutrisman, Lesmajar"]');
    expect(picInput.attributes('disabled')).toBeDefined();

    // Rename title via modal submit
    await nameInput.setValue('Pendataan Sarana Sekolah Revisi');
    await wrapper.find('form').trigger('submit.prevent');
    await Promise.resolve();

    const updated = store.tasks.value.find((t) => t.id === 'SDM-043');
    expect(updated.name).toBe('Pendataan Sarana Sekolah Revisi');
    expect(updated.history[0].field).toBe('Judul Tugas');
    expect(updated.history[0].newValue).toBe('Pendataan Sarana Sekolah Revisi');

    // Empty title is rejected
    await expect(store.updateTask('SDM-043', { name: '   ' })).rejects.toThrow(
      'Nama tugas, PIC, dan deadline wajib diisi.'
    );

    // Krani cannot alter deadline or priority even via store call
    await store.updateTask('SDM-043', {
      name: 'Judul Valid Baru',
      deadline: '2099-01-01',
      priority: 'Urgent',
    });
    const updatedAfter = store.tasks.value.find((t) => t.id === 'SDM-043');
    expect(updatedAfter.name).toBe('Judul Valid Baru');
    expect(updatedAfter.deadline).toBe(originalDeadline);
    expect(updatedAfter.priority).toBe(originalPriority);

    // Krani cannot delete tasks or saved attachments
    expect(wrapper.find('button[title="Hapus Tugas"]').exists()).toBe(false);
    expect(await store.deleteTask('SDM-043')).toBe(false);
    expect(store.tasks.value.some((t) => t.id === 'SDM-043')).toBe(true);
    await expect(store.removeAttachment('SDM-043', 'att-test-1')).rejects.toThrow(
      'Hanya POV APK / Asisten yang dapat menghapus dokumen tersimpan.'
    );

    // Manajer remains strictly read-only
    await wrapper.find('button[title="Keluar / Ganti Akun"]').trigger('click');
    await submitLogin(wrapper, 'manajer', '2000');
    expect(store.povInfo.value.canEditTitle).toBe(false);
    await expect(store.updateTask('SDM-043', { name: 'Diubah Manajer' })).rejects.toThrow(
      'Mode Manajer hanya dapat melihat data (View Only).'
    );

    // APK retains full edit and delete access
    await wrapper.find('button[title="Keluar / Ganti Akun"]').trigger('click');
    await submitLogin(wrapper, 'apk', '1000');
    expect(store.povInfo.value.canEditTitle).toBe(true);
    expect(store.povInfo.value.canEditFullTask).toBe(true);
    expect(store.povInfo.value.canDeleteTask).toBe(true);
    expect(wrapper.find('button[title="Hapus Tugas"]').exists()).toBe(true);
    expect(await store.deleteTask('SDM-043')).toBe(true);
    expect(store.tasks.value.some((t) => t.id === 'SDM-043')).toBe(false);
  });
});
