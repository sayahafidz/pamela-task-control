<script setup>
defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: 'Konfirmasi' },
  message: { type: String, default: '' },
  confirmText: { type: String, default: 'Ya, Lanjutkan' },
  danger: { type: Boolean, default: false },
});

const emit = defineEmits(['confirm', 'cancel']);
</script>

<template>
  <Transition name="modal-pop">
    <div
      v-if="open"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
    >
      <div class="modal-panel w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl ring-1 ring-[#d7e3dd]">
        <h3 class="text-base font-bold text-[#172b24]">{{ title }}</h3>
        <p class="mt-2 text-sm leading-relaxed text-[#4f645c]">{{ message }}</p>
        <div class="mt-5 flex justify-end gap-2">
          <button
            type="button"
            @click="emit('cancel')"
            class="rounded-xl bg-[#eef3f0] px-4 py-2 text-xs font-semibold text-[#2b443b] transition hover:bg-[#e1ebe6] active:scale-95 cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            @click="emit('confirm')"
            class="rounded-xl px-4 py-2 text-xs font-bold text-white transition active:scale-95 cursor-pointer"
            :class="danger ? 'bg-[#b83b35] hover:bg-[#9c2e29]' : 'bg-[#245447] hover:bg-[#193d33]'"
          >
            {{ confirmText }}
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>
