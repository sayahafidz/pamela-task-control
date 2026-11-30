import { describe, expect, it, beforeEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';

vi.mock('vue-chartjs', () => ({
  Bar: { name: 'Bar', props: ['data', 'options'], template: '<div class="chart-stub" />' },
  Doughnut: { name: 'Doughnut', props: ['data', 'options'], template: '<div class="chart-stub" />' },
  Line: { name: 'Line', props: ['data', 'options'], template: '<div class="chart-stub" />' },
}));

import App from '../src/App.vue';
import { useTaskStore } from '../src/composables/useTaskStore.js';

beforeEach(() => {
  window.localStorage.clear();
  const store = useTaskStore();
  store.logout();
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
});
