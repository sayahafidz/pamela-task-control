<script setup>
import { reactive, ref, watch } from 'vue';
import { X, Upload, Paperclip, Trash2 } from 'lucide-vue-next';
import {
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_SOURCES,
  TASK_STATUSES,
} from '../utils/kpiEngine.js';

const props = defineProps({
  open: { type: Boolean, default: false },
  editingTask: { type: Object, default: null },
  distinctPics: { type: Array, required: true },
  attachmentsById: { type: Object, required: true },
  referenceTodayStr: { type: String, required: true },
  povInfo: { type: Object, required: true },
});

const emit = defineEmits(['close', 'save', 'removeAttachment']);

const form = reactive({
  name: '',
  picsText: '',
  source: 'Pekerjaan rutin',
  category: 'Administrasi SDM',
  priority: 'Med',
  deadline: '',
  status: 'Belum Mulai',
  completedDate: '',
  linksText: '',
  notes: '',
  apkQualityNote: '',
});

const pendingFiles = ref([]);
const formError = ref('');

watch(
  () => [props.open, props.editingTask],
  () => {
    formError.value = '';
    pendingFiles.value = [];
    if (props.editingTask) {
      form.name = props.editingTask.name || '';
      form.picsText = (props.editingTask.pics || []).join(', ');
      form.source = props.editingTask.source || 'Pekerjaan rutin';
      form.category = props.editingTask.category || 'Administrasi SDM';
      form.priority = props.editingTask.priority || 'Med';
      form.deadline = props.editingTask.deadline || '';
      form.status = props.editingTask.status || 'Belum Mulai';
      form.completedDate = props.editingTask.completedDate || '';
      form.linksText = (props.editingTask.links || []).join('\n');
      form.notes = props.editingTask.notes || '';
      form.apkQualityNote = props.editingTask.apkQualityNote || '';
    } else {
      form.name = '';
      form.picsText = '';
      form.source = 'Pekerjaan rutin';
      form.category = 'Administrasi SDM';
      form.priority = 'Med';
      form.deadline = props.referenceTodayStr;
      form.status = 'Belum Mulai';
      form.completedDate = '';
      form.linksText = '';
      form.notes = '';
      form.apkQualityNote = '';
    }
  },
  { immediate: true }
);

function togglePicChip(picName) {
  const current = form.picsText
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const idx = current.indexOf(picName);
  if (idx >= 0) {
    current.splice(idx, 1);
  } else {
    current.push(picName);
  }
  form.picsText = current.join(', ');
}

function handleFileSelect(event) {
  const files = Array.from(event.target.files || []);
  pendingFiles.value = [...pendingFiles.value, ...files];
  event.target.value = '';
}

function removePendingFile(idx) {
  pendingFiles.value.splice(idx, 1);
}

function submitForm() {
  formError.value = '';
  if (!form.name.trim() || !form.picsText.trim() || !form.deadline) {
    formError.value = 'Nama tugas, minimal satu PIC, dan tanggal deadline wajib diisi.';
    return;
  }

  emit('save', {
    id: props.editingTask?.id || null,
    payload: {
      name: form.name,
      pics: form.picsText,
      source: form.source,
      category: form.category,
      priority: form.priority,
      deadline: form.deadline,
      status: form.status,
      completedDate: form.completedDate,
      links: form.linksText,
      notes: form.notes,
      apkQualityNote: form.apkQualityNote,
    },
    files: pendingFiles.value,
  });
}
</script>

<template>
  <Transition name="modal-pop">
    <div
      v-if="open"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
    >
      <div class="modal-panel max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl ring-1 ring-[#d7e3dd]">
      <div class="flex items-center justify-between border-b border-[#e5ede9] bg-[#f7faf8] px-5 py-4">
        <div>
          <h3 class="text-base font-bold text-[#172b24]">
            {{ editingTask ? `Edit Tugas · ${editingTask.id}` : 'Tambah Tugas Baru' }}
          </h3>
          <p class="text-xs text-[#5d7169]">
            Lampiran lama akan tetap dipertahankan saat mengedit tugas.
          </p>
        </div>
        <button
          type="button"
          @click="emit('close')"
          class="rounded-lg p-1.5 text-[#5b7168] hover:bg-[#e5eee9] cursor-pointer"
          aria-label="Tutup form"
        >
          <X class="h-4 w-4" />
        </button>
      </div>

      <form @submit.prevent="submitForm" class="space-y-4 p-5 text-xs">
        <div
          v-if="formError"
          class="rounded-xl bg-[#fff0ef] px-3.5 py-2.5 text-xs font-semibold text-[#a22e28] ring-1 ring-[#f3c3bf]"
        >
          {{ formError }}
        </div>

        <div
          v-if="!povInfo.canEditFullTask && editingTask"
          class="rounded-xl bg-[#eef6f2] px-3.5 py-2.5 text-xs text-[#1d5442] ring-1 ring-[#c5ded3]"
        >
          <strong>Mode {{ povInfo.label }}:</strong> Anda dapat memperbarui <strong>Status</strong>, <strong>Kendala</strong>, <strong>Link Drive</strong>, dan <strong>Lampiran</strong>. Nama tugas, PIC, dan deadline dikunci agar data KPI tetap terjaga.
        </div>

        <div>
          <label class="block font-semibold text-[#314b41]">Nama Tugas *</label>
          <input
            v-model="form.name"
            type="text"
            required
            :disabled="!povInfo.canEditFullTask"
            placeholder="Contoh: Validasi data KPI karyawan pelaksana..."
            class="mt-1.5 w-full rounded-xl border border-[#cfddd6] px-3 py-2 text-sm text-[#172b24] outline-none disabled:bg-[#f3f6f4] disabled:text-[#5c7068] focus:border-[#245447]"
          />
        </div>

        <div>
          <label class="block font-semibold text-[#314b41]">PIC (pisahkan koma jika lebih dari satu) *</label>
          <input
            v-model="form.picsText"
            type="text"
            required
            :disabled="!povInfo.canEditFullTask"
            placeholder="Contoh: Sutrisman, Lesmajar"
            class="mt-1.5 w-full rounded-xl border border-[#cfddd6] px-3 py-2 text-xs text-[#172b24] outline-none disabled:bg-[#f3f6f4] disabled:text-[#5c7068] focus:border-[#245447]"
          />
          <div v-if="povInfo.canEditFullTask" class="mt-2 flex flex-wrap gap-1.5">
            <button
              v-for="pic in distinctPics"
              :key="pic"
              type="button"
              @click="togglePicChip(pic)"
              class="rounded-full px-2.5 py-0.5 text-[11px] font-medium transition cursor-pointer"
              :class="
                form.picsText.split(',').map((s) => s.trim()).includes(pic)
                  ? 'bg-[#245447] text-white'
                  : 'bg-[#eef4f1] text-[#355146] hover:bg-[#dfebe5]'
              "
            >
              + {{ pic }}
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label class="block font-semibold text-[#314b41]">Sumber Tugas</label>
            <select
              v-model="form.source"
              :disabled="!povInfo.canEditFullTask"
              class="mt-1.5 w-full rounded-xl border border-[#cfddd6] bg-white px-2.5 py-2 text-xs outline-none disabled:bg-[#f3f6f4] focus:border-[#245447]"
            >
              <option v-for="s in TASK_SOURCES" :key="s" :value="s">{{ s }}</option>
            </select>
          </div>

          <div>
            <label class="block font-semibold text-[#314b41]">Kategori</label>
            <select
              v-model="form.category"
              :disabled="!povInfo.canEditFullTask"
              class="mt-1.5 w-full rounded-xl border border-[#cfddd6] bg-white px-2.5 py-2 text-xs outline-none disabled:bg-[#f3f6f4] focus:border-[#245447]"
            >
              <option v-for="c in TASK_CATEGORIES" :key="c" :value="c">{{ c }}</option>
            </select>
          </div>

          <div>
            <label class="block font-semibold text-[#314b41]">Prioritas</label>
            <select
              v-model="form.priority"
              :disabled="!povInfo.canEditFullTask"
              class="mt-1.5 w-full rounded-xl border border-[#cfddd6] bg-white px-2.5 py-2 text-xs outline-none disabled:bg-[#f3f6f4] focus:border-[#245447]"
            >
              <option v-for="p in TASK_PRIORITIES" :key="p" :value="p">{{ p }}</option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label class="block font-semibold text-[#314b41]">Deadline *</label>
            <input
              v-model="form.deadline"
              type="date"
              required
              :disabled="!povInfo.canEditFullTask"
              class="mt-1.5 w-full rounded-xl border border-[#cfddd6] px-3 py-2 text-xs outline-none disabled:bg-[#f3f6f4] focus:border-[#245447]"
            />
          </div>

          <div>
            <label class="block font-semibold text-[#314b41]">Status</label>
            <select
              v-model="form.status"
              class="mt-1.5 w-full rounded-xl border border-[#cfddd6] bg-white px-2.5 py-2 text-xs outline-none focus:border-[#245447]"
            >
              <option v-for="st in TASK_STATUSES" :key="st" :value="st">{{ st }}</option>
            </select>
          </div>

          <div>
            <label class="block font-semibold text-[#314b41]">Tanggal Selesai (opsional)</label>
            <input
              v-model="form.completedDate"
              type="date"
              :disabled="!povInfo.canEditFullTask"
              class="mt-1.5 w-full rounded-xl border border-[#cfddd6] px-3 py-2 text-xs outline-none disabled:bg-[#f3f6f4] focus:border-[#245447]"
            />
          </div>
        </div>

        <div>
          <label class="block font-semibold text-[#314b41]">Kendala / Keterangan</label>
          <textarea
            v-model="form.notes"
            rows="2"
            placeholder="Catat hambatan koordinasi, progres, atau tindak lanjut berikutnya..."
            class="mt-1.5 w-full rounded-xl border border-[#cfddd6] px-3 py-2 text-xs outline-none focus:border-[#245447]"
          ></textarea>
        </div>

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label class="block font-semibold text-[#314b41]">Link Google Drive / URL Eksternal (1 per baris)</label>
            <textarea
              v-model="form.linksText"
              rows="2"
              placeholder="https://drive.google.com/..."
              class="mt-1.5 w-full rounded-xl border border-[#cfddd6] px-3 py-2 text-xs outline-none focus:border-[#245447]"
            ></textarea>
          </div>

          <div v-if="povInfo.canEditFullTask">
            <label class="block font-semibold text-[#314b41]">Catatan Review / Kualitas APK (opsional)</label>
            <textarea
              v-model="form.apkQualityNote"
              rows="2"
              placeholder="Catatan bobot kesulitan atau verifikasi hasil untuk evaluasi reward..."
              class="mt-1.5 w-full rounded-xl border border-[#cfddd6] px-3 py-2 text-xs outline-none focus:border-[#245447]"
            ></textarea>
          </div>
        </div>

        <div class="rounded-xl border border-dashed border-[#bdd0c7] bg-[#f7faf8] p-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span class="font-semibold text-[#245447]">Upload Lampiran Lokal (PDF, Gambar, Office · maks 10 MB)</span>
              <p class="text-[11px] text-[#61766e]">Disimpan aman di IndexedDB browser tanpa perlu server.</p>
            </div>
            <label class="inline-flex items-center gap-1.5 rounded-lg bg-[#245447] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#193d33] cursor-pointer">
              <Upload class="h-3.5 w-3.5" />
              <span>Pilih File</span>
              <input type="file" multiple class="hidden" @change="handleFileSelect" />
            </label>
          </div>

          <div v-if="(editingTask?.attachmentIds || []).length > 0" class="mt-2.5 space-y-1">
            <div class="text-[11px] font-semibold text-[#476157]">Lampiran Tersimpan:</div>
            <div
              v-for="attId in editingTask.attachmentIds"
              :key="attId"
              class="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5 ring-1 ring-[#dce6e0]"
            >
              <span class="flex items-center gap-1.5 text-[11px] text-[#172b24]">
                <Paperclip class="h-3 w-3 text-[#245447]" />
                {{ attachmentsById[attId]?.name || attId }}
              </span>
              <button
                type="button"
                @click="emit('removeAttachment', editingTask.id, attId)"
                class="text-[#b83b35] hover:underline cursor-pointer"
              >
                <Trash2 class="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div v-if="pendingFiles.length > 0" class="mt-2.5 space-y-1">
            <div class="text-[11px] font-semibold text-[#476157]">Siap Diunggah:</div>
            <div
              v-for="(f, i) in pendingFiles"
              :key="i"
              class="flex items-center justify-between rounded-lg bg-[#e5f1ec] px-2.5 py-1.5 text-[11px] text-[#174b3a]"
            >
              <span>{{ f.name }} ({{ Math.round(f.size / 1024) }} KB)</span>
              <button type="button" @click="removePendingFile(i)" class="font-bold text-[#9d2d28] cursor-pointer">
                Hapus
              </button>
            </div>
          </div>
        </div>

        <div class="flex justify-end gap-2 border-t border-[#e5ede9] pt-3">
          <button
            type="button"
            @click="emit('close')"
            class="rounded-xl bg-[#eef3f0] px-4 py-2 text-xs font-semibold text-[#2d483e] hover:bg-[#e0ebe5] cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            class="rounded-xl bg-[#245447] px-5 py-2 text-xs font-bold text-white hover:bg-[#193d33] cursor-pointer"
          >
            Simpan Tugas
          </button>
        </div>
      </form>
    </div>
  </div>
  </Transition>
</template>
