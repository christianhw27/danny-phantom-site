<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { fetchGalleryBySlug } from '@/services/api';
import { useP5Sfx } from '@/composables/useP5Sfx';
import EvidenceBoard from '@/components/EvidenceBoard.vue';
import type { Gallery, GalleryItem } from '@/types/models';

const route = useRoute();
const { playSfx } = useP5Sfx();

const gallery = ref<Gallery | null>(null);
const items = ref<GalleryItem[]>([]);
const loading = ref(true);
const errorMsg = ref('');

async function loadGallery() {
  loading.value = true;
  errorMsg.value = '';
  try {
    const slug = String(route.params.slug ?? '');
    const res = await fetchGalleryBySlug(slug);
    if (!res) {
      gallery.value = null;
      items.value = [];
      document.title = 'Case File Not Found';
    } else {
      gallery.value = res.gallery;
      items.value = res.items;
      document.title = `${res.gallery.title} - Investigation Board`;
    }
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Gagal memuat folder.';
  } finally {
    loading.value = false;
  }
}

watch(() => route.params.slug, loadGallery, { immediate: true });
</script>

<template>
  <div class="relative min-h-screen overflow-x-clip">
    <!-- Kinetic Investigation Board Background -->
    <div class="fixed inset-0 z-0 bg-[#0a0a0a] pointer-events-none overflow-hidden" aria-hidden="true">
      <div class="p5-kinetic-stripes opacity-30"></div>
      <div class="absolute inset-0 opacity-30" style="background-image: radial-gradient(#E60012 1.5px, transparent 1.5px); background-size: 20px 20px;"></div>
      <div class="p5-watermark-drift absolute top-10 -right-40 text-[10rem] md:text-[22rem] font-black uppercase text-white opacity-[0.035] transform -skew-x-12 whitespace-nowrap select-none z-0" style="font-family: 'Impact', sans-serif;">
        EVIDENCE
      </div>
      <div class="absolute -bottom-20 -left-40 text-[8rem] md:text-[18rem] font-black uppercase text-[#E60012] opacity-[0.05] transform skew-x-12 -rotate-3 whitespace-nowrap select-none z-0" style="font-family: 'Impact', sans-serif;">
        CASE FILE
      </div>
      <svg class="absolute inset-0 w-full h-full z-10 opacity-60" xmlns="http://www.w3.org/2000/svg">
        <line class="p5-thread-flow" x1="-10%" y1="20%" x2="110%" y2="80%" stroke="#E60012" stroke-width="4" stroke-dasharray="20,10" />
        <line class="p5-thread-flow-reverse" x1="110%" y1="10%" x2="-10%" y2="60%" stroke="#E60012" stroke-width="2" stroke-dasharray="14,12" opacity="0.55" />
      </svg>
      <!-- Crisp noir geometric evidence accents (replaces paint splatters) -->
      <svg
        class="p5-star-spin-slow absolute top-[18%] left-[12%] w-40 md:w-64 h-auto text-[#E60012]/12 pointer-events-none z-0"
        viewBox="0 0 100 100"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
      >
        <polygon points="50,2 62,36 98,36 69,58 80,93 50,72 20,93 31,58 2,36 38,36" />
      </svg>
      <div class="absolute bottom-24 -right-24 w-[420px] md:w-[560px] h-10 bg-[#E60012]/15 border-y border-[#E60012]/40 -rotate-12 z-0"></div>
      <div class="absolute bottom-14 -right-16 w-[360px] md:w-[480px] h-3 bg-[#FFD400]/15 -rotate-12 z-0"></div>
      <div class="absolute top-1/3 right-12 w-24 h-24 md:w-32 md:h-32 border-2 border-white/10 rounded-full flex items-center justify-center z-0">
        <div class="w-12 h-12 md:w-16 md:h-16 border border-[#E60012]/40 rounded-full"></div>
        <span class="absolute w-full h-px bg-[#E60012]/25"></span>
        <span class="absolute h-full w-px bg-[#E60012]/25"></span>
      </div>
      <img src="https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914652/goblog/image/p5-star.webp" alt="" class="p5-star-spin-slow absolute top-20 left-20 w-12 opacity-80 z-20" />
      <img src="https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914652/goblog/image/p5-star.webp" alt="" class="p5-star-spin-reverse absolute bottom-1/4 right-1/4 w-16 opacity-60 z-20" />
    </div>

    <img
      src="https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914653/goblog/image/p5-take-your-time.webp"
      alt="Take Your Time"
      class="p5-tyt-float fixed bottom-4 right-4 w-24 md:w-32 z-20 opacity-85 pointer-events-none drop-shadow-[2px_2px_0px_#E60012]"
    />

    <section class="relative z-10 max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12 min-h-screen">
      <router-link
        to="/gallery"
        class="p5-enter-left group relative inline-flex items-center mb-6 md:mb-8 bg-black text-white px-4 md:px-6 py-2 font-black italic transform -skew-x-12 hover:bg-[#E60012] transition-all duration-150 shadow-[4px_4px_0px_0px_#E60012] hover:shadow-[6px_6px_0px_0px_#FFD400] border-2 border-white hover:border-black z-20 hover:-translate-x-1"
        @mouseenter="playSfx('hover')"
        @click="playSfx('confirm')"
      >
        <span class="block transform skew-x-12 text-sm md:text-base">❮ BACK TO ROOM</span>
      </router-link>

      <div v-if="loading" class="text-white font-black italic text-2xl animate-pulse py-20 text-center">
        LOADING CASE FILE...
      </div>

      <div v-else-if="errorMsg || !gallery" class="bg-black border-4 border-[#E60012] text-white p-8 max-w-lg mx-auto text-center shadow-[8px_8px_0_#E60012]">
        <p class="font-black italic text-2xl text-[#E60012]">CASE FILE NOT FOUND</p>
        <p class="font-sans text-sm text-gray-300 mt-2">{{ errorMsg || 'Folder arsip tidak ditemukan.' }}</p>
      </div>

      <template v-else>
        <div class="flex flex-wrap items-start justify-between gap-4 mb-2 md:mb-4">
          <div class="p5-case-header-slam bg-white border-4 border-black p-4 md:p-5 inline-block shadow-[6px_6px_0px_0px_#E60012] md:shadow-[10px_10px_0px_0px_#E60012] relative z-10 group">
            <img
              src="https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914651/goblog/image/p5-mask.webp"
              alt=""
              class="absolute -top-6 -left-6 w-20 md:w-24 opacity-90 transform -rotate-12 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110"
            />
            <h1 class="text-2xl md:text-5xl font-black uppercase tracking-tighter text-black relative z-10 mt-2">
              {{ gallery.title }}
            </h1>
            <div class="flex flex-wrap items-center gap-2 mt-2 relative z-10">
              <span class="bg-[#E60012] text-white px-2 py-0.5 font-mono-code font-bold text-xs md:text-sm uppercase border-2 border-black -skew-x-6">
                <span class="inline-block skew-x-6">{{ gallery.stamp }}</span>
              </span>
              <span class="bg-black text-[#FFD400] px-2 py-0.5 font-mono-code font-bold text-xs md:text-sm uppercase -skew-x-6">
                <span class="inline-block skew-x-6">{{ items.length }} EXHIBITS</span>
              </span>
            </div>
            <p v-if="gallery.description" class="text-xs md:text-sm font-medium text-gray-700 mt-2.5 max-w-sm md:max-w-md relative z-10">
              {{ gallery.description }}
            </p>
          </div>
        </div>

        <div class="relative z-20">
          <EvidenceBoard :items="items" />
        </div>
      </template>
    </section>
  </div>
</template>

<style scoped>
@keyframes p5-thread-dash {
  to {
    stroke-dashoffset: -60;
  }
}

.p5-thread-flow {
  animation: p5-thread-dash 4.5s linear infinite;
}

.p5-thread-flow-reverse {
  animation: p5-thread-dash 6s linear infinite reverse;
}

@keyframes p5-watermark-sway {
  0%, 100% {
    transform: skewX(-12deg) rotate(6deg) translate3d(0, 0, 0);
  }
  50% {
    transform: skewX(-12deg) rotate(6deg) translate3d(-24px, 6px, 0);
  }
}

.p5-watermark-drift {
  animation: p5-watermark-sway 14s ease-in-out infinite;
  will-change: transform;
}

@keyframes p5-spin-star {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.p5-star-spin-slow {
  animation: p5-spin-star 22s linear infinite;
}

.p5-star-spin-reverse {
  animation: p5-spin-star 28s linear infinite reverse;
}

@keyframes p5-tyt-bob {
  0%, 100% {
    transform: translateY(0) rotate(-2deg);
  }
  50% {
    transform: translateY(-6px) rotate(2deg);
  }
}

.p5-tyt-float {
  animation: p5-tyt-bob 4s ease-in-out infinite;
}

@keyframes p5-case-slam {
  0% {
    opacity: 0;
    transform: translate3d(-32px, -16px, 0) rotate(-8deg) scale(0.92);
  }
  65% {
    opacity: 1;
    transform: translate3d(4px, 2px, 0) rotate(-1deg) scale(1.02);
  }
  100% {
    opacity: 1;
    transform: translate3d(0, 0, 0) rotate(-2deg) scale(1);
  }
}

.p5-case-header-slam {
  animation: p5-case-slam 0.55s var(--ease-p5-pop) both;
}

@media (prefers-reduced-motion: reduce) {
  .p5-thread-flow,
  .p5-thread-flow-reverse,
  .p5-watermark-drift,
  .p5-star-spin-slow,
  .p5-star-spin-reverse,
  .p5-tyt-float,
  .p5-case-header-slam {
    animation: none !important;
    opacity: 1 !important;
  }
}
</style>
