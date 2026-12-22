<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { fetchGalleries } from '@/services/api';
import { optimizeImageUrl } from '@/lib/cloudinary';
import { useP5Sfx } from '@/composables/useP5Sfx';
import P5CutoutText from '@/components/P5CutoutText.vue';
import type { Gallery } from '@/types/models';

const { playSfx } = useP5Sfx();

const galleries = ref<Gallery[]>([]);
const loading = ref(true);
const errorMsg = ref('');
const selectedStamp = ref('ALL');
const cardTilts = ref<Record<string, string>>({});

const stamps = computed(() => {
  const set = new Set<string>();
  galleries.value.forEach((g) => {
    if (g.stamp) set.add(g.stamp.toUpperCase());
  });
  return Array.from(set);
});

const filteredGalleries = computed(() => {
  if (selectedStamp.value === 'ALL') return galleries.value;
  return galleries.value.filter(
    (g) => (g.stamp || '').toUpperCase() === selectedStamp.value,
  );
});

const selectStamp = (stamp: string) => {
  playSfx('confirm');
  selectedStamp.value = stamp;
};

const handleTilt = (event: MouseEvent, id: string, baseRotateDeg: number) => {
  const el = event.currentTarget as HTMLElement | null;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - 0.5;
  const y = (event.clientY - rect.top) / rect.height - 0.5;
  const rotY = x * 12;
  const rotX = -y * 10;
  cardTilts.value[id] = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotate(${(baseRotateDeg * 0.35).toFixed(2)}deg) translateY(-6px) scale(1.025)`;
};

const resetTilt = (id: string) => {
  delete cardTilts.value[id];
};

const formatCaseNo = (index: number) => String(index + 1).padStart(2, '0');

const baseRotate = (index: number) => (index % 2 === 0 ? 1.2 : -1.2);

onMounted(async () => {
  document.title = "Archives - Danny's Palace";
  try {
    galleries.value = await fetchGalleries();
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Gagal memuat arsip galeri.';
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="relative min-h-screen p5-bg-evidence text-[#F7F4EF] overflow-x-clip">
    <!-- Noir Detective Evidence Room kinetic background -->
    <div class="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      <div class="p5-kinetic-stripes opacity-40"></div>

      <svg class="absolute inset-0 w-full h-full opacity-45" xmlns="http://www.w3.org/2000/svg">
        <line class="p5-thread-flow" x1="-5%" y1="18%" x2="105%" y2="76%" stroke="#E60012" stroke-width="3" stroke-dasharray="18,12" />
        <line class="p5-thread-flow-reverse" x1="105%" y1="12%" x2="-5%" y2="62%" stroke="#FFD400" stroke-width="2" stroke-dasharray="12,14" opacity="0.55" />
        <line class="p5-thread-flow" x1="12%" y1="-5%" x2="68%" y2="105%" stroke="#E60012" stroke-width="1.5" stroke-dasharray="8,14" opacity="0.35" />
      </svg>

      <!-- Subtle 5-point rotating stars -->
      <svg
        class="p5-archive-star absolute top-24 right-[8%] w-24 h-24 md:w-36 md:h-36 text-[#E60012]/25"
        viewBox="0 0 100 100"
        fill="currentColor"
      >
        <polygon points="50,2 62,36 98,36 69,58 80,93 50,72 20,93 31,58 2,36 38,36" />
      </svg>
      <svg
        class="p5-archive-star-reverse absolute bottom-28 left-[4%] w-16 h-16 md:w-24 md:h-24 text-[#FFD400]/20"
        viewBox="0 0 100 100"
        fill="currentColor"
      >
        <polygon points="50,2 62,36 98,36 69,58 80,93 50,72 20,93 31,58 2,36 38,36" />
      </svg>

      <div class="p5-watermark-drift absolute top-12 -right-20 font-display text-[9rem] md:text-[18rem] leading-none text-white/[0.045] uppercase select-none whitespace-nowrap">
        EVIDENCE
      </div>
      <div class="absolute bottom-8 -left-12 font-display text-[6rem] md:text-[13rem] leading-none text-[#E60012]/[0.06] uppercase select-none -rotate-6 whitespace-nowrap">
        ARCHIVES
      </div>
    </div>

    <section class="relative z-10 max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-16">
      <!-- Header -->
      <div class="mb-10 border-b-4 border-[#E60012] pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div class="space-y-2">
          <p class="p5-enter-copy font-mono-code text-xs uppercase tracking-[0.22em] text-[#FFD400] font-bold flex items-center gap-2">
            <span class="inline-block w-2.5 h-2.5 bg-[#E60012] rotate-45"></span>
            SELECT A FILE TO INVESTIGATE
          </p>

          <h1 class="p5-enter-left font-display text-4xl sm:text-5xl md:text-7xl uppercase tracking-tight leading-none flex flex-wrap items-center gap-3">
            <img
              src="https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914650/goblog/image/p5-logo-small.webp"
              width="52"
              height="52"
              alt=""
              aria-hidden="true"
              class="w-10 md:w-14 h-auto shrink-0 p5-badge-wiggle"
            />
            <span class="flex flex-wrap items-center gap-2">
              <P5CutoutText text="EVIDENCE" />
              <span class="inline-block bg-[#E60012] text-white border-4 border-[#09090B] px-3 py-0.5 shadow-[5px_5px_0_#FFD400] -skew-x-6">
                ROOM
              </span>
            </span>
          </h1>
        </div>

        <!-- HUD Case Counter -->
        <div
          v-if="!loading && !errorMsg"
          class="p5-enter-up self-start lg:self-end flex items-center gap-3 bg-[#09090B] border-2 border-white px-4 py-2.5 shadow-[5px_5px_0_#E60012] -skew-x-10"
        >
          <div class="skew-x-10 flex items-baseline gap-2">
            <span class="font-mono-code text-[11px] uppercase tracking-widest text-[#B8B8C2]">
              CASE FILES
            </span>
            <span class="font-display text-3xl leading-none text-[#FFD400]">
              {{ String(filteredGalleries.length).padStart(2, '0') }}
            </span>
            <span class="font-mono-code text-xs text-[#E60012] font-bold">
              / {{ String(galleries.length).padStart(2, '0') }}
            </span>
          </div>
        </div>
      </div>

      <!-- Stamp Filter Pills -->
      <div
        v-if="!loading && !errorMsg && stamps.length > 1"
        class="p5-enter-up flex flex-wrap items-center gap-2.5 mb-10"
        style="animation-delay: 80ms"
      >
        <span class="font-mono-code text-[11px] uppercase tracking-widest text-[#B8B8C2] mr-1">
          STAMP:
        </span>
        <button
          type="button"
          class="p5-stamp-pill"
          :class="selectedStamp === 'ALL' ? 'is-active' : ''"
          @mouseenter="playSfx('hover')"
          @click="selectStamp('ALL')"
        >
          <span>ALL ({{ galleries.length }})</span>
        </button>
        <button
          v-for="st in stamps"
          :key="st"
          type="button"
          class="p5-stamp-pill"
          :class="selectedStamp === st ? 'is-active' : ''"
          @mouseenter="playSfx('hover')"
          @click="selectStamp(st)"
        >
          <span>{{ st }}</span>
        </button>
      </div>

      <!-- Loading Skeleton -->
      <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10 pt-4">
        <div
          v-for="n in 3"
          :key="n"
          class="border-4 border-white/15 bg-white/5 p-4 animate-pulse"
        >
          <div class="aspect-[16/10] bg-white/10"></div>
          <div class="h-8 bg-white/10 mt-4 w-3/4"></div>
          <div class="h-4 bg-white/10 mt-2 w-1/2"></div>
        </div>
      </div>

      <div v-else-if="errorMsg" class="border-4 border-[#E60012] bg-[#09090B] p-8 max-w-lg mx-auto text-center shadow-[8px_8px_0_#E60012]">
        <p class="font-display text-2xl text-[#E60012] uppercase">Gagal Memuat Arsip</p>
        <p class="font-sans text-sm text-[#B8B8C2] mt-2">{{ errorMsg }}</p>
      </div>

      <div v-else-if="filteredGalleries.length === 0" class="border-2 border-white/25 bg-[#09090B]/70 p-10 max-w-lg mx-auto text-center">
        <p class="font-display text-2xl uppercase">Belum Ada Folder Arsip</p>
        <p class="font-sans text-sm text-[#B8B8C2] mt-2">
          {{ selectedStamp === 'ALL' ? 'Tambahkan folder arsip lewat Admin Hideout.' : 'Tidak ada arsip dengan stamp tersebut.' }}
        </p>
      </div>

      <!-- Case Folders Grid -->
      <Transition name="p5-tab" mode="out-in">
        <div
          v-if="!loading && !errorMsg && filteredGalleries.length > 0"
          :key="selectedStamp"
          class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-9 md:gap-11 pt-4 pb-6"
        >
          <router-link
            v-for="(folder, index) in filteredGalleries"
            :key="folder.id"
            :to="`/gallery/${folder.slug}`"
            class="p5-folder-card group relative block focus-visible:outline-none"
            :style="{
              '--enter-delay': `${index * 75}ms`,
              '--base-rot': `${baseRotate(index)}deg`,
            }"
            @mouseenter="playSfx('hover')"
            @click="playSfx('confirm')"
            @mousemove="handleTilt($event, folder.id, baseRotate(index))"
            @mouseleave="resetTilt(folder.id)"
          >
            <div
              class="p5-folder-tilt relative"
              :style="cardTilts[folder.id] ? { transform: cardTilts[folder.id] } : { transform: `rotate(${baseRotate(index)}deg)` }"
            >
              <!-- Case folder tab -->
              <div class="relative flex items-end justify-between pr-2">
                <div class="p5-folder-tab w-[44%] h-7 bg-[#D2B48C] border-2 border-b-0 border-[#09090B] rounded-t-md ml-4 flex items-center px-2.5 transition-all duration-200">
                  <span class="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#09090B] truncate">
                    CASE #{{ formatCaseNo(index) }}
                  </span>
                </div>
                <span class="font-mono-code text-[10px] uppercase tracking-widest text-[#FFD400] opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 mb-1">
                  CLASSIFIED
                </span>
              </div>

              <!-- Folder Body -->
              <div class="p5-folder-body relative bg-[#D2B48C] border-4 border-[#09090B] p-4 shadow-[8px_8px_0px_0px_#E60012] transition-all duration-200">
                <!-- Yellow corner tick -->
                <div class="absolute -top-1.5 -right-1.5 w-4 h-4 bg-[#FFD400] border-2 border-[#09090B] scale-0 group-hover:scale-100 transition-transform duration-200 z-30"></div>

                <!-- Photo Slot (peeks up on hover) -->
                <div class="relative aspect-[16/10] w-full bg-[#09090B] border-2 border-[#09090B] overflow-hidden transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:shadow-[0_6px_0_rgba(9,9,11,0.55)]">
                  <img
                    :src="optimizeImageUrl(folder.cover_image, 700) || 'https://placehold.co/600x400/09090B/FFFFFF/png?text=ARCHIVE'"
                    :alt="folder.title"
                    width="700"
                    height="438"
                    loading="lazy"
                    class="w-full h-full object-cover filter grayscale contrast-125 group-hover:grayscale-0 group-hover:contrast-100 group-hover:scale-108 transition-all duration-500 ease-out"
                  />

                  <!-- Diagonal sheen sweep on hover -->
                  <div class="p5-folder-sheen pointer-events-none"></div>

                  <!-- Corner film crosshairs -->
                  <span class="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-white/70 opacity-0 group-hover:opacity-100 transition-opacity duration-200"></span>
                  <span class="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-white/70 opacity-0 group-hover:opacity-100 transition-opacity duration-200"></span>

                  <!-- Stamp badge (slams on hover) -->
                  <span class="p5-folder-stamp absolute bottom-2 right-2 bg-[#E60012] text-white border-2 border-[#09090B] px-2.5 py-0.5 font-mono-code text-[11px] font-bold uppercase shadow-[2px_2px_0_#09090B]">
                    {{ folder.stamp }}
                  </span>
                </div>

                <!-- Title strip -->
                <div class="mt-4 bg-[#09090B] text-white px-3 py-2 border-2 border-white transform -skew-x-6 transition-colors duration-200 group-hover:bg-[#E60012] group-hover:border-[#09090B]">
                  <h2 class="font-display text-xl uppercase truncate transform skew-x-6">
                    {{ folder.title }}
                  </h2>
                </div>

                <p v-if="folder.description" class="text-xs font-sans font-semibold text-[#09090B] mt-2.5 line-clamp-2 min-h-[2rem]">
                  {{ folder.description }}
                </p>

                <!-- Action footer -->
                <div class="mt-3 pt-2 border-t-2 border-[#09090B]/20 flex items-center justify-between font-mono-code text-[11px] font-bold uppercase tracking-wider text-[#09090B]">
                  <span class="opacity-70 group-hover:opacity-100 transition-opacity">
                    FILE READY
                  </span>
                  <span class="inline-flex items-center gap-1 text-[#B0000E] translate-x-0 group-hover:translate-x-1 transition-transform duration-200">
                    OPEN <span aria-hidden="true">▶</span>
                  </span>
                </div>
              </div>
            </div>
          </router-link>
        </div>
      </Transition>
    </section>
  </div>
</template>

<style scoped>
/* Flowing red investigation threads */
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

/* Slow rotating 5-point stars */
@keyframes p5-archive-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.p5-archive-star {
  animation: p5-archive-spin 32s linear infinite;
  will-change: transform;
}

.p5-archive-star-reverse {
  animation: p5-archive-spin 26s linear infinite reverse;
  will-change: transform;
}

/* Subtle horizontal drift on background watermark */
@keyframes p5-watermark-sway {
  0%, 100% {
    transform: rotate(-12deg) translate3d(0, 0, 0);
  }
  50% {
    transform: rotate(-12deg) translate3d(-24px, 8px, 0);
  }
}

.p5-watermark-drift {
  animation: p5-watermark-sway 14s ease-in-out infinite;
  will-change: transform;
}

/* Subtle wiggle on P5 badge logo */
@keyframes p5-badge-float {
  0%, 100% {
    transform: rotate(-4deg) translateY(0);
  }
  50% {
    transform: rotate(4deg) translateY(-3px);
  }
}

.p5-badge-wiggle {
  animation: p5-badge-float 3.6s ease-in-out infinite;
}

/* Stamp filter pills */
.p5-stamp-pill {
  position: relative;
  display: inline-flex;
  align-items: center;
  padding: 0.35rem 0.9rem;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #f7f4ef;
  background: #09090b;
  border: 2px solid rgba(255, 255, 255, 0.35);
  transform: skewX(-12deg);
  transition: transform 160ms var(--ease-p5-pop), background-color 150ms ease, color 150ms ease, border-color 150ms ease, box-shadow 150ms ease;
}

.p5-stamp-pill > span {
  transform: skewX(12deg);
}

.p5-stamp-pill:hover {
  border-color: #ffd400;
  color: #ffd400;
  transform: skewX(-12deg) translateY(-2px);
}

.p5-stamp-pill.is-active {
  background: #e60012;
  color: #ffffff;
  border-color: #ffffff;
  box-shadow: 4px 4px 0 #ffd400;
  transform: skewX(-12deg) translateY(-2px);
}

/* Staggered case folder drop-in entrance */
@keyframes p5-folder-slam {
  0% {
    opacity: 0;
    transform: translate3d(0, 42px, 0) scale(0.92) rotate(-5deg);
  }
  65% {
    opacity: 1;
    transform: translate3d(0, -6px, 0) scale(1.02) rotate(1deg);
  }
  100% {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1) rotate(0deg);
  }
}

.p5-folder-card {
  animation: p5-folder-slam 0.52s var(--ease-p5-pop) var(--enter-delay, 0ms) both;
  will-change: transform, opacity;
}

.p5-folder-tilt {
  transform-style: preserve-3d;
  transition: transform 180ms var(--ease-out);
  will-change: transform;
}

.p5-folder-card:hover {
  z-index: 20;
}

.p5-folder-card:hover .p5-folder-tab {
  background: #ffd400;
  transform: translateY(-4px);
}

.p5-folder-card:hover .p5-folder-body {
  background: #e2c49c;
  box-shadow: 12px 12px 0px 0px #e60012;
}

/* Stamp slam on folder hover */
.p5-folder-stamp {
  transform: rotate(-3deg) scale(1);
  transition: transform 220ms var(--ease-p5-pop), background-color 150ms ease, color 150ms ease;
}

.p5-folder-card:hover .p5-folder-stamp {
  transform: rotate(-8deg) scale(1.14);
  background: #ffd400;
  color: #09090b;
}

/* Diagonal sheen sweep */
.p5-folder-sheen {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    115deg,
    transparent 20%,
    rgba(255, 255, 255, 0.28) 46%,
    rgba(230, 0, 18, 0.16) 54%,
    transparent 75%
  );
  transform: translateX(-130%);
  transition: transform 0.6s var(--ease-out);
}

.p5-folder-card:hover .p5-folder-sheen {
  transform: translateX(130%);
}

@media (prefers-reduced-motion: reduce) {
  .p5-thread-flow,
  .p5-thread-flow-reverse,
  .p5-archive-star,
  .p5-archive-star-reverse,
  .p5-watermark-drift,
  .p5-badge-wiggle,
  .p5-folder-card {
    animation: none !important;
    opacity: 1 !important;
    transform: none !important;
  }

  .p5-folder-tilt,
  .p5-folder-tab,
  .p5-folder-body,
  .p5-folder-stamp,
  .p5-folder-sheen {
    transition: none !important;
  }
}
</style>
