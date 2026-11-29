<script setup>
import { computed, ref } from 'vue';
import {
  Search,
  Upload,
  Paperclip,
  ExternalLink,
  Pencil,
  Trash2,
  History,
  RotateCcw,
} from 'lucide-vue-next';
import { diffDays, formatDateIndo, getDeadlineState } from '../utils/dateUtils.js';
import { TASK_PRIORITIES, TASK_SOURCES, TASK_STATUSES } from '../utils/kpiEngine.js';

const props = defineProps({
  tasks: { type: Array, required: true },
  referenceTodayStr: { type: String, required: true },
  distinctPics: { type: Array, required: true },
  distinctCategories: { type: Array, required: true },
  attachmentsById: { type: Object, required: true },
  quickFilter: { type: String, default: 'all' },
  povInfo: { type: Object, required: true },
});

const emit = defineEmits([
  'update:quickFilter',
  'toggleComplete',
  'inlineStatus',
  'inlinePriority',
  'editTask',
  'detailTask',
  'deleteTask',
  'uploadFile',
  'downloadAttachment',
]);

const search = ref('');
const filterPic = ref('');
const filterStatus = ref('');
const filterSource = ref('');
const filterPriority = ref('');
const filterCategory = ref('');

const quickFilterOptions = [
  { id: 'all', label: 'Semua' },
  { id: 'overdue', label: 'Terlambat' },
  { id: 'h1', label: 'Besok (H-1)' },
  { id: 'due-today', label: 'Hari Ini' },
  { id: 'active', label: 'Belum Selesai' },
  { id: 'completed', label: 'Selesai' },
];

const filteredTasks = computed(() => {
  const q = search.value.trim().toLowerCase();
  return props.tasks.filter((task) => {
    const state = getDeadlineState(task, props.referenceTodayStr);

    if (props.quickFilter === 'overdue' && state !== 'overdue') return false;
    if (props.quickFilter === 'h1' && state !== 'due-soon') return false;
    if (props.quickFilter === 'due-today' && state !== 'due-today') return false;
    if (props.quickFilter === 'active' && task.status === 'Selesai') return false;
    if (props.quickFilter === 'completed' && task.status !== 'Selesai') return false;

    if (filterPic.value && !(task.pics || []).includes(filterPic.value)) return false;
    if (filterStatus.value && task.status !== filterStatus.value) return false;
    if (filterSource.value && task.source !== filterSource.value) return false;
    if (filterPriority.value && task.priority !== filterPriority.value) return false;
    if (filterCategory.value && task.category !== filterCategory.value) return false;

    if (q) {
      const hay = [
        task.id,
        task.name,
        (task.pics || []).join(' '),
        task.notes,
        task.source,
        task.category,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
});

function resetFilters() {
  search.value = '';
  filterPic.value = '';
  filterStatus.value = '';
  filterSource.value = '';
  filterPriority.value = '';
  filterCategory.value = '';
  emit('update:quickFilter', 'all');
}

function getRowClass(task) {
  const state = getDeadlineState(task, props.referenceTodayStr);
  if (state === 'overdue') return 'bg-[#fff2f1] hover:bg-[#ffe7e5]';
  if (state === 'due-soon') return 'bg-[#fff9e6] hover:bg-[#fff2cc]';
  if (task.status === 'Selesai') return 'bg-[#fbfdfc] hover:bg-[#f2f7f4]';
  return 'bg-white hover:bg-[#f6faf8]';
}

function getPriorityClass(priority) {
  switch (priority) {
    case 'Urgent':
      return 'bg-[#b83b35] text-white';
    case 'High':
      return 'bg-[#e7b93c] text-[#2a1e04]';
    case 'Med':
      return 'bg-[#2f6db5] text-white';
    default:
      return 'bg-[#418d5c] text-white';
  }
}

function getStatusClass(status) {
  switch (status) {
    case 'Selesai':
      return 'bg-[#dff2e7] text-[#1a5d42] border-[#b7dfc9]';
    case 'Dalam Proses':
      return 'bg-[#e4efff] text-[#215291] border-[#bfd6fa]';
    case 'Menunggu Pihak Lain':
      return 'bg-[#f1e9fc] text-[#613a8c] border-[#d8c4f4]';
    default:
      return 'bg-[#eef2f0] text-[#3a4d45] border-[#d4ded9]';
  }
}

function getDaysLeftBadge(task) {
  const state = getDeadlineState(task, props.referenceTodayStr);
  if (state === 'completed-ontime') {
    return { text: 'Tepat Waktu', cls: 'bg-[#dff2e7] text-[#1a5d42]' };
  }
  if (state === 'completed-late') {
    const lateDays = diffDays(task.deadline, task.completedDate);
    return {
      text: `Selesai +${lateDays ?? 0}h`,
      cls: 'bg-[#ffe6e4] text-[#9b2c27]',
    };
  }
  if (state === 'completed-nodate') {
    return { text: 'Selesai', cls: 'bg-[#e6efea] text-[#375548]' };
  }
  const d = diffDays(props.referenceTodayStr, task.deadline);
  if (d === null) return { text: '—', cls: 'bg-[#eef2f0] text-[#556961]' };
  if (d < 0) return { text: `Telat ${Math.abs(d)}h`, cls: 'bg-[#ffd8d5] text-[#9b2520] font-bold' };
  if (d === 0) return { text: 'Hari Ini', cls: 'bg-[#dff0ea] text-[#174b3a] font-bold' };
  if (d === 1) return { text: 'Besok (H-1)', cls: 'bg-[#ffefc2] text-[#835d08] font-bold' };
  return { text: `${d} hari lagi`, cls: 'bg-[#f2f6f4] text-[#455c53]' };
}

function triggerRowUpload(taskId, event) {
  const file = event.target.files?.[0];
  if (file) {
    emit('uploadFile', taskId, file);
  }
  event.target.value = '';
}
</script>

<template>
  <section class="rounded-2xl bg-white shadow-sm ring-1 ring-[#dce6e0]" aria-label="Task Register SDM">
    <!-- Toolbar -->
    <div class="border-b border-[#e5ede9] p-4">
      <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div class="flex flex-wrap items-center gap-2">
            <h2 class="text-base font-bold text-[#172b24]">Task Register SDM</h2>
            <span class="rounded-full bg-[#e5f1ec] px-2.5 py-0.5 text-[11px] font-bold text-[#1f5644]">
              {{ povInfo.label }}
            </span>
          </div>
          <p class="mt-0.5 text-xs text-[#5b6f67]">
            Menampilkan <strong class="tabular-nums text-[#245447]">{{ filteredTasks.length }}</strong> dari
            <strong class="tabular-nums">{{ tasks.length }}</strong> tugas
            <span v-if="povInfo.isReadOnly"> · Mode Monitoring (Read-Only)</span>
            <span v-else-if="povInfo.mode === 'pic'"> · Edit status, kendala &amp; lampiran tugas Anda</span>
            <span v-else> · Ubah status, prioritas, atau unggah lampiran langsung pada baris.</span>
          </p>
        </div>

        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="qf in quickFilterOptions"
            :key="qf.id"
            type="button"
            @click="emit('update:quickFilter', qf.id)"
            class="rounded-full px-3 py-1 text-xs font-semibold transition active:scale-95 cursor-pointer"
            :class="
              quickFilter === qf.id
                ? 'bg-[#245447] text-white shadow-xs'
                : 'bg-[#eef3f0] text-[#355046] hover:bg-[#dfeae4]'
            "
          >
            {{ qf.label }}
          </button>
        </div>
      </div>

      <div class="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-6">
        <div class="relative lg:col-span-2">
          <Search class="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#697d75]" />
          <input
            v-model="search"
            type="text"
            placeholder="Cari ID, nama tugas, PIC, atau kendala..."
            class="w-full rounded-xl border border-[#d4e0da] bg-[#fafcfb] py-2 pr-3 pl-9 text-xs text-[#172b24] outline-none focus:border-[#245447] focus:bg-white"
          />
        </div>

        <select
          v-if="povInfo.mode !== 'pic'"
          v-model="filterPic"
          class="rounded-xl border border-[#d4e0da] bg-white px-2.5 py-2 text-xs text-[#172b24] outline-none focus:border-[#245447]"
          aria-label="Filter PIC"
        >
          <option value="">Semua PIC</option>
          <option v-for="pic in distinctPics" :key="pic" :value="pic">{{ pic }}</option>
        </select>
        <div
          v-else
          class="flex items-center rounded-xl border border-[#cde0d7] bg-[#f3f8f5] px-3 py-2 text-xs font-semibold text-[#1f5442]"
        >
          Akun PIC: {{ povInfo.pic }}
        </div>

        <select
          v-model="filterStatus"
          class="rounded-xl border border-[#d4e0da] bg-white px-2.5 py-2 text-xs text-[#172b24] outline-none focus:border-[#245447]"
          aria-label="Filter Status"
        >
          <option value="">Semua Status</option>
          <option v-for="st in TASK_STATUSES" :key="st" :value="st">{{ st }}</option>
        </select>

        <select
          v-model="filterCategory"
          class="rounded-xl border border-[#d4e0da] bg-white px-2.5 py-2 text-xs text-[#172b24] outline-none focus:border-[#245447]"
          aria-label="Filter Kategori"
        >
          <option value="">Semua Kategori</option>
          <option v-for="cat in distinctCategories" :key="cat" :value="cat">{{ cat }}</option>
        </select>

        <div class="flex gap-1.5">
          <select
            v-model="filterSource"
            class="w-full rounded-xl border border-[#d4e0da] bg-white px-2.5 py-2 text-xs text-[#172b24] outline-none focus:border-[#245447]"
            aria-label="Filter Sumber Tugas"
          >
            <option value="">Semua Sumber</option>
            <option v-for="src in TASK_SOURCES" :key="src" :value="src">{{ src }}</option>
          </select>
          <button
            type="button"
            @click="resetFilters"
            title="Reset semua filter"
            class="inline-flex shrink-0 items-center justify-center rounded-xl border border-[#d4e0da] bg-[#f4f8f6] px-2.5 text-[#375449] hover:bg-[#e7f0eb] cursor-pointer"
          >
            <RotateCcw class="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>

    <!-- Mobile Card List (< md) -->
    <TransitionGroup name="list-fade" tag="div" class="divide-y divide-[#e6eeea] md:hidden">
      <div
        v-for="task in filteredTasks"
        :key="`m-${task.id}`"
        class="space-y-2.5 p-3.5 transition-colors"
        :class="getRowClass(task)"
      >
        <div class="flex items-start justify-between gap-2">
          <div class="flex items-start gap-2.5">
            <input
              type="checkbox"
              :checked="task.status === 'Selesai'"
              :disabled="!povInfo.canUpdateProgress"
              @change="emit('toggleComplete', task.id)"
              :aria-label="`Tandai ${task.id} selesai (mobile)`"
              class="mt-0.5 h-4 w-4 rounded border-[#b8cbc2] accent-[#245447] disabled:cursor-not-allowed disabled:opacity-50"
            />
            <div>
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="font-mono text-[11px] font-bold text-[#245447]">{{ task.id }}</span>
                <span
                  class="rounded-full px-2 py-0.5 text-[10px] font-bold"
                  :class="getPriorityClass(task.priority)"
                >
                  {{ task.priority }}
                </span>
                <span
                  class="rounded-full px-2 py-0.5 text-[10px] font-medium"
                  :class="getDaysLeftBadge(task).cls"
                >
                  {{ getDaysLeftBadge(task).text }}
                </span>
              </div>
              <div
                class="mt-1 text-sm font-semibold leading-snug"
                :class="task.status === 'Selesai' ? 'text-[#5b7168] line-through decoration-[#9bb1a7]' : 'text-[#172b24]'"
              >
                {{ task.name }}
              </div>
            </div>
          </div>
        </div>

        <p v-if="task.notes" class="rounded-lg bg-black/4 px-2.5 py-1.5 text-[11px] text-[#4c6259]">
          {{ task.notes }}
        </p>

        <div class="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span
            v-for="pic in task.pics"
            :key="pic"
            class="rounded-full bg-[#e6efeb] px-2 py-0.5 font-semibold text-[#1f483b]"
          >
            {{ pic }}
          </span>
          <span class="rounded-md bg-[#eef4f1] px-2 py-0.5 text-[#3b574c]">{{ task.category }}</span>
          <span class="text-[#5e736b]">· {{ task.source }}</span>
        </div>

        <div class="grid grid-cols-2 gap-2 text-[11px] text-[#40574e] tabular-nums">
          <div>
            <span class="text-[#697d75]">Deadline:</span>
            <strong class="ml-1">{{ formatDateIndo(task.deadline) }}</strong>
          </div>
          <div>
            <span class="text-[#697d75]">Selesai:</span>
            <strong class="ml-1">{{ formatDateIndo(task.completedDate) }}</strong>
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
          <select
            :value="task.status"
            :disabled="!povInfo.canUpdateProgress"
            @change="emit('inlineStatus', task.id, $event.target.value)"
            :aria-label="`Status ${task.id} (mobile)`"
            class="min-w-[150px] flex-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold outline-none disabled:opacity-80"
            :class="getStatusClass(task.status)"
          >
            <option v-for="st in TASK_STATUSES" :key="st" :value="st" class="bg-white text-[#172b24]">
              {{ st }}
            </option>
          </select>

          <div class="flex items-center gap-1">
            <label
              v-if="povInfo.canUpdateProgress"
              class="inline-flex items-center gap-1 rounded-lg border border-[#cadad3] bg-[#f4f9f6] px-2.5 py-1.5 text-[11px] font-semibold text-[#245447] cursor-pointer"
            >
              <Upload class="h-3.5 w-3.5" />
              <span>Upload</span>
              <input type="file" class="hidden" @change="triggerRowUpload(task.id, $event)" />
            </label>
            <button
              type="button"
              @click="emit('detailTask', task)"
              class="rounded-lg p-1.5 text-[#496359] ring-1 ring-[#dce6e0]"
              aria-label="Detail tugas"
            >
              <History class="h-3.5 w-3.5" />
            </button>
            <button
              v-if="povInfo.canUpdateProgress"
              type="button"
              @click="emit('editTask', task)"
              class="rounded-lg p-1.5 text-[#245447] ring-1 ring-[#dce6e0]"
              aria-label="Edit tugas"
            >
              <Pencil class="h-3.5 w-3.5" />
            </button>
            <button
              v-if="povInfo.canDeleteTask"
              type="button"
              @click="emit('deleteTask', task)"
              class="rounded-lg p-1.5 text-[#b83b35] ring-1 ring-[#f3c6c3]"
              aria-label="Hapus tugas"
            >
              <Trash2 class="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div
          v-if="(task.attachmentIds || []).length > 0 || (task.links || []).length > 0"
          class="flex flex-wrap gap-2 pt-0.5"
        >
          <button
            v-for="attId in task.attachmentIds || []"
            :key="attId"
            type="button"
            @click="emit('downloadAttachment', attId)"
            class="inline-flex items-center gap-1 rounded-md bg-[#e5f1ec] px-2 py-1 text-[11px] font-medium text-[#1c5944]"
          >
            <Paperclip class="h-3 w-3" />
            <span class="max-w-[160px] truncate">{{ attachmentsById[attId]?.name || 'Lampiran' }}</span>
          </button>
          <a
            v-for="(link, idx) in task.links || []"
            :key="idx"
            :href="link"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1 rounded-md bg-[#eef4ff] px-2 py-1 text-[11px] font-medium text-[#2f6db5]"
          >
            <ExternalLink class="h-3 w-3" />
            <span>Link {{ idx + 1 }}</span>
          </a>
        </div>
      </div>

      <div v-if="filteredTasks.length === 0" key="empty-mobile" class="px-4 py-8 text-center text-sm text-[#61766e]">
        Tidak ada tugas yang cocok dengan filter saat ini.
      </div>
    </TransitionGroup>

    <!-- Dense Desktop Table (>= md) -->
    <div class="table-scroll hidden overflow-x-auto md:block">
      <table class="w-full min-w-[1160px] border-collapse text-left text-xs">
        <thead>
          <tr class="bg-[#245447] text-white">
            <th class="w-10 px-3 py-2.5 text-center font-semibold">Selesai</th>
            <th class="w-24 px-3 py-2.5 font-semibold">ID</th>
            <th class="min-w-[270px] px-3 py-2.5 font-semibold">Nama Tugas &amp; Keterangan</th>
            <th class="w-36 px-3 py-2.5 font-semibold">Kategori</th>
            <th class="w-24 px-3 py-2.5 font-semibold">Prioritas</th>
            <th class="w-36 px-3 py-2.5 font-semibold">PIC</th>
            <th class="w-28 px-3 py-2.5 font-semibold">Deadline</th>
            <th class="w-24 px-3 py-2.5 font-semibold">Sisa Hari</th>
            <th class="w-40 px-3 py-2.5 font-semibold">Status</th>
            <th class="w-28 px-3 py-2.5 font-semibold">Tgl. Selesai</th>
            <th class="w-44 px-3 py-2.5 font-semibold">Lampiran / Bukti</th>
            <th class="w-28 px-3 py-2.5 text-right font-semibold">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[#e6eeea]">
          <tr
            v-for="task in filteredTasks"
            :key="task.id"
            class="transition-colors"
            :class="getRowClass(task)"
          >
            <td class="px-3 py-2.5 text-center align-top">
              <input
                type="checkbox"
                :checked="task.status === 'Selesai'"
                :disabled="!povInfo.canUpdateProgress"
                @change="emit('toggleComplete', task.id)"
                :aria-label="`Tandai ${task.id} selesai`"
                class="mt-1 h-4 w-4 rounded border-[#b8cbc2] accent-[#245447] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              />
            </td>

            <td class="px-3 py-2.5 align-top font-mono text-[11px] font-bold text-[#245447]">
              {{ task.id }}
              <div class="mt-0.5 font-sans text-[10px] font-normal text-[#637870]">
                {{ task.source }}
              </div>
            </td>

            <td class="px-3 py-2.5 align-top">
              <div
                class="font-semibold leading-snug"
                :class="task.status === 'Selesai' ? 'text-[#5b7168] line-through decoration-[#9bb1a7]' : 'text-[#172b24]'"
              >
                {{ task.name }}
              </div>
              <p v-if="task.notes" class="mt-1 text-[11px] leading-snug text-[#5b6f67]">
                {{ task.notes }}
              </p>
            </td>

            <td class="px-3 py-2.5 align-top">
              <span class="inline-block rounded-md bg-[#eef4f1] px-2 py-1 text-[11px] font-medium text-[#2c4a3f]">
                {{ task.category || 'Administrasi SDM' }}
              </span>
            </td>

            <td class="px-3 py-2.5 align-top">
              <select
                :value="task.priority"
                :disabled="!povInfo.canEditFullTask"
                @change="emit('inlinePriority', task.id, $event.target.value)"
                :aria-label="`Prioritas ${task.id}`"
                class="w-full rounded-lg px-2 py-1 text-[11px] font-bold outline-none disabled:cursor-not-allowed disabled:opacity-80 cursor-pointer"
                :class="getPriorityClass(task.priority)"
              >
                <option v-for="p in TASK_PRIORITIES" :key="p" :value="p" class="bg-white text-[#172b24]">
                  {{ p }}
                </option>
              </select>
            </td>

            <td class="px-3 py-2.5 align-top">
              <div class="flex flex-wrap gap-1">
                <span
                  v-for="pic in task.pics"
                  :key="pic"
                  class="inline-flex items-center rounded-full bg-[#e6efeb] px-2 py-0.5 text-[11px] font-semibold text-[#1f483b]"
                >
                  {{ pic }}
                </span>
              </div>
            </td>

            <td class="px-3 py-2.5 align-top whitespace-nowrap tabular-nums text-[#273d35]">
              {{ formatDateIndo(task.deadline) }}
            </td>

            <td class="px-3 py-2.5 align-top whitespace-nowrap tabular-nums">
              <span
                class="inline-block rounded-full px-2 py-0.5 text-[11px] font-medium"
                :class="getDaysLeftBadge(task).cls"
              >
                {{ getDaysLeftBadge(task).text }}
              </span>
            </td>

            <td class="px-3 py-2.5 align-top">
              <select
                :value="task.status"
                :disabled="!povInfo.canUpdateProgress"
                @change="emit('inlineStatus', task.id, $event.target.value)"
                :aria-label="`Status ${task.id}`"
                class="w-full rounded-lg border px-2 py-1 text-[11px] font-semibold outline-none disabled:cursor-not-allowed disabled:opacity-80 cursor-pointer"
                :class="getStatusClass(task.status)"
              >
                <option v-for="st in TASK_STATUSES" :key="st" :value="st" class="bg-white text-[#172b24]">
                  {{ st }}
                </option>
              </select>
            </td>

            <td class="px-3 py-2.5 align-top whitespace-nowrap tabular-nums text-[#41574f]">
              {{ formatDateIndo(task.completedDate) }}
            </td>

            <td class="px-3 py-2.5 align-top">
              <div class="flex flex-col gap-1">
                <label
                  v-if="povInfo.canUpdateProgress"
                  class="inline-flex w-fit items-center gap-1 rounded-lg border border-[#cadad3] bg-[#f4f9f6] px-2 py-1 text-[11px] font-semibold text-[#245447] transition hover:bg-[#e5f1ec] cursor-pointer"
                >
                  <Upload class="h-3 w-3" />
                  <span>Upload</span>
                  <input
                    type="file"
                    class="hidden"
                    @change="triggerRowUpload(task.id, $event)"
                  />
                </label>

                <button
                  v-for="attId in task.attachmentIds || []"
                  :key="attId"
                  type="button"
                  @click="emit('downloadAttachment', attId)"
                  class="inline-flex items-center gap-1 text-left text-[11px] font-medium text-[#1c5944] hover:underline cursor-pointer"
                >
                  <Paperclip class="h-3 w-3 shrink-0" />
                  <span class="max-w-[140px] truncate">{{ attachmentsById[attId]?.name || 'Lampiran' }}</span>
                </button>

                <a
                  v-for="(link, idx) in task.links || []"
                  :key="idx"
                  :href="link"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-1 text-[11px] font-medium text-[#2f6db5] hover:underline"
                >
                  <ExternalLink class="h-3 w-3 shrink-0" />
                  <span class="max-w-[130px] truncate">Link {{ idx + 1 }}</span>
                </a>
              </div>
            </td>

            <td class="px-3 py-2.5 align-top text-right">
              <div class="inline-flex items-center justify-end gap-1">
                <button
                  type="button"
                  @click="emit('detailTask', task)"
                  title="Detail & Riwayat Audit"
                  class="rounded-lg p-1.5 text-[#496359] transition hover:bg-[#e4efe9] hover:text-[#172b24] cursor-pointer"
                >
                  <History class="h-3.5 w-3.5" />
                </button>
                <button
                  v-if="povInfo.canUpdateProgress"
                  type="button"
                  @click="emit('editTask', task)"
                  :title="povInfo.canEditFullTask ? 'Edit Tugas' : 'Update Progres & Kendala'"
                  class="rounded-lg p-1.5 text-[#245447] transition hover:bg-[#e4efe9] cursor-pointer"
                >
                  <Pencil class="h-3.5 w-3.5" />
                </button>
                <button
                  v-if="povInfo.canDeleteTask"
                  type="button"
                  @click="emit('deleteTask', task)"
                  title="Hapus Tugas"
                  class="rounded-lg p-1.5 text-[#b83b35] transition hover:bg-[#ffe7e5] cursor-pointer"
                >
                  <Trash2 class="h-3.5 w-3.5" />
                </button>
              </div>
            </td>
          </tr>

          <tr v-if="filteredTasks.length === 0">
            <td colspan="12" class="px-6 py-10 text-center text-sm text-[#61766e]">
              Tidak ada tugas yang cocok dengan filter saat ini.
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
