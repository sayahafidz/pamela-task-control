<script setup>
import { computed } from 'vue';
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
  ArcElement,
} from 'chart.js';
import { Bar, Doughnut } from 'vue-chartjs';
import { getCalendarHeaderParts } from '../utils/dateUtils.js';

ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale, ArcElement);

const props = defineProps({
  metrics: { type: Object, required: true },
  referenceTodayStr: { type: String, required: true },
  povInfo: { type: Object, required: true },
});

const emit = defineEmits(['quickFilter']);

const calendar = computed(() => getCalendarHeaderParts(props.referenceTodayStr));

const priorityChartData = computed(() => ({
  labels: ['Urgent', 'High', 'Med', 'Low'],
  datasets: [
    {
      label: 'Jumlah Tugas',
      data: [
        props.metrics.priorityCounts.Urgent,
        props.metrics.priorityCounts.High,
        props.metrics.priorityCounts.Med,
        props.metrics.priorityCounts.Low,
      ],
      backgroundColor: ['#b83b35', '#e2b23b', '#2f6db5', '#3d8b5a'],
      borderRadius: 6,
      maxBarThickness: 32,
    },
  ],
}));

const priorityChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: { precision: 0, font: { size: 10 } },
      grid: { color: '#edf2ef' },
    },
    x: {
      ticks: { font: { size: 11 } },
      grid: { display: false },
    },
  },
};

const assigneeChartData = computed(() => {
  const top = props.metrics.byAssignee.slice(0, 8);
  return {
    labels: top.map((a) => a.pic),
    datasets: [
      {
        label: 'Tugas',
        data: top.map((a) => a.count),
        backgroundColor: '#245447',
        borderRadius: 5,
        barThickness: 13,
      },
    ],
  };
});

const assigneeChartOptions = {
  indexAxis: 'y',
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
  },
  scales: {
    x: {
      beginAtZero: true,
      ticks: { precision: 0, font: { size: 10 } },
      grid: { color: '#edf2ef' },
    },
    y: {
      ticks: { font: { size: 11 } },
      grid: { display: false },
    },
  },
};

const categoryPalette = [
  '#245447',
  '#3e886e',
  '#c89b3c',
  '#2f6db5',
  '#b83b35',
  '#70469c',
  '#d97724',
  '#5a7c70',
];

const categoryChartData = computed(() => ({
  labels: props.metrics.byCategory.map((c) => c.category),
  datasets: [
    {
      data: props.metrics.byCategory.map((c) => c.count),
      backgroundColor: props.metrics.byCategory.map(
        (_, i) => categoryPalette[i % categoryPalette.length]
      ),
      borderWidth: 2,
      borderColor: '#ffffff',
    },
  ],
}));

const categoryChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: '56%',
  plugins: {
    legend: {
      position: 'bottom',
      labels: {
        boxWidth: 9,
        boxHeight: 9,
        font: { size: 10 },
        padding: 6,
      },
    },
  },
};
</script>

<template>
  <section class="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-12" aria-label="Ringkasan Dashboard KPI">
    <!-- Card 1: Today's Date + Total Tugas + Cohort On-Time KPI -->
    <div class="flex flex-col justify-between gap-2.5 rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-[#dce6e0] xl:col-span-2">
      <div class="rounded-xl bg-[#f5f8f6] px-3 py-2.5 text-center ring-1 ring-[#e3ece7]">
        <div class="text-[11px] font-semibold tracking-wide text-[#516860] uppercase">Hari Ini</div>
        <div class="mt-0.5 text-sm font-semibold text-[#1d3a30] capitalize">{{ calendar.monthName }} {{ calendar.year }}</div>
        <div class="text-xs font-medium text-[#b83b35] capitalize">{{ calendar.weekdayName }}</div>
        <div class="mt-0.5 text-3xl font-extrabold leading-none text-[#172b24] tabular-nums">{{ calendar.dayNumber }}</div>
      </div>

      <div class="grid grid-cols-2 gap-2 xl:grid-cols-1">
        <button
          type="button"
          @click="emit('quickFilter', 'all')"
          class="rounded-xl bg-[#245447] px-3 py-2.5 text-center text-white transition hover:bg-[#1b4338] cursor-pointer"
        >
          <div class="text-[11px] font-medium text-[#cde0d8]">
            {{ povInfo.mode === 'pic' ? `Tugas ${povInfo.pic}` : 'Total Tugas' }}
          </div>
          <div class="mt-0.5 text-2xl font-extrabold tabular-nums">{{ metrics.totalTasks }}</div>
        </button>

        <div class="rounded-xl bg-[#e5f1ec] px-3 py-2 text-center ring-1 ring-[#c6dfd4]">
          <div class="text-[11px] font-semibold text-[#1d5442]">Selesai Tepat Waktu</div>
          <div class="mt-0.5 text-xl font-extrabold text-[#164032] tabular-nums">
            {{ metrics.onTimeRatePercent === null ? 'N/A' : `${metrics.onTimeRatePercent}%` }}
          </div>
          <div class="text-[10px] text-[#45675b] tabular-nums">
            {{ metrics.cohortOnTimeCount }} / {{ metrics.cohortDueCount }} jatuh tempo
          </div>
        </div>
      </div>
    </div>

    <!-- Card 2: Tasks by Priority -->
    <div class="flex flex-col rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-[#dce6e0] xl:col-span-2">
      <div class="mb-2 flex items-center justify-between">
        <h2 class="text-xs font-bold text-[#245447]">Tugas per Prioritas</h2>
      </div>
      <div class="relative min-h-[175px] flex-1">
        <Bar :data="priorityChartData" :options="priorityChartOptions" />
      </div>
    </div>

    <!-- Card 3: Tasks Status Summary + Progress Bar -->
    <div class="flex flex-col justify-between rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-[#dce6e0] xl:col-span-3">
      <div>
        <h2 class="text-xs font-bold text-[#245447]">Status Pekerjaan</h2>
        <div class="mt-2 grid grid-cols-3 gap-1.5">
          <button
            type="button"
            @click="emit('quickFilter', 'due-today')"
            class="rounded-lg bg-[#e5f1ec] px-2 py-1.5 text-left transition hover:bg-[#d5e9e1] cursor-pointer"
          >
            <div class="text-[10px] font-semibold text-[#295747]">Hari Ini</div>
            <div class="text-base font-bold text-[#173f33] tabular-nums">{{ metrics.dueTodayCount }}</div>
          </button>
          <button
            type="button"
            @click="emit('quickFilter', 'h1')"
            class="rounded-lg bg-[#fff7dc] px-2 py-1.5 text-left ring-1 ring-[#f2dc91] transition hover:bg-[#ffefc0] cursor-pointer"
          >
            <div class="text-[10px] font-semibold text-[#87620d]">Besok (H-1)</div>
            <div class="text-base font-bold text-[#785408] tabular-nums">{{ metrics.h1Count }}</div>
          </button>
          <button
            type="button"
            @click="emit('quickFilter', 'overdue')"
            class="rounded-lg bg-[#ffeae8] px-2 py-1.5 text-left ring-1 ring-[#f5c0bc] transition hover:bg-[#ffdad7] cursor-pointer"
          >
            <div class="text-[10px] font-semibold text-[#9c2a24]">Terlambat</div>
            <div class="text-base font-bold text-[#9c2a24] tabular-nums">{{ metrics.overdueCount }}</div>
          </button>
        </div>

        <div class="mt-2 grid grid-cols-2 gap-1.5 text-center sm:grid-cols-4">
          <div class="rounded-lg bg-[#f3f6f4] px-1.5 py-2">
            <div class="text-[10px] text-[#5c7068]">Belum</div>
            <div class="text-sm font-bold text-[#172b24] tabular-nums">{{ metrics.statusCounts['Belum Mulai'] }}</div>
          </div>
          <div class="rounded-lg bg-[#edf4ff] px-1.5 py-2">
            <div class="text-[10px] text-[#285d98]">Proses</div>
            <div class="text-sm font-bold text-[#1f4977] tabular-nums">{{ metrics.statusCounts['Dalam Proses'] }}</div>
          </div>
          <div class="rounded-lg bg-[#f4effc] px-1.5 py-2">
            <div class="text-[10px] text-[#6d4599]">Menunggu</div>
            <div class="text-sm font-bold text-[#55327b] tabular-nums">{{ metrics.statusCounts['Menunggu Pihak Lain'] }}</div>
          </div>
          <div class="rounded-lg bg-[#e2f3ea] px-1.5 py-2">
            <div class="text-[10px] text-[#1e6448]">Selesai</div>
            <div class="text-sm font-bold text-[#174b3a] tabular-nums">{{ metrics.statusCounts.Selesai }}</div>
          </div>
        </div>
      </div>

      <div class="mt-3 border-t border-[#ebf1ee] pt-2.5">
        <div class="flex items-center justify-between text-xs">
          <span class="font-semibold text-[#2d4a3f] tabular-nums">
            {{ metrics.completedCount }} Selesai dari {{ metrics.totalTasks }} Tugas
          </span>
          <span class="font-bold text-[#245447] tabular-nums">
            {{ metrics.completionRatePercent === null ? 'N/A' : `${metrics.completionRatePercent}%` }}
          </span>
        </div>
        <div class="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#e6eeea]">
          <div
            class="h-full rounded-full bg-gradient-to-r from-[#245447] to-[#3f9174] transition-all duration-300"
            :style="{ width: `${metrics.completionRatePercent || 0}%` }"
          ></div>
        </div>
        <div class="mt-2 flex items-center justify-between text-[11px] text-[#5b6f67] tabular-nums">
          <span>Tepat Waktu: <strong class="text-[#1f674b]">{{ metrics.completedOnTimeCount }}</strong></span>
          <span>Selesai Terlambat: <strong class="text-[#b83b35]">{{ metrics.completedLateCount }}</strong></span>
        </div>
      </div>
    </div>

    <!-- Card 4: Tasks by Assignee (PIC) -->
    <div class="flex flex-col rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-[#dce6e0] xl:col-span-3">
      <div class="mb-2 flex items-center justify-between">
        <h2 class="text-xs font-bold text-[#245447]">Beban Tugas per PIC</h2>
        <span class="text-[10px] text-[#687b73]">Top {{ Math.min(metrics.byAssignee.length, 8) }} PIC</span>
      </div>
      <div class="relative min-h-[175px] flex-1">
        <Bar :data="assigneeChartData" :options="assigneeChartOptions" />
      </div>
    </div>

    <!-- Card 5: Tasks by Category -->
    <div class="flex flex-col rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-[#dce6e0] md:col-span-2 xl:col-span-2">
      <div class="mb-2 flex items-center justify-between">
        <h2 class="text-xs font-bold text-[#245447]">Tugas per Kategori</h2>
      </div>
      <div class="relative min-h-[210px] flex-1">
        <Doughnut :data="categoryChartData" :options="categoryChartOptions" />
      </div>
    </div>
  </section>
</template>
