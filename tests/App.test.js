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
  it('omits Nabila, labels Zul as Krani I and Jengger/Danton as Pengamanan, and enforces POV permissions', async () => {
    const wrapper = mount(App);
    expect(wrapper.text()).toContain('PAMELA TASK CONTROL');
    expect(wrapper.text()).toContain('47');
    expect(wrapper.text()).toContain('SDM-001');
    expect(wrapper.text()).toContain('SDM-047');

    // Nabila removed completely; SDM-002 assigned to APK
    expect(wrapper.text().toLowerCase()).not.toContain('nabila');
    expect(wrapper.text()).toContain('Krani I · Zul');
    expect(wrapper.text()).toContain('Pengamanan · Jengger');
    expect(wrapper.text()).toContain('Pengamanan · Danton');

    // Category chart/filter and Google Drive / APK quality review removed
    expect(wrapper.text()).not.toContain('Tugas per Kategori');
    expect(wrapper.text()).not.toContain('Semua Kategori');
    expect(wrapper.text()).toContain('Tugas per Prioritas');

    const povSelect = wrapper.find('select[aria-label="Pilih POV Akun"]');

    // Switch to Krani I · Zul POV
    await povSelect.setValue('krani:Zul');
    expect(wrapper.text()).toContain('Akun: Krani I · Zul');
    expect(wrapper.text()).toContain('Tambah Tugas');
    expect(wrapper.find('button[title="Hapus Tugas"]').exists()).toBe(false);

    // Switch to Pengamanan · Jengger POV
    await povSelect.setValue('krani:Jengger');
    expect(wrapper.text()).toContain('Akun: Pengamanan · Jengger');
    expect(wrapper.text()).toContain('SDM-004');
    expect(wrapper.text()).not.toContain('SDM-002');
    expect(wrapper.find('button[title="Hapus Tugas"]').exists()).toBe(false);

    // Switch to Manajer POV (View Only)
    await povSelect.setValue('manajer');
    expect(wrapper.text()).toContain('Manajer (View Only)');
    expect(wrapper.text()).toContain('Mode View Only');
    expect(wrapper.text()).not.toContain('Tambah Tugas');
    expect(wrapper.find('button[title="Hapus Tugas"]').exists()).toBe(false);
    expect(wrapper.find('button[title="Edit Tugas"]').exists()).toBe(false);
  });
});
