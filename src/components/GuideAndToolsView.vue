<script setup>
import { ref } from 'vue';
import {
  FileSpreadsheet,
  Download,
  Upload,
  RotateCcw,
  Save,
  BookOpen,
  ShieldCheck,
  Users,
} from 'lucide-vue-next';

defineProps({
  totalTasks: { type: Number, required: true },
  referenceTodayStr: { type: String, required: true },
  povInfo: { type: Object, required: true },
  currentUser: { type: Object, required: true },
  accountsRoster: { type: Array, required: true },
});

const emit = defineEmits([
  'exportExcel',
  'importExcel',
  'exportJson',
  'importJson',
  'requestReset',
]);

const importMode = ref('replace');

function onExcelChosen(event) {
  const file = event.target.files?.[0];
  if (file) {
    emit('importExcel', file, importMode.value);
  }
  event.target.value = '';
}

function onJsonChosen(event) {
  const file = event.target.files?.[0];
  if (file) {
    emit('importJson', file);
  }
  event.target.value = '';
}
</script>

<template>
  <div class="space-y-5">
    <!-- Data Tools Card -->
    <section class="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#dce6e0]">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5ede9] pb-3">
        <div>
          <h2 class="text-base font-bold text-[#172b24]">Manajemen Data Excel &amp; Sinkronisasi Cloud</h2>
          <p class="text-xs text-[#5b6f67]">
            Data tugas dan lampiran tersinkronisasi otomatis secara <strong>real-time via Supabase Cloud</strong> untuk seluruh akun dan perangkat (laptop maupun HP). Export/Import Excel &amp; JSON tetap tersedia untuk cadangan.
          </p>
        </div>
        <span class="rounded-full bg-[#e5f1ec] px-3 py-1 text-xs font-bold text-[#1d5442] tabular-nums">
          {{ totalTasks }} Tugas Aktif
        </span>
      </div>

      <div class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <!-- Export / Import Excel -->
        <div class="flex flex-col justify-between rounded-xl bg-[#f7faf8] p-4 ring-1 ring-[#dde7e2]">
          <div>
            <div class="flex items-center gap-2 font-bold text-[#245447]">
              <FileSpreadsheet class="h-4 w-4" />
              <span class="text-sm">Sinkronisasi Excel (.xlsx)</span>
            </div>
            <p class="mt-1 text-xs leading-relaxed text-[#586e66]">
              Kompatibel dengan format sheet <code>Task Register SDM</code> dari workbook <em>PAMELA_TASK_CONTROL_KPI_Cards</em>.
            </p>
            <div class="mt-3 flex items-center gap-3 text-xs text-[#2c473d]">
              <label class="inline-flex items-center gap-1 cursor-pointer">
                <input v-model="importMode" type="radio" value="replace" class="accent-[#245447]" />
                <span>Ganti semua</span>
              </label>
              <label class="inline-flex items-center gap-1 cursor-pointer">
                <input v-model="importMode" type="radio" value="merge" class="accent-[#245447]" />
                <span>Gabung by ID</span>
              </label>
            </div>
          </div>

          <div class="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              @click="emit('exportExcel')"
              class="inline-flex items-center gap-1.5 rounded-xl bg-[#245447] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#193d33] cursor-pointer"
            >
              <Download class="h-3.5 w-3.5" />
              <span>Export .xlsx</span>
            </button>
            <label
              v-if="povInfo.canManageData"
              class="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-[#245447] ring-1 ring-[#c8d8d0] hover:bg-[#eef5f1] cursor-pointer"
            >
              <Upload class="h-3.5 w-3.5" />
              <span>Import .xlsx</span>
              <input type="file" accept=".xlsx" class="hidden" @change="onExcelChosen" />
            </label>
          </div>
        </div>

        <!-- JSON Backup -->
        <div class="flex flex-col justify-between rounded-xl bg-[#f7faf8] p-4 ring-1 ring-[#dde7e2]">
          <div>
            <div class="flex items-center gap-2 font-bold text-[#245447]">
              <Save class="h-4 w-4" />
              <span class="text-sm">Backup &amp; Pulihkan JSON</span>
            </div>
            <p class="mt-1 text-xs leading-relaxed text-[#586e66]">
              Simpan salinan JSON sebelum berpindah perangkat atau membersihkan cache browser.
            </p>
          </div>

          <div class="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              @click="emit('exportJson')"
              class="inline-flex items-center gap-1.5 rounded-xl bg-[#245447] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#193d33] cursor-pointer"
            >
              <Download class="h-3.5 w-3.5" />
              <span>Unduh JSON</span>
            </button>
            <label
              v-if="povInfo.canManageData"
              class="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-[#245447] ring-1 ring-[#c8d8d0] hover:bg-[#eef5f1] cursor-pointer"
            >
              <Upload class="h-3.5 w-3.5" />
              <span>Pulihkan JSON</span>
              <input type="file" accept=".json" class="hidden" @change="onJsonChosen" />
            </label>
          </div>
        </div>

        <!-- Reset to Seed -->
        <div class="flex flex-col justify-between rounded-xl bg-[#fff8f7] p-4 ring-1 ring-[#f2d2cf]">
          <div>
            <div class="flex items-center gap-2 font-bold text-[#9c2a24]">
              <RotateCcw class="h-4 w-4" />
              <span class="text-sm">Reset ke Data Awal Excel</span>
            </div>
            <p class="mt-1 text-xs leading-relaxed text-[#6b4845]">
              Mengembalikan 47 data awal gabungan (<code>SDM-001</code> s.d. <code>SDM-047</code>) di database cloud.
            </p>
          </div>

          <div class="mt-4">
            <button
              v-if="povInfo.canManageData"
              type="button"
              @click="emit('requestReset')"
              class="inline-flex items-center gap-1.5 rounded-xl bg-[#b83b35] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#9c2e29] cursor-pointer"
            >
              <RotateCcw class="h-3.5 w-3.5" />
              <span>Reset Data Awal</span>
            </button>
            <span v-else class="text-[11px] font-medium text-[#7d5552]">
              Khusus POV APK / Asisten.
            </span>
          </div>
        </div>
      </div>
    </section>

    <!-- APK Account Roster Reference -->
    <section
      v-if="currentUser.mode === 'apk'"
      class="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#dce6e0]"
    >
      <div class="flex items-center gap-2 border-b border-[#e5ede9] pb-3">
        <Users class="h-4 w-4 text-[#245447]" />
        <div>
          <h3 class="text-sm font-bold text-[#172b24]">Daftar Username &amp; PIN Awal Akun SDM (Khusus APK)</h3>
          <p class="text-xs text-[#5b6f67]">Bagikan username dan PIN ini kepada masing-masing personil untuk login besok.</p>
        </div>
      </div>
      <div class="table-scroll mt-3 overflow-x-auto">
        <table class="w-full min-w-[560px] border-collapse text-left text-xs">
          <thead>
            <tr class="bg-[#245447] text-white">
              <th class="px-3 py-2 font-semibold">Nama / Akun</th>
              <th class="px-3 py-2 font-semibold">Peran</th>
              <th class="px-3 py-2 font-semibold">Username</th>
              <th class="px-3 py-2 font-semibold">PIN Awal</th>
              <th class="px-3 py-2 font-semibold">Hak Akses</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#e6eeea]">
            <tr v-for="acc in accountsRoster" :key="acc.username" class="hover:bg-[#f6faf8]">
              <td class="px-3 py-2 font-bold text-[#172b24]">{{ acc.displayName }}</td>
              <td class="px-3 py-2 text-[#3a554b]">{{ acc.roleTitle }}</td>
              <td class="px-3 py-2 font-mono font-bold text-[#245447]">{{ acc.username }}</td>
              <td class="px-3 py-2 font-mono font-semibold text-[#172b24]">{{ acc.defaultPin }}</td>
              <td class="px-3 py-2 text-[#4e655d]">
                <span v-if="acc.mode === 'apk'">All Access (Tambah, Edit, Hapus, Kelola Data)</span>
                <span v-else-if="acc.mode === 'manajer'">View Only</span>
                <span v-else>Tambah Tugas, Ganti Judul, Atur Progres, Upload Dokumen (Tanpa Hapus)</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Panduan & Rumus KPI -->
    <section class="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <div class="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#dce6e0]">
        <div class="flex items-center gap-2 border-b border-[#e5ede9] pb-3">
          <BookOpen class="h-4 w-4 text-[#245447]" />
          <h3 class="text-sm font-bold text-[#172b24]">Panduan Operasional &amp; Aturan Deadline</h3>
        </div>
        <ul class="mt-3 space-y-2.5 text-xs leading-relaxed text-[#354c43]">
          <li>
            <strong>1. Status Manual (4 Pilihan):</strong> <code>Belum Mulai</code>, <code>Dalam Proses</code>, <code>Menunggu Pihak Lain</code>, dan <code>Selesai</code>. Status terlambat dihitung otomatis oleh sistem.
          </li>
          <li>
            <strong>2. Aturan Warna &amp; Deadline (Asia/Jakarta):</strong>
            <span class="inline-block rounded bg-[#ffe6e4] px-1.5 py-0.5 font-semibold text-[#9c2a24]">Merah (Terlambat)</span> jika <code>Deadline &lt; Hari Ini</code> dan belum selesai.
            <span class="inline-block rounded bg-[#fff3c7] px-1.5 py-0.5 font-semibold text-[#845d08]">Kuning (H-1)</span> jika <code>Deadline = Besok</code> dan belum selesai. Tugas dengan deadline hari ini belum dihitung terlambat.
          </li>
          <li>
            <strong>3. Definisi Final KPI Tepat Waktu (%):</strong>
            Penyebut adalah seluruh tugas yang deadlinenya sudah lewat (<code>&lt; {{ referenceTodayStr }}</code>), apa pun statusnya. Pembilang adalah subset tugas yang selesai pada atau sebelum deadline. Tugas yang belum selesai setelah deadline ikut menurunkan KPI, dan nilainya tidak pernah melebihi 100%.
          </li>
          <li>
            <strong>4. Tanggal Selesai Otomatis:</strong> Mengubah status menjadi <code>Selesai</code> otomatis mengisi tanggal selesai hari ini jika masih kosong, serta mencatat perubahan di riwayat audit tugas.
          </li>
        </ul>
      </div>

      <div class="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#dce6e0]">
        <div class="flex items-center gap-2 border-b border-[#e5ede9] pb-3">
          <ShieldCheck class="h-4 w-4 text-[#245447]" />
          <h3 class="text-sm font-bold text-[#172b24]">Ringkasan Inovasi (5 Why &amp; SMART Pilot SDM)</h3>
        </div>
        <div class="mt-3 space-y-2.5 text-xs leading-relaxed text-[#354c43]">
          <p>
            <strong>Masalah Prioritas (USG Skor 26):</strong> Keterlambatan PIC dalam menyelesaikan tugas sesuai tenggat waktu akibat pemantauan yang belum konsisten dan pencatatan terpisah.
          </p>
          <p>
            <strong>Akar Penyebab (5 Why):</strong> Belum tersedianya sistem monitoring digital terpusat dan terstandar untuk mengendalikan progres, tenggat waktu, serta evaluasi tindak lanjut pekerjaan Bagian Personalia/SDM Kebun Gunung Pamela.
          </p>
          <div class="rounded-xl bg-[#f4f8f6] p-3 ring-1 ring-[#dce7e1]">
            <div class="font-bold text-[#245447]">Target Pilot 4 Minggu (SMART):</div>
            <ul class="mt-1 list-disc space-y-1 pl-4">
              <li><strong>Kelengkapan Data:</strong> Minimal 90% tugas tercatat memiliki PIC dan deadline jelas.</li>
              <li><strong>Kepatuhan Update:</strong> Minimal 80% tugas aktif diperbarui progres dan kendalanya sesuai jadwal.</li>
              <li><strong>Dampak Kinerja:</strong> Persentase selesai tepat waktu meningkat dan keterlambatan menurun dibanding baseline.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
