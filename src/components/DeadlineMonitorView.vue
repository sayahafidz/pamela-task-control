<script setup>
import { computed } from 'vue';
import { AlertTriangle, Clock, CalendarCheck, CheckCircle2, Pencil } from 'lucide-vue-next';
import { diffDays, formatDateIndo, getDeadlineState } from '../utils/dateUtils.js';

const props = defineProps({
  tasks: { type: Array, required: true },
  referenceTodayStr: { type: String, required: true },
  povInfo: { type: Object, required: true },
});

const emit = defineEmits(['markComplete', 'editTask']);

const overdueTasks = computed(() =>
  props.tasks
    .filter((t) => getDeadlineState(t, props.referenceTodayStr) === 'overdue')
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
);

const h1Tasks = computed(() =>
  props.tasks
    .filter((t) => getDeadlineState(t, props.referenceTodayStr) === 'due-soon')
    .sort((a, b) => a.id.localeCompare(b.id))
);

const dueTodayTasks = computed(() =>
  props.tasks
    .filter((t) => getDeadlineState(t, props.referenceTodayStr) === 'due-today')
    .sort((a, b) => a.id.localeCompare(b.id))
);

const missingDateCompleted = computed(() =>
  props.tasks.filter((t) => getDeadlineState(t, props.referenceTodayStr) === 'completed-nodate')
);
</script>

<template>
  <div class="space-y-5">
    <!-- Overdue Panel -->
    <section class="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#f2c9c6]">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#f7e2e0] pb-3">
        <div class="flex items-center gap-2">
          <div class="flex h-8 w-8 items-center justify-center rounded-xl bg-[#ffe6e4] text-[#b83b35]">
            <AlertTriangle class="h-4 w-4" />
          </div>
          <div>
            <h2 class="text-sm font-bold text-[#8d241f]">Tugas Terlambat (Overdue — Perlu Tindak Lanjut Segera)</h2>
            <p class="text-xs text-[#6e4a47]">Deadline telah lewat (&lt; {{ formatDateIndo(referenceTodayStr) }}) dan status belum Selesai.</p>
          </div>
        </div>
        <span class="rounded-full bg-[#b83b35] px-3 py-1 text-xs font-bold text-white tabular-nums">
          {{ overdueTasks.length }} Tugas
        </span>
      </div>

      <TransitionGroup v-if="overdueTasks.length > 0" name="list-fade" tag="div" class="mt-3 space-y-2.5">
        <div
          v-for="task in overdueTasks"
          :key="task.id"
          class="card-interactive flex flex-col justify-between gap-3 rounded-xl bg-[#fff4f3] p-3.5 ring-1 ring-[#f4cfcc] sm:flex-row sm:items-center"
        >
          <div class="space-y-1">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-mono text-xs font-bold text-[#9e2923]">{{ task.id }}</span>
              <span class="rounded-full bg-[#ffdcd9] px-2 py-0.5 text-[11px] font-bold text-[#8d241f] tabular-nums">
                Terlambat {{ Math.abs(diffDays(referenceTodayStr, task.deadline) || 0) }} hari
              </span>
              <span class="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-[#2d4a3f] ring-1 ring-[#dde6e1]">
                {{ (task.pics || []).join(', ') }}
              </span>
              <span class="text-[11px] text-[#6d4e4b]">Status: <strong>{{ task.status }}</strong></span>
            </div>
            <div class="text-sm font-semibold text-[#172b24]">{{ task.name }}</div>
            <div class="text-xs text-[#634845]">
              Deadline: <strong>{{ formatDateIndo(task.deadline) }}</strong>
              <span v-if="task.notes"> · Kendala: {{ task.notes }}</span>
            </div>
          </div>

          <div v-if="povInfo.canUpdateProgress" class="flex shrink-0 gap-2">
            <button
              type="button"
              @click="emit('editTask', task)"
              class="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-[#245447] ring-1 ring-[#ccd9d2] hover:bg-[#f2f7f4] cursor-pointer"
            >
              <Pencil class="h-3.5 w-3.5" />
              <span>Update Kendala</span>
            </button>
            <button
              type="button"
              @click="emit('markComplete', task.id)"
              class="inline-flex items-center gap-1 rounded-xl bg-[#245447] px-3 py-2 text-xs font-bold text-white hover:bg-[#193d33] cursor-pointer"
            >
              <CheckCircle2 class="h-3.5 w-3.5" />
              <span>Tandai Selesai</span>
            </button>
          </div>
        </div>
      </TransitionGroup>
      <p v-else class="mt-4 text-xs font-medium text-[#2c634d]">
        Tidak ada tugas aktif yang melewati deadline. Kerja bagus!
      </p>
    </section>

    <div class="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <!-- H-1 Tomorrow Panel -->
      <section class="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#f2df9e]">
        <div class="flex items-center justify-between border-b border-[#f7edc6] pb-3">
          <div class="flex items-center gap-2">
            <div class="flex h-8 w-8 items-center justify-center rounded-xl bg-[#fff3c7] text-[#9b6e0b]">
              <Clock class="h-4 w-4" />
            </div>
            <div>
              <h2 class="text-sm font-bold text-[#785408]">Peringatan H-1 (Deadline Besok)</h2>
              <p class="text-xs text-[#6e5d33]">Segera koordinasikan penyelesaian sebelum jatuh tempo.</p>
            </div>
          </div>
          <span class="rounded-full bg-[#e2b23b] px-3 py-1 text-xs font-bold text-[#2b1f04] tabular-nums">
            {{ h1Tasks.length }}
          </span>
        </div>

        <div v-if="h1Tasks.length > 0" class="mt-3 space-y-2.5">
          <div
            v-for="task in h1Tasks"
            :key="task.id"
            class="flex flex-col justify-between gap-2.5 rounded-xl bg-[#fff9e5] p-3 ring-1 ring-[#f3e1a1] sm:flex-row sm:items-center"
          >
            <div>
              <div class="flex items-center gap-2 text-xs">
                <span class="font-mono font-bold text-[#7c5809]">{{ task.id }}</span>
                <span class="font-semibold text-[#172b24]">{{ (task.pics || []).join(', ') }}</span>
              </div>
              <div class="mt-0.5 text-xs font-semibold text-[#172b24]">{{ task.name }}</div>
            </div>
            <button
              v-if="povInfo.canUpdateProgress"
              type="button"
              @click="emit('editTask', task)"
              class="shrink-0 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-[#245447] ring-1 ring-[#d3ded8] cursor-pointer"
            >
              Review
            </button>
          </div>
        </div>
        <p v-else class="mt-4 text-xs text-[#5d6f67]">Tidak ada tugas dengan deadline besok (H-1).</p>
      </section>

      <!-- Due Today Panel -->
      <section class="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#cbe0d7]">
        <div class="flex items-center justify-between border-b border-[#e3efe9] pb-3">
          <div class="flex items-center gap-2">
            <div class="flex h-8 w-8 items-center justify-center rounded-xl bg-[#e5f1ec] text-[#245447]">
              <CalendarCheck class="h-4 w-4" />
            </div>
            <div>
              <h2 class="text-sm font-bold text-[#1d4639]">Jatuh Tempo Hari Ini</h2>
              <p class="text-xs text-[#576d65]">Belum dihitung terlambat (overdue dimulai H+1 setelah deadline).</p>
            </div>
          </div>
          <span class="rounded-full bg-[#245447] px-3 py-1 text-xs font-bold text-white tabular-nums">
            {{ dueTodayTasks.length }}
          </span>
        </div>

        <div v-if="dueTodayTasks.length > 0" class="mt-3 space-y-2.5">
          <div
            v-for="task in dueTodayTasks"
            :key="task.id"
            class="flex flex-col justify-between gap-2.5 rounded-xl bg-[#f3f8f5] p-3 ring-1 ring-[#d4e5dd] sm:flex-row sm:items-center"
          >
            <div>
              <div class="flex items-center gap-2 text-xs">
                <span class="font-mono font-bold text-[#245447]">{{ task.id }}</span>
                <span class="font-semibold text-[#172b24]">{{ (task.pics || []).join(', ') }}</span>
              </div>
              <div class="mt-0.5 text-xs font-semibold text-[#172b24]">{{ task.name }}</div>
            </div>
            <button
              v-if="povInfo.canUpdateProgress"
              type="button"
              @click="emit('markComplete', task.id)"
              class="shrink-0 rounded-lg bg-[#245447] px-2.5 py-1.5 text-xs font-bold text-white cursor-pointer"
            >
              Selesai
            </button>
          </div>
        </div>
        <p v-else class="mt-4 text-xs text-[#5d6f67]">Tidak ada tugas dengan deadline tepat hari ini.</p>
      </section>
    </div>

    <!-- Data Hygiene: Selesai without Completed Date -->
    <section
      v-if="missingDateCompleted.length > 0"
      class="rounded-2xl bg-[#fbf8ee] p-4 shadow-sm ring-1 ring-[#ecdba2]"
    >
      <h3 class="text-xs font-bold text-[#6e520a]">
        Perlu Kelengkapan Tanggal Selesai ({{ missingDateCompleted.length }} tugas)
      </h3>
      <p class="mt-0.5 text-xs text-[#735c20]">
        Tugas berstatus <strong>Selesai</strong> berikut belum memiliki Tanggal Selesai sehingga belum terhitung sebagai tepat waktu pada cohort KPI:
      </p>
      <div class="mt-2.5 flex flex-wrap gap-2">
        <button
          v-for="task in missingDateCompleted"
          :key="task.id"
          type="button"
          @click="emit('editTask', task)"
          class="rounded-xl bg-white px-3 py-1.5 text-left text-xs font-semibold text-[#172b24] ring-1 ring-[#e2ce8b] hover:bg-[#fff9e5] cursor-pointer"
        >
          {{ task.id }} · {{ task.name }} ({{ (task.pics || []).join(', ') }})
        </button>
      </div>
    </section>
  </div>
</template>
