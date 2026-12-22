<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import PolaroidCard from '@/components/PolaroidCard.vue';
import { useP5Sfx } from '@/composables/useP5Sfx';
import type { GalleryItem } from '@/types/models';

defineProps<{
  items: GalleryItem[];
}>();

const { playSfx } = useP5Sfx();

const patterns = [
  { rotate: 'rotate-2', margin: 'md:mt-4 z-10' },
  { rotate: '-rotate-3', margin: 'md:-mt-10 md:ml-8 z-30' },
  { rotate: 'rotate-3', margin: 'md:mt-12 md:-ml-4 z-10' },
  { rotate: '-rotate-2', margin: 'md:-mt-6 md:ml-12 z-40' },
  { rotate: 'rotate-2', margin: 'md:mt-8 md:ml-4 z-20' },
  { rotate: '-rotate-3', margin: 'md:-mt-16 z-10' },
];

const zoomedId = ref<string | null>(null);
const flippedId = ref<string | null>(null);

const handleCardClick = (id: string) => {
  playSfx('confirm');
  const isTouch = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  if (isTouch) {
    if (zoomedId.value !== id) {
      zoomedId.value = id;
      flippedId.value = null;
    } else {
      flippedId.value = flippedId.value === id ? null : id;
    }
  } else {
    flippedId.value = flippedId.value === id ? null : id;
  }
};

const clearActive = () => {
  zoomedId.value = null;
  flippedId.value = null;
};

onMounted(() => {
  document.addEventListener('click', clearActive);
});

onUnmounted(() => {
  document.removeEventListener('click', clearActive);
});
</script>

<template>
  <section class="relative w-full pt-2 pb-10 md:pt-4 md:pb-16">
    <svg class="absolute inset-0 w-full h-full z-0 opacity-40 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="red-threads" x="0" y="0" width="300" height="300" patternUnits="userSpaceOnUse">
          <path d="M0 50 L300 250 M100 0 L50 300 M250 0 L0 150" stroke="#E60012" stroke-width="1" stroke-dasharray="5,5" fill="none" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#red-threads)" />
    </svg>

    <div class="relative z-10 max-w-6xl mx-auto text-center mb-10 md:mb-14 px-4">
      <div class="p5-board-title inline-flex flex-wrap justify-center items-center relative transform -rotate-1 mt-4 md:mt-8">
        <div class="p5-mark-bob absolute -top-8 -left-8 md:-top-10 md:-left-12 text-5xl md:text-6xl text-[#E60012] opacity-60 rotate-12 select-none font-black">?</div>
        <h2 class="flex flex-wrap justify-center gap-1 md:gap-3">
          <span class="inline-block bg-[#E60012] text-white px-3 md:px-5 py-1 md:py-2 text-3xl md:text-5xl font-black uppercase tracking-widest transform skew-x-6 border-2 border-white shadow-[3px_3px_0_#000] md:shadow-[5px_5px_0_#000]">
            EVIDENCE
          </span>
          <span class="inline-block bg-white text-black px-3 md:px-5 py-1 md:py-2 text-3xl md:text-5xl font-black uppercase tracking-widest transform -skew-x-6 border-2 border-black shadow-[3px_3px_0_#E60012] md:shadow-[5px_5px_0_#E60012] mt-1 md:mt-0">
            BOARD
          </span>
        </h2>
        <div class="p5-mark-bob-delay absolute -bottom-6 -right-8 md:-bottom-8 md:-right-12 text-5xl md:text-6xl text-[#E60012] opacity-60 -rotate-12 select-none font-black">!</div>
      </div>
      <p class="font-mono-code text-[11px] uppercase tracking-[0.2em] text-[#FFD400]/80 mt-4">
        KLIK FOTO UNTUK MEMBALIK &amp; MEMBACA CATATAN
      </p>
    </div>

    <div
      v-if="items.length === 0"
      class="relative z-10 max-w-md mx-auto bg-black/80 border-2 border-[#E60012] text-white p-8 text-center font-bold italic"
    >
      Belum ada foto bukti di folder ini. Tambahkan lewat Admin Hideout!
    </div>

    <div
      v-else
      class="relative z-10 grid grid-cols-2 md:flex md:flex-wrap md:justify-center md:items-start gap-2 md:gap-y-12 md:gap-x-6 mt-8 px-2 md:px-10 pb-10"
    >
      <div
        v-for="(item, index) in items"
        :key="item.id"
        class="p5-pin-drop flex justify-center w-full md:w-auto md:block"
        :style="{ '--pin-delay': `${Math.min(index * 70, 700)}ms` }"
        @mouseenter="playSfx('hover')"
      >
        <PolaroidCard
          :src="item.image_url"
          :alt="item.alt || item.caption"
          :caption="item.caption"
          :description="item.description"
          :rotate="patterns[index % patterns.length].rotate"
          :custom-class="patterns[index % patterns.length].margin"
          :is-zoomed="zoomedId === item.id"
          :is-flipped="flippedId === item.id"
          @card-click="handleCardClick(item.id)"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
@keyframes p5-board-slam {
  0% {
    opacity: 0;
    transform: translateY(-20px) scale(0.92) rotate(-4deg);
  }
  70% {
    opacity: 1;
    transform: translateY(3px) scale(1.03) rotate(0.5deg);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1) rotate(-1deg);
  }
}

.p5-board-title {
  animation: p5-board-slam 0.5s var(--ease-p5-pop) 0.12s both;
}

@keyframes p5-pin-slam {
  0% {
    opacity: 0;
    transform: translate3d(0, -34px, 0) scale(1.12) rotate(-4deg);
  }
  65% {
    opacity: 1;
    transform: translate3d(0, 4px, 0) scale(0.98) rotate(1deg);
  }
  100% {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1) rotate(0deg);
  }
}

.p5-pin-drop {
  animation: p5-pin-slam 0.48s var(--ease-p5-pop) var(--pin-delay, 0ms) both;
  will-change: transform, opacity;
}

@keyframes p5-mark-float {
  0%, 100% {
    transform: translateY(0) rotate(12deg);
  }
  50% {
    transform: translateY(-6px) rotate(18deg);
  }
}

.p5-mark-bob {
  animation: p5-mark-float 2.8s ease-in-out infinite;
}

.p5-mark-bob-delay {
  animation: p5-mark-float 3.2s ease-in-out 0.4s infinite reverse;
}

@media (prefers-reduced-motion: reduce) {
  .p5-board-title,
  .p5-pin-drop,
  .p5-mark-bob,
  .p5-mark-bob-delay {
    animation: none !important;
    opacity: 1 !important;
    transform: none !important;
  }
}
</style>
