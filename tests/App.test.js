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

describe('App integration', () => {
  it('mounts cleanly, renders all 47 seeded tasks, and supports POV switching & tab navigation', async () => {
    const wrapper = mount(App);
    expect(wrapper.text()).toContain('PAMELA TASK CONTROL');
    expect(wrapper.text()).toContain('47');
    expect(wrapper.text()).toContain('SDM-001');
    expect(wrapper.text()).toContain('SDM-047');

    // Switch to Deadline Monitor tab
    const monitorBtn = wrapper
      .findAll('nav button')
      .find((b) => b.text().includes('Deadline Monitor'));
    await monitorBtn.trigger('click');
    expect(wrapper.text()).toContain('Tugas Terlambat');

    // Switch to Ranking PIC tab
    const rankingBtn = wrapper
      .findAll('nav button')
      .find((b) => b.text().includes('Ranking PIC'));
    await rankingBtn.trigger('click');
    expect(wrapper.text()).toContain('Ranking Evaluasi Ketepatan Waktu PIC');

    // Switch to Data & Panduan tab
    const guideBtn = wrapper
      .findAll('nav button')
      .find((b) => b.text().includes('Data & Panduan'));
    await guideBtn.trigger('click');
    expect(wrapper.text()).toContain('Manajemen Data Excel');

    // Switch back to Dashboard & test POV selector for individual PIC (Yogi)
    const dashBtn = wrapper
      .findAll('nav button')
      .find((b) => b.text().includes('Dashboard & Register'));
    await dashBtn.trigger('click');

    const povSelect = wrapper.find('select[aria-label="Pilih POV Akun"]');
    await povSelect.setValue('pic:Yogi');
    expect(wrapper.text()).toContain('PIC · Yogi');
    expect(wrapper.text()).toContain('Akun PIC: Yogi');
    expect(wrapper.text()).not.toContain('Tambah Tugas');
    expect(wrapper.text()).not.toContain('SDM-002'); // Nabila's task is scoped out

    // Switch to Manajer POV (read-only)
    await povSelect.setValue('manajer');
    expect(wrapper.text()).toContain('Manajer (Monitoring)');
    expect(wrapper.text()).toContain('Mode Monitoring (Read-Only)');
    expect(wrapper.text()).toContain('SDM-002');
  });
});
