<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { isSupabaseConfigured } from '@/lib/supabase';
import { sendCallingCard } from '@/services/api';

const codename = ref('');
const subject = ref('');
const message = ref('');
const sending = ref(false);
const statusType = ref<'idle' | 'success' | 'error'>('idle');
const statusText = ref('');

onMounted(() => {
  document.title = "Calling Card - Danny's Palace";
});

const openGmail = () => {
  const targetEmail = 'dannyychr27@gmail.com';
  const finalSubject = encodeURIComponent(`[CALLING CARD] ${subject.value} - from ${codename.value}`);
  const body = encodeURIComponent(
    `TARGET ACQUIRED\n` +
      `------------------------------\n\n` +
      `Sender Codename: ${codename.value}\n` +
      `Target Subject: ${subject.value}\n\n` +
      `Mission Details:\n"${message.value}"\n\n` +
      `Sent from the Metaverse.`,
  );
  window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${targetEmail}&su=${finalSubject}&body=${body}`, '_blank');
};

const handleSubmit = async () => {
  if (!codename.value.trim() || !subject.value.trim() || !message.value.trim()) return;

  statusType.value = 'idle';
  statusText.value = '';

  if (!isSupabaseConfigured) {
    openGmail();
    statusType.value = 'success';
    statusText.value = 'Supabase belum diset, jadi Calling Card dibuka lewat Gmail.';
    return;
  }

  sending.value = true;
  try {
    await sendCallingCard({
      codename: codename.value,
      subject: subject.value,
      message: message.value,
    });
    statusType.value = 'success';
    statusText.value = 'CALLING CARD TERKIRIM! Pesanmu sudah masuk ke Hideout Danny.';
    codename.value = '';
    subject.value = '';
    message.value = '';
  } catch (err) {
    statusType.value = 'error';
    statusText.value = err instanceof Error ? err.message : 'Gagal mengirim Calling Card.';
  } finally {
    sending.value = false;
  }
};
</script>

<template>
  <div class="relative min-h-[calc(100vh-5rem)] bg-[#FFD400] flex items-center justify-center px-4 md:px-8 py-14 overflow-hidden">
    <!-- Golden Showtime Calling Card background -->
    <div class="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      <div class="p5-kinetic-stripes-on-yellow"></div>
    </div>
    <div
      class="absolute inset-0 bg-[#E60012] pointer-events-none overflow-hidden"
      style="clip-path: polygon(0 0, 58% 0, 36% 100%, 0 100%);"
      aria-hidden="true"
    >
      <div class="p5-kinetic-stripes-on-red"></div>
    </div>

    <div class="relative z-10 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
      <!-- Left: Live Interactive Persona 5 Calling Card Preview -->
      <div class="lg:col-span-5 text-white space-y-6 text-center lg:text-left">
        <div class="p5-enter-left inline-block">
          <h1 class="font-display uppercase leading-[0.9] text-5xl sm:text-6xl md:text-7xl">
            <span class="block bg-[#09090B] text-white px-4 py-1.5 border-4 border-white transform -skew-x-12 shadow-[6px_6px_0px_0px_#09090B]">
              <span class="block transform skew-x-12">TAKE</span>
            </span>
            <span class="block bg-[#FFD400] text-[#09090B] px-4 py-1.5 border-4 border-[#09090B] transform skew-x-6 mt-2 shadow-[6px_6px_0px_0px_#09090B]">
              <span class="block transform -skew-x-6">MY HEART!</span>
            </span>
          </h1>
        </div>

        <!-- Live Calling Card Preview updates as you type -->
        <div class="relative bg-[#09090B] text-white border-4 border-white p-5 transform -rotate-1 shadow-[10px_10px_0px_0px_#09090B] text-left">
          <div class="flex items-center justify-between border-b-2 border-[#E60012] pb-2 mb-3">
            <span class="font-mono-code text-[11px] font-bold uppercase text-[#FFD400]">
              LIVE PREVIEW
            </span>
            <span class="bg-[#E60012] text-white font-display text-xs tracking-wider px-2 py-0.5 transform -skew-x-12">
              <span class="block transform skew-x-12">CALLING CARD</span>
            </span>
          </div>

          <p class="font-display text-xl sm:text-2xl uppercase tracking-wide leading-tight text-white">
            {{ subject.trim() || 'SIR DANNY CHRISTIAN,' }}
          </p>
          <p class="font-sans text-sm text-[#F7F4EF] mt-2 leading-relaxed line-clamp-4">
            {{ message.trim() || 'Kami akan mencuri sedikit waktumu untuk misi baru di Metaverse!' }}
          </p>
          <div class="mt-4 pt-3 border-t border-white/20 flex items-center justify-between">
            <span class="font-mono-code text-[11px] uppercase text-[#B8B8C2]">FROM:</span>
            <span class="font-display text-base uppercase tracking-wider bg-[#FFD400] text-[#09090B] px-2.5 py-0.5 transform -skew-x-6">
              <span class="block transform skew-x-6">{{ codename.trim() || 'PHANTOM THIEF' }}</span>
            </span>
          </div>
        </div>

        <div class="flex flex-wrap gap-3 justify-center lg:justify-start font-display tracking-wider text-sm">
          <a
            href="https://github.com/christianhw27"
            target="_blank"
            rel="noopener noreferrer"
            class="min-h-[44px] inline-flex items-center px-5 py-2 bg-[#09090B] text-white border-2 border-white hover:bg-white hover:text-[#09090B] transition-colors"
          >
            GITHUB
          </a>
          <a
            href="https://www.instagram.com/dannyy.chr/"
            target="_blank"
            rel="noopener noreferrer"
            class="min-h-[44px] inline-flex items-center px-5 py-2 bg-[#09090B] text-white border-2 border-white hover:bg-white hover:text-[#09090B] transition-colors"
          >
            INSTAGRAM
          </a>
        </div>
      </div>

      <!-- Right: Calling Card form -->
      <div class="lg:col-span-7 bg-[#F7F4EF] border-4 border-[#09090B] p-6 md:p-10 shadow-[12px_12px_0px_0px_#09090B]">
        <h2 class="font-display text-3xl uppercase text-[#09090B] mb-6 flex items-center gap-2">
          <span class="text-[#E60012]" aria-hidden="true">▶</span> SEND REQUEST
        </h2>

        <div
          v-if="statusType !== 'idle'"
          role="status"
          class="mb-5 p-3.5 border-2 font-sans font-bold text-sm"
          :class="statusType === 'success' ? 'bg-green-100 border-green-800 text-green-900' : 'bg-red-100 border-[#E60012] text-[#B0000E]'"
        >
          {{ statusText }}
        </div>

        <form class="space-y-5 font-sans" @submit.prevent="handleSubmit">
          <div>
            <label for="card-codename" class="block font-display tracking-wider bg-[#09090B] text-white px-2.5 py-0.5 w-fit mb-1.5 transform -skew-x-12 text-xs">
              <span class="block transform skew-x-12">CODENAME</span>
            </label>
            <input
              id="card-codename"
              v-model="codename"
              type="text"
              class="w-full min-h-[48px] bg-white border-4 border-[#09090B] px-3.5 py-2 font-bold text-[#09090B] focus:bg-[#09090B] focus:text-white"
              placeholder="Nama atau panggilanmu"
              required
            />
          </div>

          <div>
            <label for="card-subject" class="block font-display tracking-wider bg-[#09090B] text-white px-2.5 py-0.5 w-fit mb-1.5 transform -skew-x-12 text-xs">
              <span class="block transform skew-x-12">SUBJECT</span>
            </label>
            <input
              id="card-subject"
              v-model="subject"
              type="text"
              class="w-full min-h-[48px] bg-white border-4 border-[#09090B] px-3.5 py-2 font-bold text-[#09090B] focus:bg-[#09090B] focus:text-white"
              placeholder="Topik pesan"
              required
            />
          </div>

          <div>
            <label for="card-message" class="block font-display tracking-wider bg-[#09090B] text-white px-2.5 py-0.5 w-fit mb-1.5 transform -skew-x-12 text-xs">
              <span class="block transform skew-x-12">MISSION</span>
            </label>
            <textarea
              id="card-message"
              v-model="message"
              rows="4"
              class="w-full bg-white border-4 border-[#09090B] p-3.5 font-bold text-[#09090B] focus:bg-[#09090B] focus:text-white resize-none"
              placeholder="Tulis pesanmu di sini..."
              required
            ></textarea>
          </div>

          <div class="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="submit"
              :disabled="sending"
              class="flex-1 min-h-[54px] bg-[#E60012] border-4 border-[#09090B] text-white font-display text-2xl tracking-wider shadow-[6px_6px_0px_0px_#09090B] hover:bg-[#09090B] transition-colors disabled:opacity-60"
            >
              {{ sending ? 'SENDING...' : 'SEND CARD' }}
            </button>

            <button
              type="button"
              class="min-h-[54px] bg-[#09090B] text-white border-4 border-[#09090B] px-6 font-display text-lg tracking-wider hover:bg-white hover:text-[#09090B] transition-colors"
              @click="openGmail"
            >
              VIA GMAIL
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
