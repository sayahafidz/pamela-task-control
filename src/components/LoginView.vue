<script setup>
import { ref } from 'vue';
import { Lock, User, Eye, EyeOff, LogIn, ChevronDown, Info } from 'lucide-vue-next';

const props = defineProps({
  accountsRoster: { type: Array, required: true },
});

const emit = defineEmits(['login']);

const username = ref('');
const pin = ref('');
const showPin = ref(false);
const errorMsg = ref('');
const showRoster = ref(false);

function handleSubmit() {
  errorMsg.value = '';
  const result = emit('login', {
    username: username.value,
    pin: pin.value,
    onError: (msg) => {
      errorMsg.value = msg;
    },
  });
  return result;
}

function selectUsernameHint(uname) {
  username.value = uname;
  errorMsg.value = '';
}
</script>

<template>
  <div class="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-[#132f27] via-[#1c463a] to-[#245447] p-4">
    <div class="animate-card-enter w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl ring-1 ring-white/20 sm:p-8">
      <div class="flex items-center gap-3">
        <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#245447] text-lg font-extrabold text-[#e8c670] shadow-sm">
          PT
        </div>
        <div>
          <h1 class="text-xl font-extrabold tracking-tight text-[#16372e]">PAMELA TASK CONTROL</h1>
          <p class="text-xs font-medium text-[#536c62]">
            Monitoring Pekerjaan SDM · Kebun Gunung Pamela
          </p>
        </div>
      </div>

      <form @submit.prevent="handleSubmit" class="mt-6 space-y-4">
        <div
          v-if="errorMsg"
          class="rounded-xl bg-[#fff0ef] px-3.5 py-2.5 text-xs font-semibold text-[#a22e28] ring-1 ring-[#f3c3bf]"
          role="alert"
        >
          {{ errorMsg }}
        </div>

        <div>
          <label for="login-username" class="block text-xs font-bold text-[#2b473d]">Username</label>
          <div class="relative mt-1.5">
            <User class="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-[#697d75]" />
            <input
              id="login-username"
              v-model="username"
              type="text"
              autocomplete="username"
              required
              placeholder="Contoh: apk, zul, yogi, jengger"
              class="w-full rounded-xl border border-[#cfddd6] bg-[#fafcfb] py-2.5 pr-3.5 pl-10 text-sm text-[#172b24] outline-none focus:border-[#245447] focus:bg-white"
            />
          </div>
        </div>

        <div>
          <label for="login-pin" class="block text-xs font-bold text-[#2b473d]">PIN Akses</label>
          <div class="relative mt-1.5">
            <Lock class="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-[#697d75]" />
            <input
              id="login-pin"
              v-model="pin"
              :type="showPin ? 'text' : 'password'"
              autocomplete="current-password"
              required
              placeholder="Masukkan PIN akun"
              class="w-full rounded-xl border border-[#cfddd6] bg-[#fafcfb] py-2.5 pr-10 pl-10 text-sm text-[#172b24] outline-none focus:border-[#245447] focus:bg-white"
            />
            <button
              type="button"
              @click="showPin = !showPin"
              class="absolute top-2.5 right-3 rounded-lg p-1 text-[#60756d] hover:bg-[#edf3f0] cursor-pointer"
              :aria-label="showPin ? 'Sembunyikan PIN' : 'Lihat PIN'"
            >
              <EyeOff v-if="showPin" class="h-4 w-4" />
              <Eye v-else class="h-4 w-4" />
            </button>
          </div>
        </div>

        <button
          type="submit"
          class="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#245447] px-4 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#193d33] active:scale-[0.98] cursor-pointer"
        >
          <LogIn class="h-4 w-4" />
          <span>Masuk ke Aplikasi</span>
        </button>
      </form>

      <div class="mt-5 border-t border-[#e7efeb] pt-4">
        <button
          type="button"
          @click="showRoster = !showRoster"
          class="flex w-full items-center justify-between text-xs font-semibold text-[#245447] hover:text-[#16372e] cursor-pointer"
        >
          <span>Lihat Daftar Username Terdaftar</span>
          <ChevronDown
            class="h-4 w-4 transition-transform duration-200"
            :class="showRoster ? 'rotate-180' : ''"
          />
        </button>

        <div v-if="showRoster" class="mt-2.5 flex flex-wrap gap-1.5">
          <button
            v-for="acc in accountsRoster"
            :key="acc.username"
            type="button"
            @click="selectUsernameHint(acc.username)"
            class="rounded-full bg-[#eef4f1] px-2.5 py-1 text-[11px] font-medium text-[#1f493b] hover:bg-[#dcebe4] cursor-pointer"
          >
            <strong class="font-mono">{{ acc.username }}</strong> · {{ acc.roleTitle }}
          </button>
        </div>

        <div class="mt-4 flex items-start gap-2 rounded-xl bg-[#f4f8f6] p-3 text-[11px] leading-relaxed text-[#465f55] ring-1 ring-[#dde7e2]">
          <Info class="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#245447]" />
          <span>
            Data perubahan tersimpan lokal di browser perangkat ini. Untuk menyerahkan update ke APK, unduh file melalui menu <strong>Export Excel / JSON</strong>.
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
