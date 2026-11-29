import { describe, expect, it, beforeEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';

vi.mock('vue-chartjs', () => ({
  Bar: { name: 'Bar', props: ['data', 'options'], template: '<div class="chart-stub" />' },
  Doughnut: { name: 'Doughnut', props: ['data', 'options'], template: '<div class="chart-stub" />' },
  Line: { name: 'Line', props: ['data', 'options'], template: '<div class="chart-stub" />' },
}));

import App from '../src/App.vue';

beforeEach(() => {
  window.localStorage.clear();
});

describe('App integration & POV permissions', () => {
  it('mounts cleanly, omits category/drive-link/APK-review UI, and enforces APK/Manajer/Krani POVs', async () => {
    const wrapper = mount(App);
    expect(wrapper.text()).toContain('PAMELA TASK CONTROL');
    expect(wrapper.text()).toContain('47');
    expect(wrapper.text()).toContain('SDM-001');
    expect(wrapper.text()).toContain('SDM-047');

    // Category chart/filter and Google Drive / APK quality review removed
    expect(wrapper.text()).not.toContain('Tugas per Kategori');
    expect(wrapper.text()).not.toContain('Semua Kategori');
    expect(wrapper.text()).toContain('Tugas per Prioritas');

    // APK POV has Tambah Tugas
    expect(wrapper.text()).toContain('Tambah Tugas');

    const povSelect = wrapper.find('select[aria-label="Pilih POV Akun"]');

    // Switch to Krani · Yogi POV: scoped to Yogi, CAN add tasks, CANNOT delete
    await povSelect.setValue('krani:Yogi');
    expect(wrapper.text()).toContain('Krani · Yogi');
    expect(wrapper.text()).toContain('Akun Krani: Yogi');
    expect(wrapper.text()).toContain('Tambah Tugas');
    expect(wrapper.text()).not.toContain('SDM-002'); // Nabila's task is scoped out
    expect(wrapper.find('button[title="Hapus Tugas"]').exists()).toBe(false);

    // Switch to Krani (Semua Tugas)
    await povSelect.setValue('krani');
    expect(wrapper.text()).toContain('Krani (Semua Tugas)');
    expect(wrapper.text()).toContain('Tambah Tugas');
    expect(wrapper.text()).toContain('SDM-002');
    expect(wrapper.find('button[title="Hapus Tugas"]').exists()).toBe(false);

    // Switch to Manajer POV (View Only): CANNOT add, edit, or delete
    await povSelect.setValue('manajer');
    expect(wrapper.text()).toContain('Manajer (View Only)');
    expect(wrapper.text()).toContain('Mode View Only');
    expect(wrapper.text()).not.toContain('Tambah Tugas');
    expect(wrapper.find('button[title="Hapus Tugas"]').exists()).toBe(false);
    expect(wrapper.find('button[title="Edit Tugas"]').exists()).toBe(false);
  });
});
