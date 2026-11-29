<script setup>
import { CheckCircle2, Info, AlertCircle, X } from 'lucide-vue-next';

defineProps({
  toasts: { type: Array, required: true },
});

const emit = defineEmits(['dismiss']);
</script>

<template>
  <TransitionGroup
    name="toast-slide"
    tag="div"
    class="pointer-events-none fixed right-4 bottom-4 z-50 flex max-w-sm flex-col gap-2"
    aria-live="polite"
  >
    <div
      v-for="toast in toasts"
      :key="toast.id"
      class="pointer-events-auto flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-medium shadow-lg ring-1"
      :class="
        toast.type === 'error'
          ? 'bg-[#fff2f1] text-[#8d241f] ring-[#f3bfbc]'
          : toast.type === 'info'
          ? 'bg-[#f1f6f4] text-[#1d4538] ring-[#c5dbd2]'
          : 'bg-[#173c31] text-white ring-[#245447]'
      "
    >
      <AlertCircle v-if="toast.type === 'error'" class="mt-0.5 h-4 w-4 shrink-0" />
      <Info v-else-if="toast.type === 'info'" class="mt-0.5 h-4 w-4 shrink-0" />
      <CheckCircle2 v-else class="mt-0.5 h-4 w-4 shrink-0 text-[#86e0be]" />
      <span class="flex-1 leading-relaxed">{{ toast.message }}</span>
      <button
        type="button"
        @click="emit('dismiss', toast.id)"
        class="opacity-70 hover:opacity-100 active:scale-90 cursor-pointer"
        aria-label="Tutup notifikasi"
      >
        <X class="h-3.5 w-3.5" />
      </button>
    </div>
  </TransitionGroup>
</template>
