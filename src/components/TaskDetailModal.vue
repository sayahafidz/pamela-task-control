<script setup>
import { X, Paperclip, ExternalLink, Clock } from 'lucide-vue-next';
import { formatDateIndo } from '../utils/dateUtils.js';

defineProps({
  task: { type: Object, default: null },
  attachmentsById: { type: Object, required: true },
  povInfo: { type: Object, required: true },
});

const emit = defineEmits(['close', 'downloadAttachment', 'editTask']);
</script>

<template>
  <Transition name="modal-pop">
    <div
      v-if="task"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
    >
      <div class="modal-panel max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl ring-1 ring-[#d7e3dd]">
      <div class="flex items-center justify-between border-b border-[#e5ede9] bg-[#f7faf8] px-5 py-4">
        <div>
          <span class="font-mono text-xs font-bold text-[#245447]">{{ task.id }}</span>
          <h3 class="mt-0.5 text-base font-bold text-[#172b24]">{{ task.name }}</h3>
        </div>
        <button
          type="button"
          @click="emit('close')"
          class="rounded-lg p-1.5 text-[#5b7168] hover:bg-[#e5eee9] cursor-pointer"
          aria-label="Tutup detail"
        >
          <X class="h-4 w-4" />
        </button>
      </div>

      <div class="space-y-4 p-5 text-xs">
        <div class="grid grid-cols-1 gap-3 rounded-xl bg-[#f6faf8] p-3.5 ring-1 ring-[#e2ece7] sm:grid-cols-2">
          <div>
            <span class="text-[#5e736b]">PIC</span>
            <div class="mt-0.5 font-semibold text-[#172b24]">{{ (task.pics || []).join(', ') || '—' }}</div>
          </div>
          <div>
            <span class="text-[#5e736b]">Sumber &amp; Kategori</span>
            <div class="mt-0.5 font-semibold text-[#172b24]">{{ task.source }} · {{ task.category }}</div>
          </div>
          <div>
            <span class="text-[#5e736b]">Deadline</span>
            <div class="mt-0.5 font-semibold text-[#172b24]">{{ formatDateIndo(task.deadline) }}</div>
          </div>
          <div>
            <span class="text-[#5e736b]">Status / Tgl. Selesai</span>
            <div class="mt-0.5 font-semibold text-[#172b24]">
              {{ task.status }} ({{ formatDateIndo(task.completedDate) }})
            </div>
          </div>
        </div>

        <div v-if="task.notes">
          <div class="font-semibold text-[#314b41]">Kendala / Keterangan</div>
          <p class="mt-1 rounded-xl bg-[#fafcfb] p-3 text-[#2a4239] ring-1 ring-[#e5ede9]">{{ task.notes }}</p>
        </div>

        <div v-if="task.apkQualityNote">
          <div class="font-semibold text-[#314b41]">Catatan Review APK</div>
          <p class="mt-1 rounded-xl bg-[#fbf8ee] p-3 text-[#5a4510] ring-1 ring-[#efe2b5]">{{ task.apkQualityNote }}</p>
        </div>

        <div>
          <div class="font-semibold text-[#314b41]">Lampiran &amp; Tautan Bukti</div>
          <div class="mt-1.5 flex flex-wrap gap-2">
            <button
              v-for="attId in task.attachmentIds || []"
              :key="attId"
              type="button"
              @click="emit('downloadAttachment', attId)"
              class="inline-flex items-center gap-1.5 rounded-lg bg-[#e5f1ec] px-3 py-1.5 font-semibold text-[#1a523e] hover:bg-[#d5e9e1] cursor-pointer"
            >
              <Paperclip class="h-3.5 w-3.5" />
              <span>{{ attachmentsById[attId]?.name || attId }}</span>
            </button>
            <a
              v-for="(link, idx) in task.links || []"
              :key="idx"
              :href="link"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1.5 rounded-lg bg-[#eef4ff] px-3 py-1.5 font-semibold text-[#245796] hover:bg-[#dfebff]"
            >
              <ExternalLink class="h-3.5 w-3.5" />
              <span>Buka Link {{ idx + 1 }}</span>
            </a>
            <span
              v-if="(task.attachmentIds || []).length === 0 && (task.links || []).length === 0"
              class="text-[#697d75]"
            >
              Belum ada lampiran atau tautan bukti.
            </span>
          </div>
        </div>

        <div>
          <div class="flex items-center gap-1.5 font-semibold text-[#314b41]">
            <Clock class="h-3.5 w-3.5 text-[#245447]" />
            <span>Riwayat Perubahan (Audit Trail)</span>
          </div>
          <div v-if="(task.history || []).length > 0" class="mt-2 space-y-1.5">
            <div
              v-for="(item, idx) in task.history"
              :key="idx"
              class="rounded-lg bg-[#f8fbf9] px-3 py-2 ring-1 ring-[#e6eeea]"
            >
              <div class="flex justify-between text-[11px] text-[#5e736b]">
                <strong class="text-[#245447]">{{ item.field }}</strong>
                <span class="tabular-nums">{{ item.at }}</span>
              </div>
              <div class="mt-0.5 text-[11px] text-[#283f37]">
                <span v-if="item.oldValue">{{ item.oldValue }} → </span>
                <strong>{{ item.newValue }}</strong>
              </div>
            </div>
          </div>
          <p v-else class="mt-1 text-[#697d75]">Belum ada perubahan tercatat sejak data dimuat.</p>
        </div>

        <div class="flex justify-end gap-2 border-t border-[#e5ede9] pt-3">
          <button
            v-if="povInfo.canUpdateProgress"
            type="button"
            @click="emit('editTask', task); emit('close')"
            class="rounded-xl bg-[#245447] px-4 py-2 text-xs font-bold text-white hover:bg-[#193d33] cursor-pointer"
          >
            {{ povInfo.canEditFullTask ? 'Edit Tugas' : 'Update Progres' }}
          </button>
          <button
            type="button"
            @click="emit('close')"
            class="rounded-xl bg-[#eef3f0] px-4 py-2 text-xs font-semibold text-[#2b453b] hover:bg-[#dfe9e4] active:scale-95 cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  </div>
  </Transition>
</template>
