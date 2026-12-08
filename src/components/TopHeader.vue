<script setup>
import { computed } from 'vue';
import {
  CalendarDays,
  Download,
  LayoutDashboard,
  AlertTriangle,
  Trophy,
  BookOpen,
  Plus,
  UserCheck,
  Eye,
  Shield,
  LogOut,
  RefreshCw,
  Cloud,
} from 'lucide-vue-next';

import { getPersonRoleMeta } from '../utils/kpiEngine.js';

const props = defineProps({
  activeTab: { type: String, required: true },
  referenceTodayStr: { type: String, required: true },
  liveTodayStr: { type: String, default: '' },
  isViewingCustomDate: { type: Boolean, default: false },
  overdueCount: { type: Number, default: 0 },
  h1Count: { type: Number, default: 0 },
  currentUser: { type: Object, required: true },
  povMode: { type: String, required: true },
  povPic: { type: String, default: '' },
  povInfo: { type: Object, required: true },
  staffAccountPics: { type: Array, required: true },
  cloudSyncState: {
    type: Object,
    default: () => ({ mode: 'local', status: 'local', isSyncing: false, lastSyncedAt: '', error: '' }),
  },
});

const kraniAccounts = computed(() =>
  props.staffAccountPics
    .map((name) => getPersonRoleMeta(name))
    .filter((m) => m.group === 'krani')
    .sort((a, b) => {
      if (a.roleTitle === 'Krani I' && b.roleTitle !== 'Krani I') return -1;
      if (b.roleTitle === 'Krani I' && a.roleTitle !== 'Krani I') return 1;
      return a.name.localeCompare(b.name);
    })
);

const pengamananAccounts = computed(() =>
  props.staffAccountPics
    .map((name) => getPersonRoleMeta(name))
    .filter((m) => m.group === 'pengamanan')
);

const emit = defineEmits([
  'update:activeTab',
  'update:referenceTodayStr',
  'resetReferenceDate',
  'changePov',
  'openCreate',
  'exportExcel',
  'logout',
  'syncCloud',
]);

const tabs = [
  { id: 'dashboard', label: 'Dashboard & Register', icon: LayoutDashboard },
  { id: 'monitor', label: 'Deadline Monitor', icon: AlertTriangle },
  { id: 'ranking', label: 'Ranking PIC', icon: Trophy },
  { id: 'guide', label: 'Data & Panduan', icon: BookOpen },
];

const selectedPovValue = computed(() => {
  if (props.povMode === 'krani') {
    return props.povInfo.pic ? `krani:${props.povInfo.pic}` : 'krani';
  }
  return props.povMode;
});

function onPovSelect(event) {
  const val = event.target.value;
  if (val === 'krani') {
    emit('changePov', 'krani', '');
  } else if (val.startsWith('krani:')) {
    emit('changePov', 'krani', val.slice(6));
  } else {
    emit('changePov', val, '');
  }
}
</script>

<template>
  <header class="bg-gradient-to-r from-[#16372e] via-[#1f4b3f] to-[#245447] text-white shadow-md">
    <div class="mx-auto max-w-[1440px] px-4 py-3.5 sm:px-6">
      <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div class="flex items-center gap-3">
          <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/12 ring-1 ring-white/20">
            <span class="text-lg font-bold tracking-tight text-[#e8c670]">PT</span>
          </div>
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h1 class="text-lg font-bold tracking-tight sm:text-xl">PAMELA TASK CONTROL</h1>
              <span class="rounded-full bg-[#c89b3c]/25 px-2.5 py-0.5 text-[11px] font-semibold text-[#f3d996] ring-1 ring-[#c89b3c]/40">
                SDM · Kebun Gunung Pamela
              </span>
            </div>
            <p class="text-xs text-[#cde0d8]">
              Sistem Monitoring &amp; Pengendalian Tindak Lanjut Pekerjaan Personalia/SDM
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <!-- Logged-in Account Badge -->
          <div class="flex items-center gap-1.5 rounded-lg bg-[#122d25] px-2.5 py-1.5 text-xs text-white ring-1 ring-white/20">
            <UserCheck class="h-3.5 w-3.5 shrink-0 text-[#86e0be]" />
            <span class="font-semibold">{{ currentUser.label }}</span>
            <span class="font-mono text-[10px] text-[#b4d1c5]">(@{{ currentUser.username }})</span>
          </div>

          <!-- POV Account Preview Selector (APK only) -->
          <label
            v-if="currentUser.mode === 'apk'"
            class="flex w-full min-w-0 items-center gap-1.5 rounded-lg bg-[#122d25] px-2.5 py-1.5 text-xs text-white ring-1 ring-[#c89b3c]/60 sm:w-auto"
          >
            <span class="shrink-0 font-semibold text-[#f3d996]">Pratinjau POV:</span>
            <select
              :value="selectedPovValue"
              @change="onPovSelect"
              aria-label="Pilih POV Akun"
              class="min-w-0 flex-1 truncate bg-transparent pr-1 text-xs font-bold text-white outline-none cursor-pointer"
            >
              <optgroup label="Peran Utama" class="bg-[#173c31] text-white">
                <option value="apk" class="bg-white text-[#172b24]">APK / Asisten (All Access)</option>
                <option value="manajer" class="bg-white text-[#172b24]">Manajer (View Only)</option>
                <option value="krani" class="bg-white text-[#172b24]">Krani (Semua Tugas)</option>
              </optgroup>
              <optgroup label="Krani Personalia/SDM" class="bg-[#173c31] text-white">
                <option
                  v-for="acc in kraniAccounts"
                  :key="acc.name"
                  :value="`krani:${acc.name}`"
                  class="bg-white text-[#172b24]"
                >
                  {{ acc.displayLabel }}
                </option>
              </optgroup>
              <optgroup label="Bagian Pengamanan" class="bg-[#173c31] text-white">
                <option
                  v-for="acc in pengamananAccounts"
                  :key="acc.name"
                  :value="`krani:${acc.name}`"
                  class="bg-white text-[#172b24]"
                >
                  {{ acc.displayLabel }}
                </option>
              </optgroup>
            </select>
          </label>

          <div
            class="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs ring-1 transition"
            :class="
              isViewingCustomDate
                ? 'bg-[#c89b3c]/20 text-[#f8e6b4] ring-[#c89b3c]/60'
                : 'bg-white/10 text-[#e2efe9] ring-white/15'
            "
          >
            <label class="flex items-center gap-1.5 cursor-pointer">
              <CalendarDays class="h-3.5 w-3.5 text-[#e8c670]" />
              <span class="hidden sm:inline">{{ isViewingCustomDate ? 'Tgl. Acuan:' : 'Hari Ini:' }}</span>
              <input
                type="date"
                :value="referenceTodayStr"
                @change="emit('update:referenceTodayStr', $event.target.value)"
                class="bg-transparent text-xs font-medium text-white outline-none [color-scheme:dark]"
                aria-label="Tanggal acuan evaluasi KPI"
              />
            </label>
            <button
              v-if="isViewingCustomDate"
              type="button"
              @click="emit('resetReferenceDate')"
              title="Kembali ke tanggal hari ini (real-time)"
              class="rounded bg-[#c89b3c] px-1.5 py-0.5 text-[10px] font-bold text-[#152d25] transition hover:bg-[#d8ab4c] active:scale-95 cursor-pointer"
            >
              Hari Ini
            </button>
          </div>

          <button
            type="button"
            @click="emit('exportExcel')"
            class="inline-flex items-center gap-1.5 rounded-lg bg-white/12 px-3 py-2 text-xs font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/20 active:scale-95 cursor-pointer"
          >
            <Download class="h-3.5 w-3.5" />
            <span>Export Excel</span>
          </button>

          <button
            v-if="povInfo.canCreateTask"
            type="button"
            @click="emit('openCreate')"
            class="inline-flex items-center gap-1.5 rounded-lg bg-[#c89b3c] px-3.5 py-2 text-xs font-bold text-[#152d25] shadow-sm transition hover:bg-[#d8ab4c] active:scale-95 cursor-pointer"
          >
            <Plus class="h-4 w-4" />
            <span>Tambah Tugas</span>
          </button>

          <button
            v-if="cloudSyncState?.mode === 'cloud'"
            type="button"
            @click="emit('syncCloud')"
            :disabled="cloudSyncState.isSyncing"
            :title="cloudSyncState.error ? `Error: ${cloudSyncState.error}` : 'Sinkronkan ulang dari Cloud'"
            class="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold ring-1 transition active:scale-95 cursor-pointer disabled:opacity-70"
            :class="
              cloudSyncState.status === 'error'
                ? 'bg-[#b83b35]/30 text-[#ffd8d5] ring-[#f29b96]/40 hover:bg-[#b83b35]/50'
                : 'bg-white/10 text-[#d8efe5] ring-white/15 hover:bg-white/20'
            "
          >
            <RefreshCw v-if="cloudSyncState.isSyncing" class="h-3.5 w-3.5 animate-spin" />
            <Cloud v-else class="h-3.5 w-3.5" :class="cloudSyncState.status === 'synced' ? 'text-[#86e0be]' : ''" />
            <span class="hidden sm:inline">
              {{
                cloudSyncState.isSyncing
                  ? 'Sinkron...'
                  : cloudSyncState.status === 'error'
                    ? 'Gagal Sinkron'
                    : 'Cloud Sync'
              }}
            </span>
          </button>

          <button
            type="button"
            @click="emit('logout')"
            title="Keluar / Ganti Akun"
            class="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-2 text-xs font-semibold text-[#ffd8d5] ring-1 ring-white/15 transition hover:bg-[#b83b35] hover:text-white active:scale-95 cursor-pointer"
          >
            <LogOut class="h-3.5 w-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </div>

      <nav class="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/12 pt-2.5" aria-label="Navigasi utama">
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            type="button"
            @click="emit('update:activeTab', tab.id)"
            class="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition active:scale-95 cursor-pointer"
            :class="
              activeTab === tab.id
                ? 'bg-white text-[#173c31] shadow-sm'
                : 'text-[#d7e8e1] hover:bg-white/10 hover:text-white'
            "
          >
            <component :is="tab.icon" class="h-3.5 w-3.5" />
            <span>{{ tab.label }}</span>
            <span
              v-if="tab.id === 'monitor' && (overdueCount > 0 || h1Count > 0)"
              class="ml-1 inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums"
              :class="overdueCount > 0 ? 'bg-[#b83b35] text-white' : 'bg-[#d99b1e] text-[#172b24]'"
            >
              {{ overdueCount + h1Count }}
            </span>
          </button>
        </div>

        <div class="flex items-center gap-1.5 text-[11px] text-[#dcebe4]">
          <Shield v-if="povInfo.mode === 'apk'" class="h-3.5 w-3.5 shrink-0 text-[#86e0be]" />
          <Eye v-else-if="povInfo.mode === 'manajer'" class="h-3.5 w-3.5 shrink-0 text-[#f3d996]" />
          <UserCheck v-else class="h-3.5 w-3.5 shrink-0 text-[#86e0be]" />
          <span><strong>{{ povInfo.label }}</strong> — {{ povInfo.description }}</span>
        </div>
      </nav>
    </div>

    <!-- Quick Account POV Switcher Strip (APK only) -->
    <div v-if="currentUser.mode === 'apk'" class="border-t border-white/10 bg-[#122e26]/90">
      <div class="table-scroll mx-auto flex max-w-[1440px] flex-nowrap items-center gap-1.5 overflow-x-auto px-4 py-2 text-[11px] whitespace-nowrap sm:flex-wrap sm:overflow-visible sm:px-6">
        <span class="mr-1 shrink-0 font-semibold text-[#b8d4c8]">Pilih Cepat POV:</span>
        <button
          type="button"
          @click="emit('changePov', 'apk', '')"
          class="shrink-0 rounded-full px-2.5 py-0.5 font-semibold transition cursor-pointer"
          :class="
            povMode === 'apk'
              ? 'bg-[#c89b3c] text-[#152d25]'
              : 'bg-white/10 text-[#dcebe4] hover:bg-white/20'
          "
        >
          APK / Asisten
        </button>
        <button
          type="button"
          @click="emit('changePov', 'manajer', '')"
          class="shrink-0 rounded-full px-2.5 py-0.5 font-semibold transition cursor-pointer"
          :class="
            povMode === 'manajer'
              ? 'bg-[#c89b3c] text-[#152d25]'
              : 'bg-white/10 text-[#dcebe4] hover:bg-white/20'
          "
        >
          Manajer (View)
        </button>
        <button
          type="button"
          @click="emit('changePov', 'krani', '')"
          class="shrink-0 rounded-full px-2.5 py-0.5 font-semibold transition cursor-pointer"
          :class="
            povMode === 'krani' && !povInfo.pic
              ? 'bg-[#c89b3c] text-[#152d25]'
              : 'bg-white/10 text-[#dcebe4] hover:bg-white/20'
          "
        >
          Krani (Semua)
        </button>
        <span class="mx-1 shrink-0 text-white/25">|</span>
        <button
          v-for="acc in kraniAccounts"
          :key="acc.name"
          type="button"
          @click="emit('changePov', 'krani', acc.name)"
          class="shrink-0 rounded-full px-2.5 py-0.5 font-medium transition cursor-pointer"
          :class="
            povMode === 'krani' && povInfo.pic === acc.name
              ? 'bg-white text-[#16372e] font-bold shadow-xs'
              : 'bg-white/8 text-[#cfe3da] hover:bg-white/18'
          "
        >
          {{ acc.displayLabel }}
        </button>
        <span class="mx-1 shrink-0 text-white/25">|</span>
        <button
          v-for="acc in pengamananAccounts"
          :key="acc.name"
          type="button"
          @click="emit('changePov', 'krani', acc.name)"
          class="shrink-0 rounded-full px-2.5 py-0.5 font-medium transition cursor-pointer"
          :class="
            povMode === 'krani' && povInfo.pic === acc.name
              ? 'bg-white text-[#16372e] font-bold shadow-xs'
              : 'bg-white/8 text-[#cfe3da] hover:bg-white/18'
          "
        >
          {{ acc.displayLabel }}
        </button>
      </div>
    </div>
  </header>
</template>
