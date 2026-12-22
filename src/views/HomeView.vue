<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { fetchAboutProfile, fetchMemories, fetchPosts, fetchProjects } from '@/services/api';
import { fallbackAbout } from '@/data/fallback';
import { optimizeImageUrl } from '@/lib/cloudinary';
import { formatDateId } from '@/lib/markdown';
import P5CutoutText from '@/components/P5CutoutText.vue';
import type { AboutProfile, MemoryItem, Post, Project } from '@/types/models';

const tiltStyle = ref('perspective(900px) rotateX(0deg) rotateY(0deg)');

const onPortraitMove = (e: PointerEvent) => {
  if (e.pointerType !== 'mouse') return;
  const el = e.currentTarget as HTMLElement;
  const rect = el.getBoundingClientRect();
  const px = (e.clientX - rect.left) / rect.width - 0.5;
  const py = (e.clientY - rect.top) / rect.height - 0.5;
  tiltStyle.value = `perspective(900px) rotateX(${(-py * 12).toFixed(2)}deg) rotateY(${(px * 12).toFixed(2)}deg) scale(1.02)`;
};

const onPortraitLeave = () => {
  tiltStyle.value = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale(1)';
};

const profile = ref<AboutProfile>(fallbackAbout);
const posts = ref<Post[]>([]);
const postsLoading = ref(true);
const postsError = ref('');
const projects = ref<Project[]>([]);

const featuredProjects = computed(() => {
  const starred = projects.value.filter((p) => p.featured);
  return (starred.length > 0 ? starred : projects.value).slice(0, 3);
});

const slotImages = ref<string[][]>([[], [], []]);
const activeIndices = ref<number[]>([0, 0, 0]);
const memoriesLoaded = ref(false);
const memoriesError = ref('');
const slideshowPaused = ref(false);
const timers: number[] = [];

const featuredPost = computed(() => posts.value[0] ?? null);
const secondaryPosts = computed(() => posts.value.slice(1, 3));

const heroPortrait = computed(() =>
  optimizeImageUrl(
    profile.value.hero_image ||
      'https://placehold.co/800x1000/09090B/E60012/png?text=PHANTOM+THIEF',
    1000,
  ),
);

function shuffle(arr: string[]): string[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const toggleSlideshow = () => {
  slideshowPaused.value = !slideshowPaused.value;
};

onMounted(async () => {
  document.title = "Danny's Palace";

  const [aboutRes, postsRes, memoriesRes, projectsRes] = await Promise.allSettled([
    fetchAboutProfile(),
    fetchPosts(false),
    fetchMemories(),
    fetchProjects(),
  ]);

  if (aboutRes.status === 'fulfilled') {
    profile.value = aboutRes.value;
  }

  if (projectsRes.status === 'fulfilled') {
    projects.value = projectsRes.value;
  }

  if (postsRes.status === 'fulfilled') {
    posts.value = postsRes.value;
  } else {
    postsError.value =
      postsRes.reason instanceof Error ? postsRes.reason.message : 'Gagal memuat tulisan terbaru.';
  }
  postsLoading.value = false;

  if (memoriesRes.status === 'fulfilled') {
    const urls = memoriesRes.value.map((m: MemoryItem) => m.image_url).filter(Boolean);
    if (urls.length > 0) {
      slotImages.value = [0, 1, 2].map(() => shuffle(urls));
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        [0, 1, 2].forEach((slotIdx) => {
          const delay = 3600 + slotIdx * 900;
          const id = window.setInterval(() => {
            if (slideshowPaused.value) return;
            const len = slotImages.value[slotIdx].length;
            if (len > 1) {
              activeIndices.value[slotIdx] = (activeIndices.value[slotIdx] + 1) % len;
            }
          }, delay);
          timers.push(id);
        });
      }
    }
  } else {
    memoriesError.value =
      memoriesRes.reason instanceof Error ? memoriesRes.reason.message : 'Gagal memuat galeri memori.';
  }
  memoriesLoaded.value = true;
});

onUnmounted(() => {
  timers.forEach((id) => window.clearInterval(id));
});
</script>

<template>
  <div class="relative overflow-x-clip">
    <!-- SECTION 1: FULL-BLEED PERSONA 5 HERO ("WHO IS DANNY?") -->
    <section class="relative bg-[#09090B] text-[#F7F4EF] overflow-hidden min-h-[calc(100vh-5rem)] flex items-center">
      <!-- Diagonal crimson backdrop cut + bold kinetic stripes + rotating starburst -->
      <div class="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div class="p5-kinetic-stripes"></div>
        <div class="absolute inset-0 p5-halftone-dark"></div>
        <div
          class="absolute top-0 right-0 w-full lg:w-[52%] h-full bg-[#E60012] overflow-hidden"
          style="clip-path: polygon(22% 0, 100% 0, 100% 100%, 4% 100%);"
        >
          <div class="p5-kinetic-stripes-on-red"></div>
        </div>
        <div
          class="hidden lg:block absolute top-0 right-[41%] w-16 h-full bg-[#09090B] transform -skew-x-[11deg]"
        ></div>
        <!-- Iconic 5-point Persona 5 rotating star behind portrait -->
        <svg
          viewBox="0 0 200 200"
          class="p5-hero-star-spin absolute -right-24 top-1/2 w-[500px] md:w-[640px] h-auto text-[#09090B] opacity-30"
          aria-hidden="true"
        >
          <polygon
            fill="currentColor"
            points="100,5 123,68 190,68 136,108 156,174 100,134 44,174 64,108 10,68 77,68"
          />
        </svg>
        <!-- Subtle 5-point corner star accent (replaces paint splatter) -->
        <svg
          viewBox="0 0 100 100"
          class="absolute -bottom-14 -left-14 w-56 md:w-72 h-auto text-[#E60012] opacity-20 -rotate-12 pointer-events-none"
          aria-hidden="true"
        >
          <polygon
            fill="currentColor"
            points="50,2 62,36 98,36 69,58 80,93 50,72 20,93 31,58 2,36 38,36"
          />
        </svg>
      </div>

      <div class="relative z-10 max-w-7xl mx-auto w-full px-4 md:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
        <!-- Left column: Identity + Ransom Headline + P5 Battle Command Menu -->
        <div class="lg:col-span-7 space-y-6">
          <div class="p5-enter-left inline-flex items-center gap-3 bg-[#E60012] text-white px-4 py-1.5 border-2 border-white shadow-[5px_5px_0px_0px_#fff]">
            <span class="font-mono-code text-xs md:text-sm font-bold tracking-widest uppercase">
              CODENAME: {{ profile.codename }}
            </span>
            <span class="text-white/70" aria-hidden="true">/</span>
            <span class="font-mono-code text-xs md:text-sm font-bold tracking-wider uppercase">
              {{ profile.arcana }}
            </span>
          </div>

          <h1 class="p5-enter-left font-display uppercase leading-[0.95] tracking-tight text-[2.55rem] sm:text-6xl md:text-7xl xl:text-[5.2rem] space-y-2" style="animation-delay: 80ms;">
            <span class="block">
              <P5CutoutText text="DANNY" :palette="['white', 'black', 'red', 'yellow', 'white']" />
            </span>
            <span class="block">
              <P5CutoutText text="CHRISTIAN" :palette="['black', 'white', 'yellow', 'red', 'white', 'black', 'red', 'white', 'yellow']" />
            </span>
          </h1>

          <p
            class="p5-enter-copy text-base md:text-lg text-[#F7F4EF] max-w-xl leading-relaxed bg-[#09090B]/90 border-l-4 border-[#E60012] pl-4 py-2"
            style="animation-delay: 150ms;"
          >
            Mahasiswa Informatika UNESA asal Ngawi yang membangun ruang catatan pribadi ini dari nol.
            Tempat kumpul cerita kuliah, opini game berbasis cerita seperti Persona dan RDR2,
            sampai misteri ala Sherlock Holmes.
          </p>

          <!-- Authentic Persona 5 Battle Command Menu -->
          <nav
            aria-label="Menu aksi utama"
            class="p5-enter-up pt-2 flex flex-col sm:grid sm:grid-cols-2 gap-3.5 max-w-lg"
            style="animation-delay: 220ms;"
          >
            <router-link
              to="/about"
              class="p5-cmd-item min-h-[52px] px-5 py-3 bg-[#E60012] text-white border-2 border-white shadow-[5px_5px_0px_0px_#09090B] hover:bg-white hover:text-[#09090B] font-display text-xl tracking-wider"
            >
              <span class="inline-flex items-center justify-between w-full">
                <span>ABOUT ME</span>
                <span class="p5-cmd-arrow" aria-hidden="true">▶</span>
              </span>
            </router-link>

            <router-link
              to="/blog"
              class="p5-cmd-item min-h-[52px] px-5 py-3 bg-[#F7F4EF] text-[#09090B] border-2 border-[#09090B] shadow-[5px_5px_0px_0px_#E60012] hover:bg-[#E60012] hover:text-white hover:border-white font-display text-xl tracking-wider"
            >
              <span class="inline-flex items-center justify-between w-full">
                <span>MISSION LOGS</span>
                <span class="p5-cmd-arrow" aria-hidden="true">▶</span>
              </span>
            </router-link>

            <router-link
              to="/gallery"
              class="p5-cmd-item min-h-[52px] px-5 py-3 bg-[#09090B] text-white border-2 border-white shadow-[5px_5px_0px_0px_#E60012] hover:bg-white hover:text-[#09090B] font-display text-xl tracking-wider"
            >
              <span class="inline-flex items-center justify-between w-full">
                <span>ARCHIVES</span>
                <span class="p5-cmd-arrow" aria-hidden="true">▶</span>
              </span>
            </router-link>

            <router-link
              to="/contact"
              class="p5-cmd-item min-h-[52px] px-5 py-3 bg-[#09090B] text-[#E60012] border-2 border-[#E60012] shadow-[5px_5px_0px_0px_#ffffff] hover:bg-[#E60012] hover:text-white hover:border-white font-display text-xl tracking-wider"
            >
              <span class="inline-flex items-center justify-between w-full">
                <span>SEND CARD</span>
                <span class="p5-cmd-arrow" aria-hidden="true">▶</span>
              </span>
            </router-link>
          </nav>
        </div>

        <!-- Right column: Dramatic P5 3D-Tilt Portrait Cutout -->
        <div class="lg:col-span-5 relative flex justify-center lg:justify-end pt-4 lg:pt-0">
          <!-- Outer wrapper handles entrance slam so 3D tilt never fights the animation -->
          <div class="p5-enter-portrait relative w-full max-w-[295px] sm:max-w-[350px] md:max-w-[395px] mx-auto" style="animation-delay: 140ms;">
            <div
              class="p5-tilt-card group relative w-full"
              :style="{ transform: tiltStyle }"
              @pointermove="onPortraitMove"
              @pointerleave="onPortraitLeave"
            >
              <!-- Layered P5 Comic Backing Slabs -->
              <div
                class="absolute -inset-2.5 bg-[#FFD400] border-4 border-[#09090B] transform rotate-[4.5deg] translate-x-2 translate-y-2 shadow-[8px_8px_0_#09090B]"
                aria-hidden="true"
              ></div>
              <div
                class="absolute -inset-2 bg-[#09090B] border-4 border-white transform -rotate-3"
                aria-hidden="true"
              ></div>

              <div
                class="relative aspect-[4/5] w-full bg-[#111115] border-4 border-[#09090B] overflow-hidden shadow-[12px_12px_0px_0px_#09090B]"
              >
                <!-- Subtle halftone & red glow behind portrait -->
                <div class="absolute inset-0 bg-[radial-gradient(circle_at_70%_25%,rgba(230,0,18,0.42),transparent_62%)]" aria-hidden="true"></div>
                <div class="absolute inset-0 p5-halftone-dark opacity-60" aria-hidden="true"></div>

                <img
                  :src="heroPortrait"
                  :alt="profile.real_name"
                  width="800"
                  height="1000"
                  fetchpriority="high"
                  class="relative z-[1] w-full h-full object-cover object-top filter contrast-125 grayscale group-hover:grayscale-0 group-hover:scale-[1.03] transition-all duration-500"
                />

                <!-- Inner white pinstripe border -->
                <div class="absolute inset-1.5 border-2 border-white/65 pointer-events-none z-[2]" aria-hidden="true"></div>

                <!-- Hover sheen sweep -->
                <div
                  class="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-[-20deg] z-[3] pointer-events-none"
                  aria-hidden="true"
                ></div>

                <!-- Bottom crimson ransom nameplate -->
                <div class="absolute bottom-4 left-4 right-4 z-[4] bg-[#09090B] border-2 border-white px-3 py-2 transform -skew-x-6 shadow-[4px_4px_0_#E60012] flex items-center justify-between">
                  <div class="transform skew-x-6">
                    <p class="font-mono-code text-[11px] text-[#FFD400] font-bold uppercase leading-none">
                      {{ profile.location }}
                    </p>
                    <p class="font-display text-lg text-white tracking-wider mt-0.5 leading-none">
                      LVL {{ profile.level }}
                    </p>
                  </div>
                  <img
                    src="https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914650/goblog/image/p5-logo-small.webp"
                    width="36"
                    height="36"
                    alt=""
                    aria-hidden="true"
                    class="w-9 h-9 object-contain transform skew-x-6"
                  />
                </div>
              </div>

              <!-- Authentic P5 Mask & Dagger accents positioned outside clipped frame -->
              <img
                src="https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914651/goblog/image/p5-mask.webp"
                width="144"
                height="144"
                alt=""
                aria-hidden="true"
                class="absolute -top-9 -right-6 md:-right-10 w-24 md:w-32 h-auto rotate-12 drop-shadow-[5px_5px_0px_#09090B] pointer-events-none z-20 transition-transform duration-300 group-hover:rotate-[20deg]"
              />
              <img
                src="https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914649/goblog/image/p5-dagger.webp"
                width="128"
                height="128"
                alt=""
                aria-hidden="true"
                class="p5-dagger-throw block absolute -top-7 -left-5 sm:-top-12 sm:-left-11 w-16 sm:w-24 md:w-28 h-auto drop-shadow-[4px_4px_0px_#09090B] pointer-events-none z-20"
              />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- DIAGONAL INK-CUT RIBBON DIVIDER -->
    <div class="relative bg-[#E60012] border-y-4 border-[#09090B] py-3 transform -skew-y-1 -mt-3 z-20 overflow-hidden">
      <div class="max-w-7xl mx-auto px-4 flex flex-wrap items-center justify-center md:justify-between gap-x-6 gap-y-1 font-display text-white tracking-widest text-sm md:text-lg uppercase">
        <span>NGAWI, INDONESIA</span>
        <span class="text-[#09090B]" aria-hidden="true">/</span>
        <span>INFORMATIKA UNESA</span>
        <span class="text-[#09090B]" aria-hidden="true">/</span>
        <span>STORY-DRIVEN RPG</span>
        <span class="text-[#09090B]" aria-hidden="true">/</span>
        <span>SHERLOCK HOLMES</span>
        <span class="text-[#09090B]" aria-hidden="true">/</span>
        <span>TAKE YOUR TIME</span>
      </div>
    </div>

    <!-- SECTION 2: CONFIDANT DOSSIER & SOCIAL STATS (LIVE FROM SUPABASE) -->
    <section class="relative bg-[#F7F4EF] py-20 md:py-28 overflow-hidden">
      <div class="absolute inset-0 p5-halftone-light pointer-events-none" aria-hidden="true"></div>

      <div class="relative z-10 max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <!-- Left: Player Dossier -->
        <div v-p5-reveal="'left'" class="lg:col-span-6 space-y-6">
          <div class="inline-block bg-[#09090B] text-white px-4 py-1 transform -skew-x-12 shadow-[5px_5px_0px_0px_#E60012]">
            <h2 class="transform skew-x-12 font-display text-3xl md:text-5xl tracking-wide uppercase">
              CONFIDANT <span class="text-[#E60012]">DOSSIER</span>
            </h2>
          </div>

          <p class="text-base md:text-lg text-[#09090B] leading-relaxed max-w-xl">
            Blog ini dibuat karena satu alasan sederhana: punya ruang di web yang sepenuhnya milik sendiri,
            bukan sekadar template. Di sini semua tulisan, foto kenangan, dan eksperimen disimpan dan dikelola langsung.
          </p>

          <dl class="bg-white border-4 border-[#09090B] p-6 shadow-[8px_8px_0px_0px_#09090B] space-y-3 font-sans">
            <div class="flex justify-between gap-4 border-b-2 border-[#09090B]/15 pb-2">
              <dt class="font-mono-code text-xs md:text-sm font-bold uppercase text-[#4A4A52]">Real Name</dt>
              <dd class="font-bold text-right text-[#09090B]">{{ profile.real_name }}</dd>
            </div>
            <div class="flex justify-between gap-4 border-b-2 border-[#09090B]/15 pb-2">
              <dt class="font-mono-code text-xs md:text-sm font-bold uppercase text-[#4A4A52]">Codename</dt>
              <dd class="font-bold text-right text-[#E60012]">{{ profile.codename }}</dd>
            </div>
            <div class="flex justify-between gap-4 border-b-2 border-[#09090B]/15 pb-2">
              <dt class="font-mono-code text-xs md:text-sm font-bold uppercase text-[#4A4A52]">Arcana</dt>
              <dd class="font-bold text-right text-[#09090B]">{{ profile.arcana }}</dd>
            </div>
            <div class="flex justify-between gap-4 border-b-2 border-[#09090B]/15 pb-2">
              <dt class="font-mono-code text-xs md:text-sm font-bold uppercase text-[#4A4A52]">Level</dt>
              <dd class="font-bold text-right text-[#09090B]">{{ profile.level }}</dd>
            </div>
            <div class="flex justify-between gap-4">
              <dt class="font-mono-code text-xs md:text-sm font-bold uppercase text-[#4A4A52]">Location</dt>
              <dd class="font-bold text-right text-[#09090B]">{{ profile.location }}</dd>
            </div>
          </dl>

          <router-link
            to="/about"
            class="inline-flex items-center gap-3 min-h-[48px] bg-[#09090B] text-white font-display text-lg tracking-wider px-6 py-2.5 border-2 border-[#09090B] transform -skew-x-12 shadow-[6px_6px_0px_0px_#E60012] hover:bg-[#E60012] transition-colors"
          >
            <span class="block transform skew-x-12">READ FULL BACKSTORY</span>
          </router-link>
        </div>

        <!-- Right: Persona 5 Social Stats Gauges -->
        <div v-p5-reveal="'right'" class="lg:col-span-6">
          <div class="bg-[#09090B] text-[#F7F4EF] border-4 border-[#09090B] p-6 md:p-8 shadow-[10px_10px_0px_0px_#E60012] transform lg:rotate-1">
            <div class="flex items-center justify-between border-b-4 border-[#E60012] pb-3 mb-6">
              <h3 class="font-display text-2xl md:text-3xl tracking-wider uppercase">
                SOCIAL STATS
              </h3>
              <span class="font-mono-code text-xs text-[#B8B8C2] uppercase">
                RANK / 5
              </span>
            </div>

            <div class="space-y-5">
              <div
                v-for="skill in profile.abilities"
                :key="skill.name"
                class="space-y-1.5"
              >
                <div class="flex items-baseline justify-between">
                  <span class="font-display text-lg md:text-xl tracking-wide uppercase text-white">
                    {{ skill.name }}
                  </span>
                  <span class="font-mono-code text-xs font-bold text-[#E60012]">
                    LV. {{ skill.level }}/5
                  </span>
                </div>
                <div class="p5-stat-track" :aria-label="`${skill.name} level ${skill.level} dari 5`">
                  <div
                    class="p5-stat-striped"
                    :class="{ 'is-yellow': skill.level >= 5 }"
                    :style="{ width: `${Math.min(100, (skill.level / 5) * 100)}%` }"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 3: LATEST MISSION LOGS (ASYMMETRIC EDITORIAL LAYOUT) -->
    <section class="relative bg-[#09090B] text-[#F7F4EF] py-20 md:py-28 border-t-4 border-[#E60012] overflow-hidden">
      <div class="absolute inset-0 p5-diagonal-stripes pointer-events-none" aria-hidden="true"></div>

      <div class="relative z-10 max-w-7xl mx-auto px-4 md:px-8">
        <div v-p5-reveal class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 border-b-2 border-white/20 pb-6">
          <div>
            <p class="font-mono-code text-xs uppercase tracking-widest text-[#E60012] font-bold mb-2">
              LATEST DISPATCH
            </p>
            <h2 class="font-display text-4xl md:text-6xl uppercase tracking-tight leading-none">
              MISSION <span class="text-[#E60012]">LOGS</span>
            </h2>
          </div>

          <router-link
            to="/blog"
            class="inline-flex items-center justify-center min-h-[48px] px-6 py-2.5 bg-[#F7F4EF] text-[#09090B] font-display text-lg tracking-wider transform -skew-x-12 border-2 border-[#09090B] shadow-[5px_5px_0px_0px_#E60012] hover:bg-[#E60012] hover:text-white transition-colors w-fit"
          >
            <span class="block transform skew-x-12">ALL MISSION LOGS</span>
          </router-link>
        </div>

        <div v-if="postsLoading" class="border-2 border-white/20 p-10 text-center font-mono-code text-sm text-[#B8B8C2]">
          Memuat tulisan terbaru dari database...
        </div>

        <div v-else-if="postsError" class="border-2 border-[#E60012] bg-[#09090B] p-8 text-center">
          <p class="font-display text-xl text-[#E60012] uppercase">Gagal Memuat Mission Logs</p>
          <p class="font-sans text-sm text-[#B8B8C2] mt-2">{{ postsError }}</p>
        </div>

        <div v-else-if="!featuredPost" class="border-2 border-white/20 p-10 text-center">
          <p class="font-display text-xl text-white uppercase">Belum Ada Tulisan</p>
          <p class="font-sans text-sm text-[#B8B8C2] mt-2">
            Tambahkan tulisan pertama lewat halaman Admin Hideout.
          </p>
        </div>

        <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <!-- Featured newest log -->
          <article v-p5-reveal="'left'" class="lg:col-span-7 group flex flex-col">
            <router-link
              :to="`/blog/${featuredPost.slug}`"
              class="flex-1 flex flex-col bg-[#F7F4EF] text-[#09090B] border-4 border-[#F7F4EF] shadow-[10px_10px_0px_0px_#E60012] hover:-translate-y-1 transition-transform overflow-hidden"
            >
              <div class="relative aspect-[16/10] w-full bg-[#09090B] overflow-hidden border-b-4 border-[#09090B]">
                <img
                  :src="optimizeImageUrl(featuredPost.cover_image, 1000) || 'https://placehold.co/800x500/09090B/FFFFFF/png?text=MISSION+LOG'"
                  :alt="featuredPost.title"
                  width="800"
                  height="500"
                  loading="lazy"
                  class="w-full h-full object-cover filter contrast-125 grayscale group-hover:grayscale-0 transition-all duration-500"
                />
                <span class="absolute top-4 left-4 bg-[#E60012] text-white font-mono-code text-xs font-bold uppercase px-3 py-1 transform -skew-x-12 border border-white">
                  <span class="block transform skew-x-12">{{ featuredPost.category || 'LOG' }}</span>
                </span>
              </div>

              <div class="p-6 md:p-8 flex-1 flex flex-col">
                <p class="font-mono-code text-xs font-bold text-[#4A4A52] uppercase">
                  {{ formatDateId(featuredPost.pub_date, 'long') }}
                </p>
                <h3 class="font-display text-2xl md:text-4xl uppercase leading-tight mt-2 group-hover:text-[#E60012] transition-colors">
                  {{ featuredPost.title }}
                </h3>
                <p class="text-sm md:text-base text-[#4A4A52] mt-3 line-clamp-3 flex-1">
                  {{ featuredPost.description }}
                </p>
                <span class="mt-5 font-display text-base tracking-wider uppercase text-[#E60012]">
                  BACA SELENGKAPNYA
                </span>
              </div>
            </router-link>
          </article>

          <!-- Stacked secondary logs -->
          <div v-p5-reveal="'right'" class="lg:col-span-5 flex flex-col gap-6">
            <article
              v-for="post in secondaryPosts"
              :key="post.id"
              class="flex-1 group"
            >
              <router-link
                :to="`/blog/${post.slug}`"
                class="h-full flex flex-col sm:flex-row bg-[#141418] border-2 border-white/25 hover:border-[#E60012] transition-colors overflow-hidden"
              >
                <div class="sm:w-40 aspect-[16/10] sm:aspect-auto shrink-0 bg-[#09090B] overflow-hidden border-b-2 sm:border-b-0 sm:border-r-2 border-white/20">
                  <img
                    :src="optimizeImageUrl(post.cover_image, 600) || 'https://placehold.co/400x300/09090B/FFFFFF/png?text=LOG'"
                    :alt="post.title"
                    width="400"
                    height="300"
                    loading="lazy"
                    class="w-full h-full object-cover filter grayscale contrast-125 group-hover:grayscale-0 transition-all duration-500"
                  />
                </div>
                <div class="p-5 flex flex-col justify-between flex-1">
                  <div>
                    <p class="font-mono-code text-[11px] font-bold uppercase text-[#E60012]">
                      {{ post.category || 'LOG' }} / {{ formatDateId(post.pub_date, 'short') }}
                    </p>
                    <h3 class="font-display text-xl uppercase leading-snug text-white mt-1.5 group-hover:text-[#E60012] transition-colors line-clamp-2">
                      {{ post.title }}
                    </h3>
                    <p class="text-xs text-[#B8B8C2] mt-2 line-clamp-2">
                      {{ post.description }}
                    </p>
                  </div>
                  <span class="mt-3 font-mono-code text-xs font-bold uppercase text-white group-hover:text-[#E60012]">
                    OPEN FILE
                  </span>
                </div>
              </router-link>
            </article>

            <router-link
              v-if="secondaryPosts.length === 0"
              to="/blog"
              class="flex-1 flex items-center justify-center border-2 border-dashed border-white/30 p-8 text-center hover:border-[#E60012] transition-colors"
            >
              <span class="font-display text-xl tracking-wider uppercase text-[#B8B8C2]">
                JELAJAHI ARSIP TULISAN
              </span>
            </router-link>
          </div>
        </div>
      </div>
    </section>

    <!-- FEATURED PROJECTS TEASER (Velvet Room Band) -->
    <section
      v-if="featuredProjects.length > 0"
      class="relative p5-bg-velvet text-[#F7F4EF] border-y-4 border-[#FFD400] py-14 md:py-18 overflow-hidden"
    >
      <div class="relative z-10 max-w-7xl mx-auto px-4 md:px-8">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 border-b-2 border-[#FFD400]/50 pb-4">
          <div>
            <p class="font-mono-code text-xs uppercase tracking-[0.2em] text-[#FFD400] font-bold mb-1">
              VELVET ROOM // PORTFOLIO
            </p>
            <h2 class="font-display text-4xl md:text-5xl uppercase tracking-tight">
              FEATURED <span class="text-[#FFD400]">PROJECTS</span>
            </h2>
          </div>

          <router-link
            to="/projects"
            class="inline-flex items-center min-h-[44px] px-5 py-2 bg-[#FFD400] text-[#09090B] border-2 border-[#09090B] font-display text-base tracking-wider transform -skew-x-12 shadow-[5px_5px_0px_0px_#E60012] hover:bg-white transition-colors"
          >
            <span class="block transform skew-x-12">VIEW ALL PROJECTS ▶</span>
          </router-link>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-7">
          <router-link
            v-for="proj in featuredProjects"
            :key="proj.id"
            to="/projects"
            class="group flex flex-col bg-[#09090B] border-2 border-white/80 shadow-[6px_6px_0_#FFD400] hover:shadow-[8px_8px_0_#E60012] hover:border-[#FFD400] hover:-translate-y-1 transition-all duration-200 overflow-hidden"
          >
            <div class="relative aspect-[16/10] w-full bg-[#101c3d] overflow-hidden border-b-2 border-white/20">
              <img
                :src="optimizeImageUrl(proj.cover_image, 700) || 'https://placehold.co/960x600/0c1733/FFD400/png?text=PROJECT'"
                :alt="proj.title"
                loading="lazy"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <span
                class="absolute bottom-2 right-2 px-2 py-0.5 border border-[#09090B] font-mono-code text-[10px] font-bold uppercase"
                :class="proj.status === 'COMPLETED' ? 'bg-[#FFD400] text-[#09090B]' : 'bg-[#E60012] text-white'"
              >
                {{ proj.status }}
              </span>
            </div>
            <div class="p-4 flex-1 flex flex-col gap-2">
              <h3 class="font-display text-xl uppercase text-white group-hover:text-[#FFD400] transition-colors">
                {{ proj.title }}
              </h3>
              <p class="font-sans text-xs text-[#C7D0E8] line-clamp-2 leading-relaxed">
                {{ proj.summary }}
              </p>
              <div class="flex flex-wrap gap-1 mt-auto pt-2">
                <span
                  v-for="tech in proj.tech_stack.slice(0, 3)"
                  :key="tech"
                  class="bg-[#12224d] text-[#FFD400] border border-[#FFD400]/40 px-1.5 py-0.5 font-mono-code text-[10px] font-bold uppercase"
                >
                  {{ tech }}
                </span>
              </div>
            </div>
          </router-link>
        </div>
      </div>
    </section>

    <!-- SECTION 4: CONFIDANTS & MEMORIES (3 ROTATING EVIDENCE FRAMES) -->
    <section class="relative bg-[#F7F4EF] py-20 md:py-28 overflow-hidden">
      <div class="max-w-7xl mx-auto px-4 md:px-8">
        <div v-p5-reveal class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <p class="font-mono-code text-xs uppercase tracking-widest text-[#E60012] font-bold mb-2">
              EVIDENCE BOARD
            </p>
            <h2 class="font-display text-4xl md:text-6xl uppercase tracking-tight leading-none text-[#09090B]">
              CONFIDANTS &amp; <span class="text-[#E60012]">MEMORIES</span>
            </h2>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <button
              v-if="slotImages[0].length > 1"
              type="button"
              class="min-h-[44px] px-4 py-2 bg-white text-[#09090B] border-2 border-[#09090B] font-mono-code text-xs font-bold uppercase hover:bg-[#09090B] hover:text-white transition-colors"
              @click="toggleSlideshow"
            >
              {{ slideshowPaused ? 'RESUME SLIDES' : 'PAUSE SLIDES' }}
            </button>

            <router-link
              to="/gallery"
              class="inline-flex items-center min-h-[44px] px-5 py-2 bg-[#E60012] text-white border-2 border-[#09090B] font-display text-base tracking-wider transform -skew-x-12 shadow-[5px_5px_0px_0px_#09090B] hover:bg-[#09090B] transition-colors"
            >
              <span class="block transform skew-x-12">OPEN ARCHIVES</span>
            </router-link>
          </div>
        </div>

        <div v-if="!memoriesLoaded" class="border-4 border-[#09090B] bg-white p-10 text-center font-mono-code text-sm">
          Memuat foto kenangan...
        </div>

        <div v-else-if="memoriesError" class="border-4 border-[#E60012] bg-white p-8 text-center">
          <p class="font-display text-xl text-[#E60012] uppercase">Gagal Memuat Memori</p>
          <p class="font-sans text-sm text-[#4A4A52] mt-2">{{ memoriesError }}</p>
        </div>

        <div v-else-if="slotImages[0].length === 0" class="border-4 border-[#09090B] bg-white p-10 text-center">
          <p class="font-display text-xl uppercase">Belum Ada Foto Memori</p>
          <p class="font-sans text-sm text-[#4A4A52] mt-2">Upload foto di tab Memories pada Admin Hideout.</p>
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
          <div
            v-for="(images, slotIndex) in slotImages"
            :key="slotIndex"
            v-p5-reveal
            class="group relative"
          >
            <div
              class="absolute inset-0 bg-[#E60012] transform translate-x-2.5 translate-y-2.5"
              :class="slotIndex % 2 === 0 ? 'rotate-1' : '-rotate-1'"
              aria-hidden="true"
            ></div>
            <div
              class="relative bg-white border-4 border-[#09090B] p-2 transform transition-transform duration-300 group-hover:rotate-0 group-hover:-translate-y-1"
              :class="slotIndex % 2 === 0 ? 'rotate-1' : '-rotate-1'"
            >
              <div class="relative aspect-[4/5] w-full bg-[#09090B] overflow-hidden border-2 border-[#09090B]">
                <transition-group name="p5-slide">
                  <img
                    v-for="(imgUrl, index) in images"
                    v-show="activeIndices[slotIndex] === index"
                    :key="`${slotIndex}-${index}-${imgUrl}`"
                    :src="optimizeImageUrl(imgUrl, 700)"
                    :alt="`Foto memori ${activeIndices[slotIndex] + 1}`"
                    width="700"
                    height="875"
                    loading="lazy"
                    class="absolute inset-0 w-full h-full object-cover object-center filter grayscale contrast-125 group-hover:grayscale-0 transition-all duration-500"
                  />
                </transition-group>
                <span class="absolute bottom-3 left-3 bg-[#09090B] text-white border-2 border-[#E60012] px-2.5 py-0.5 font-mono-code text-xs font-bold transform -skew-x-12 z-20">
                  <span class="block transform skew-x-12">LOG_{{ activeIndices[slotIndex] + 1 }}</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 5: CALLING CARD CTA -->
    <section class="relative bg-[#E60012] text-white border-y-4 border-[#09090B] py-16 md:py-24 overflow-hidden">
      <div class="absolute inset-0 p5-halftone-dark opacity-40 pointer-events-none" aria-hidden="true"></div>

      <div
        v-p5-reveal
        class="relative z-10 max-w-5xl mx-auto px-4 md:px-8 flex flex-col md:flex-row items-center justify-between gap-8"
      >
        <div class="text-center md:text-left">
          <p class="font-mono-code text-xs font-bold uppercase tracking-widest bg-[#09090B] text-white inline-block px-3 py-1 mb-4 transform -skew-x-12">
            <span class="block transform skew-x-12">CALLING CARD</span>
          </p>
          <h2 class="font-display text-4xl md:text-6xl uppercase leading-[0.95] drop-shadow-[4px_4px_0px_#09090B]">
            PUNYA IDE, CERITA,<br />ATAU MISI BARU?
          </h2>
          <p class="text-base md:text-lg mt-3 max-w-lg text-white">
            Kirim pesan langsung lewat Calling Card. Pesanmu masuk ke inbox Hideout Danny dan bisa juga dibuka lewat Gmail.
          </p>
        </div>

        <router-link
          to="/contact"
          class="shrink-0 inline-flex items-center justify-center min-h-[58px] px-8 py-4 bg-[#09090B] text-white border-4 border-white font-display text-2xl tracking-wider transform -skew-x-12 shadow-[8px_8px_0px_0px_#09090B] hover:bg-white hover:text-[#E60012] hover:border-[#09090B] transition-colors"
        >
          <span class="block transform skew-x-12">SEND CALLING CARD</span>
        </router-link>
      </div>
    </section>
  </div>
</template>

<style scoped>
.p5-dagger-throw {
  transform: rotate(-88deg);
  transform-origin: 72% 52%;
  animation: p5-dagger-slam 0.48s cubic-bezier(0.22, 1, 0.36, 1) 0.28s both;
}

@keyframes p5-dagger-slam {
  0% {
    opacity: 0;
    transform: translate(-110px, -110px) rotate(-108deg) scale(1.18);
  }
  65% {
    opacity: 1;
    transform: translate(3px, 3px) rotate(-83deg) scale(1);
  }
  82% {
    transform: translate(-2px, -2px) rotate(-91deg) scale(1);
  }
  100% {
    opacity: 1;
    transform: translate(0, 0) rotate(-88deg) scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .p5-dagger-throw {
    animation: none;
  }
}
</style>
