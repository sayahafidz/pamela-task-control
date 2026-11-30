<script setup>
import { computed } from 'vue';
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
} from 'chart.js';
import { Line } from 'vue-chartjs';
import { Trophy, Award, Info } from 'lucide-vue-next';

ChartJS.register(Title, Tooltip, Legend, LineElement, PointElement, CategoryScale, LinearScale);

const props = defineProps({
  ranking: { type: Array, required: true },
  weeklyTrend: { type: Array, required: true },
  availableMonths: { type: Array, required: true },
  rankingMonth: { type: String, default: '' },
  povInfo: { type: Object, required: true },
});

const emit = defineEmits(['update:rankingMonth']);

const trendChartData = computed(() => ({
  labels: props.weeklyTrend.map((w) => w.week),
  datasets: [
    {
      label: 'Selesai Tepat Waktu',
      data: props.weeklyTrend.map((w) => w.onTime),
      borderColor: '#245447',
      backgroundColor: '#245447',
      tension: 0.25,
      borderWidth: 2.5,
      pointRadius: 4,
    },
    {
      label: 'Terlambat / Overdue',
      data: props.weeklyTrend.map((w) => w.lateOrOverdue),
      borderColor: '#b83b35',
      backgroundColor: '#b83b35',
      tension: 0.25,
      borderWidth: 2.5,
      pointRadius: 4,
    },
  ],
}));

const trendChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: 'bottom', labels: { font: { size: 11 } } },
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: { precision: 0, font: { size: 11 } },
      grid: { color: '#edf2ef' },
    },
    x: {
      ticks: { font: { size: 11 } },
      grid: { display: false },
    },
  },
};
</script>

<template>
  <div class="space-y-5">
    <section class="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#dce6e0]">
      <div class="flex flex-col gap-3 border-b border-[#e5ede9] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex items-center gap-2.5">
          <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fbf3df] text-[#9b6e0b] ring-1 ring-[#edd58d]">
            <Trophy class="h-5 w-5" />
          </div>
          <div>
            <h2 class="text-base font-bold text-[#172b24]">Ranking Evaluasi Ketepatan Waktu PIC</h2>
            <p class="text-xs text-[#5b6f67]">
              Menggunakan definisi KPI cohort final: tugas tepat waktu dibagi seluruh tugas PIC yang telah melewati deadline.
            </p>
          </div>
        </div>

        <label class="flex items-center gap-2 text-xs font-semibold text-[#314b41]">
          <span>Periode Deadline:</span>
          <select
            :value="rankingMonth"
            @change="emit('update:rankingMonth', $event.target.value)"
            class="rounded-xl border border-[#cfddd6] bg-white px-3 py-1.5 text-xs outline-none focus:border-[#245447]"
          >
            <option value="">Semua Periode</option>
            <option v-for="m in availableMonths" :key="m" :value="m">{{ m }}</option>
          </select>
        </label>
      </div>

      <div class="mt-3 flex items-start gap-2 rounded-xl bg-[#f3f8f5] px-3.5 py-2.5 text-xs text-[#285042] ring-1 ring-[#d6e7df]">
        <Info class="mt-0.5 h-4 w-4 shrink-0 text-[#245447]" />
        <span>
          Urutan peringkat: <strong>Jumlah Tepat Waktu</strong> → <strong>On-Time Rate % (Cohort)</strong> → <strong>Total Tugas</strong>.
          Gunakan sebagai bahan pertimbangan reward setelah APK meninjau kompleksitas, mutu bukti, dan kendala eksternal. Tugas multi-PIC dihitung untuk masing-masing PIC terkait.
        </span>
      </div>

      <!-- Mobile Ranking Cards (< md) -->
      <TransitionGroup name="list-fade" tag="div" class="mt-4 space-y-2.5 md:hidden">
        <div
          v-for="(row, idx) in ranking"
          :key="`m-${row.pic}`"
          class="card-interactive rounded-xl p-3.5 ring-1"
          :class="
            povInfo.mode === 'krani' && povInfo.pic === row.pic
              ? 'bg-[#e6f3ec] ring-[#245447]/40'
              : idx === 0
              ? 'bg-[#fcfaf2] ring-[#ead38e]'
              : 'bg-[#fafcfb] ring-[#dce6e0]'
          "
        >
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span
                class="inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-extrabold tabular-nums"
                :class="
                  idx === 0
                    ? 'bg-[#e7b93c] text-[#2a1e04]'
                    : idx === 1
                    ? 'bg-[#d9e2de] text-[#1f372f]'
                    : idx === 2
                    ? 'bg-[#d89c6a] text-[#2c1705]'
                    : 'bg-[#eef3f0] text-[#566b63]'
                "
              >
                {{ idx + 1 }}
              </span>
              <span class="text-sm font-bold text-[#172b24]">{{ row.pic }}</span>
              <span class="rounded-md bg-[#eef4f1] px-1.5 py-0.5 text-[10px] font-semibold text-[#315447]">
                {{ row.roleTitle }}
              </span>
              <span
                v-if="povInfo.mode === 'krani' && povInfo.pic === row.pic"
                class="rounded-full bg-[#245447] px-2 py-0.5 text-[10px] font-bold text-white"
              >
                POV Aktif
              </span>
            </div>
            <span
              class="rounded-full px-2.5 py-0.5 text-xs font-extrabold tabular-nums"
              :class="
                row.onTimeRate === null
                  ? 'bg-[#eef2f0] text-[#5c7068]'
                  : row.onTimeRate >= 85
                  ? 'bg-[#dff2e7] text-[#1a5d42]'
                  : row.onTimeRate >= 65
                  ? 'bg-[#fff3c7] text-[#845d08]'
                  : 'bg-[#ffe6e4] text-[#9c2a24]'
              "
            >
              {{ row.onTimeRate === null ? 'N/A' : `${row.onTimeRate}%` }}
            </span>
          </div>
          <div class="mt-2.5 grid grid-cols-4 gap-1.5 text-center text-[11px] tabular-nums">
            <div class="rounded-lg bg-white/80 py-1.5">
              <div class="text-[10px] text-[#60746c]">Total</div>
              <div class="font-bold">{{ row.total }}</div>
            </div>
            <div class="rounded-lg bg-white/80 py-1.5">
              <div class="text-[10px] text-[#60746c]">Tepat</div>
              <div class="font-bold text-[#1f674b]">{{ row.onTime }}</div>
            </div>
            <div class="rounded-lg bg-white/80 py-1.5">
              <div class="text-[10px] text-[#60746c]">Telat</div>
              <div class="font-bold text-[#b83b35]">{{ row.completedLate }}</div>
            </div>
            <div class="rounded-lg bg-white/80 py-1.5">
              <div class="text-[10px] text-[#60746c]">Overdue</div>
              <div class="font-bold text-[#b83b35]">{{ row.overdueActive }}</div>
            </div>
          </div>
        </div>
      </TransitionGroup>

      <!-- Desktop Ranking Table (>= md) -->
      <div class="table-scroll mt-4 hidden overflow-x-auto md:block">
        <table class="w-full min-w-[780px] border-collapse text-left text-xs">
          <thead>
            <tr class="bg-[#245447] text-white">
              <th class="w-16 px-3 py-2.5 text-center font-semibold">Peringkat</th>
              <th class="px-3 py-2.5 font-semibold">Nama PIC</th>
              <th class="px-3 py-2.5 text-center font-semibold">Total Tugas</th>
              <th class="px-3 py-2.5 text-center font-semibold">Cohort Jatuh Tempo</th>
              <th class="px-3 py-2.5 text-center font-semibold">Selesai Tepat Waktu</th>
              <th class="px-3 py-2.5 text-center font-semibold">Selesai Terlambat</th>
              <th class="px-3 py-2.5 text-center font-semibold">Aktif Overdue</th>
              <th class="px-3 py-2.5 text-right font-semibold">On-Time Rate (Cohort)</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#e6eeea]">
            <tr
              v-for="(row, idx) in ranking"
              :key="row.pic"
              class="hover:bg-[#f6faf8]"
              :class="
                povInfo.mode === 'krani' && povInfo.pic === row.pic
                  ? 'bg-[#e6f3ec] ring-1 ring-inset ring-[#245447]/35'
                  : idx === 0
                  ? 'bg-[#fcfaf2]'
                  : 'bg-white'
              "
            >
              <td class="px-3 py-3 text-center font-bold tabular-nums">
                <span
                  v-if="idx < 3"
                  class="inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-extrabold"
                  :class="
                    idx === 0
                      ? 'bg-[#e7b93c] text-[#2a1e04]'
                      : idx === 1
                      ? 'bg-[#d9e2de] text-[#1f372f]'
                      : 'bg-[#d89c6a] text-[#2c1705]'
                  "
                >
                  {{ idx + 1 }}
                </span>
                <span v-else class="text-[#566b63]">{{ idx + 1 }}</span>
              </td>
              <td class="px-3 py-3 font-bold text-[#172b24]">
                <div class="flex items-center gap-1.5">
                  <Award v-if="idx === 0" class="h-4 w-4 text-[#c89b3c]" />
                  <span>{{ row.pic }}</span>
                  <span class="rounded-md bg-[#eef4f1] px-1.5 py-0.5 text-[10px] font-semibold text-[#315447]">
                    {{ row.roleTitle }}
                  </span>
                  <span
                    v-if="povInfo.mode === 'krani' && povInfo.pic === row.pic"
                    class="rounded-full bg-[#245447] px-2 py-0.5 text-[10px] font-bold text-white"
                  >
                    POV Aktif
                  </span>
                </div>
              </td>
              <td class="px-3 py-3 text-center font-semibold tabular-nums">{{ row.total }}</td>
              <td class="px-3 py-3 text-center tabular-nums text-[#4f655d]">{{ row.cohortDue }}</td>
              <td class="px-3 py-3 text-center font-bold text-[#1f674b] tabular-nums">{{ row.onTime }}</td>
              <td class="px-3 py-3 text-center font-semibold text-[#b83b35] tabular-nums">{{ row.completedLate }}</td>
              <td class="px-3 py-3 text-center font-semibold tabular-nums" :class="row.overdueActive > 0 ? 'text-[#b83b35]' : 'text-[#5b7168]'">
                {{ row.overdueActive }}
              </td>
              <td class="px-3 py-3 text-right font-extrabold tabular-nums">
                <span
                  class="rounded-full px-2.5 py-1 text-xs"
                  :class="
                    row.onTimeRate === null
                      ? 'bg-[#eef2f0] text-[#5c7068]'
                      : row.onTimeRate >= 85
                      ? 'bg-[#dff2e7] text-[#1a5d42]'
                      : row.onTimeRate >= 65
                      ? 'bg-[#fff3c7] text-[#845d08]'
                      : 'bg-[#ffe6e4] text-[#9c2a24]'
                  "
                >
                  {{ row.onTimeRate === null ? 'N/A' : `${row.onTimeRate}%` }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Weekly Cohort Trend Chart -->
    <section class="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#dce6e0]">
      <h3 class="text-sm font-bold text-[#245447]">Tren Mingguan Ketepatan Waktu vs Keterlambatan (Berdasarkan Minggu Deadline)</h3>
      <p class="mt-0.5 text-xs text-[#5b6f67]">Menampilkan cohort tugas yang deadlinenya sudah lewat per minggu mulai Senin.</p>
      <div class="relative mt-4 h-64">
        <Line :data="trendChartData" :options="trendChartOptions" />
      </div>
    </section>
  </div>
</template>
