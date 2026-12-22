<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { fetchAboutProfile } from '@/services/api';
import { fallbackAbout } from '@/data/fallback';
import { renderMarkdown } from '@/lib/markdown';
import { optimizeImageUrl } from '@/lib/cloudinary';
import { useP5Sfx } from '@/composables/useP5Sfx';
import P5CutoutText from '@/components/P5CutoutText.vue';
import type { AboutProfile } from '@/types/models';

interface LoadoutItem {
  id: string;
  slot: string;
  title: string;
  subtitle: string;
  tags: string[];
  reason: string;
  accent: 'red' | 'yellow' | 'white';
}

type ChapterKey = 'origin' | 'gaming' | 'watchlist' | 'goal' | 'full';

const { sfxEnabled, playSfx, toggleSfx } = useP5Sfx();

const profile = ref<AboutProfile>(fallbackAbout);
const loading = ref(true);
const showModal = ref(false);
const activeLoadout = ref<LoadoutItem | null>(null);
const activeChapter = ref<ChapterKey>('origin');

const tiltStyle = ref('perspective(900px) rotateX(0deg) rotateY(0deg)');
const cardTilts = ref<Record<string, string>>({});

const backstoryHtml = computed(() => renderMarkdown(profile.value.backstory));

const portraitUrl = computed(() =>
  optimizeImageUrl(
    profile.value.hero_image || 'https://placehold.co/800x1000/09090B/E60012/png?text=PHANTOM+THIEF',
    1000,
  ),
);

const loadoutItems: LoadoutItem[] = [
  {
    id: 'games',
    slot: 'WEAPON',
    title: 'STORY-DRIVEN RPG',
    subtitle: 'Persona · RDR2 · AC · FF',
    tags: ['PC GAMING', 'NARRATIVE'],
    reason:
      'Lebih suka game PC yang fokus ke cerita, eksplorasi dunia, dan kepuasan menyelesaikan misi. Tidak ada kalah atau menang, yang ada TAMAT.',
    accent: 'red',
  },
  {
    id: 'series',
    slot: 'ACCESSORY',
    title: 'DETECTIVE MYSTERY',
    subtitle: 'Sherlock Holmes & Misteri',
    tags: ['MYSTERY', 'DEDUCTION'],
    reason:
      'Suka banget nonton series atau film dengan karakter detektif jenius dan teka-teki yang bikin ikut mikir sampai episode terakhir.',
    accent: 'yellow',
  },
  {
    id: 'anime',
    slot: 'SKILL CARD',
    title: 'ANIME FAVORIT',
    subtitle: 'Violet Evergarden',
    tags: ['ANIME', 'DRAMA'],
    reason:
      'Dulu hobi maraton anime dari pagi ke pagi saat sekolah. Violet Evergarden tetap jadi nomor satu karena ceritanya penuh emosi dari awal sampai akhir.',
    accent: 'white',
  },
];

const timelineItems = [
  { rank: 'R1', title: 'NGAWI', desc: 'Lahir 27 Agustus, besar di ujung timur Jawa Timur.', link: '' },
  { rank: 'R2', title: 'ERA SMA', desc: 'Kenangan & foto bareng teman sekelas.', link: '/gallery' },
  { rank: 'R3', title: 'UNESA', desc: 'Informatika: bikin aplikasi sendiri, bukan template.', link: '/blog' },
  { rank: 'R4', title: "DANNY'S PALACE", desc: 'Blog Vue + Supabase + Cloudinary bertema P5.', link: '/contact' },
];

const chapters: { key: ChapterKey; label: string; speaker: string; title: string; body: string }[] = [
  {
    key: 'origin',
    label: 'ORIGIN',
    speaker: 'CEHAA',
    title: 'PEMUDA ASAL NGAWI',
    body: 'Halo! Aku Danny Christian, besar di kota kecil Ngawi, Jawa Timur. Menerima ucapan dan kado setiap 27 Agustus. Sekarang lagi menikmati hidup dengan makan enak, kuliah, dan main game.',
  },
  {
    key: 'gaming',
    label: 'GAMING',
    speaker: 'CEHAA',
    title: 'CERITA > KOMPETITIF',
    body: 'Game kompetitif bikin tegang karena orientasinya menang. Aku lebih suka game PC seperti Persona (inspirasi blog ini!), RDR2, Assassin’s Creed, dan Final Fantasy karena fokusnya cerita & eksplorasi.',
  },
  {
    key: 'watchlist',
    label: 'WATCHLIST',
    speaker: 'CEHAA',
    title: 'DETEKTIF & ANIME',
    body: 'Senang banget nonton series bertema misteri, terutama Sherlock Holmes! Untuk anime, favorit sepanjang masa tetap Violet Evergarden yang penuh bawang dari awal sampai akhir.',
  },
  {
    key: 'goal',
    label: 'GOAL',
    speaker: 'CEHAA',
    title: 'INFORMATIKA UNESA',
    body: 'Blog ini salah satu alasan kenapa aku masuk Informatika UNESA: pengen bikin aplikasi sesuai mauku sendiri, bukan template. Doakan lulus tepat waktu, AMIN!',
  },
  {
    key: 'full',
    label: 'FULL LOG',
    speaker: 'DATABASE',
    title: 'BACKSTORY LENGKAP',
    body: '',
  },
];

interface ChatMsg {
  id: number;
  sender: 'visitor' | 'danny';
  label: string;
  avatar: string;
  text: string;
}

const chatMessages = ref<ChatMsg[]>([
  {
    id: 1,
    sender: 'visitor',
    label: 'VISITOR',
    avatar: '?',
    text: 'Kenapa repot-repot bikin blog sendiri dari nol?',
  },
  {
    id: 2,
    sender: 'danny',
    label: 'CEHAA',
    avatar: 'CH',
    text: 'Biar bisa custom semauku sendiri, bukan template. Sekalian jadi alasan masuk Informatika UNESA!',
  },
  {
    id: 3,
    sender: 'visitor',
    label: 'VISITOR',
    avatar: '?',
    text: 'Game sama tontonan favorit apa?',
  },
  {
    id: 4,
    sender: 'danny',
    label: 'CEHAA',
    avatar: 'CH',
    text: 'Persona 5, RDR2, Assassin’s Creed, Final Fantasy, Sherlock Holmes, dan Violet Evergarden!',
  },
]);

const quickQuestions = [
  {
    q: 'Asal dari mana?',
    a: 'Dari Ngawi, kota kecil di ujung timur Jawa Timur. Menerima kado setiap 27 Agustus!',
  },
  {
    q: 'Kenapa gak game kompetitif?',
    a: 'Orientasinya cuma menang jadi gak santai. Game cerita fokus eksplorasi, ada TAMAT-nya!',
  },
  {
    q: 'Boleh ajak ngobrol / collab?',
    a: 'Gas banget! Klik tombol SEND CALLING CARD di bawah biar langsung masuk ke Hideout.',
  },
];

let nextMsgId = 10;
const askQuickQuestion = (item: { q: string; a: string }) => {
  playSfx('confirm');
  chatMessages.value.push({
    id: nextMsgId++,
    sender: 'visitor',
    label: 'VISITOR',
    avatar: '?',
    text: item.q,
  });
  window.setTimeout(() => {
    playSfx('hover');
    chatMessages.value.push({
      id: nextMsgId++,
      sender: 'danny',
      label: profile.value.codename || 'CEHAA',
      avatar: 'CH',
      text: item.a,
    });
    // Keep the last 6 messages so the widget stays compact like P5 IM
    if (chatMessages.value.length > 6) {
      chatMessages.value = chatMessages.value.slice(-6);
    }
  }, 220);
};

const activeChapterData = computed(
  () => chapters.find((c) => c.key === activeChapter.value) ?? chapters[0],
);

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

const onCardMove = (id: string, e: PointerEvent) => {
  if (e.pointerType !== 'mouse') return;
  const el = e.currentTarget as HTMLElement;
  const r = el.getBoundingClientRect();
  const rx = ((e.clientY - r.top - r.height / 2) / (r.height / 2)) * -7;
  const ry = ((e.clientX - r.left - r.width / 2) / (r.width / 2)) * 7;
  cardTilts.value[id] = `perspective(700px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) skewX(-3deg) scale(1.03)`;
};

const onCardLeave = (id: string) => {
  cardTilts.value[id] = 'skewX(-3deg)';
};

// Dynamic SVG Pentagon Radar Chart computed from profile.abilities
const RADAR_CX = 150;
const RADAR_CY = 142;
const RADAR_R = 92;

const radarStats = computed(() => {
  const list = profile.value.abilities.slice(0, 5);
  const count = Math.max(3, list.length);
  return list.map((s, i) => {
    const angle = -Math.PI / 2 + (i * Math.PI * 2) / count;
    const ratio = Math.min(1, Math.max(0.12, s.level / 5));
    return {
      ...s,
      px: (RADAR_CX + Math.cos(angle) * RADAR_R * ratio).toFixed(1),
      py: (RADAR_CY + Math.sin(angle) * RADAR_R * ratio).toFixed(1),
      ox: (RADAR_CX + Math.cos(angle) * RADAR_R).toFixed(1),
      oy: (RADAR_CY + Math.sin(angle) * RADAR_R).toFixed(1),
      lx: (RADAR_CX + Math.cos(angle) * (RADAR_R + 26)).toFixed(1),
      ly: (RADAR_CY + Math.sin(angle) * (RADAR_R + 20)).toFixed(1),
    };
  });
});

const radarRings = computed(() => {
  const count = Math.max(3, profile.value.abilities.slice(0, 5).length);
  return [1, 0.75, 0.5, 0.25].map((scale) =>
    Array.from({ length: count }, (_, i) => {
      const angle = -Math.PI / 2 + (i * Math.PI * 2) / count;
      return `${(RADAR_CX + Math.cos(angle) * RADAR_R * scale).toFixed(1)},${(RADAR_CY + Math.sin(angle) * RADAR_R * scale).toFixed(1)}`;
    }).join(' '),
  );
});

const radarValuePoints = computed(() =>
  radarStats.value.map((s) => `${s.px},${s.py}`).join(' '),
);

const selectChapter = (key: ChapterKey) => {
  playSfx('confirm');
  activeChapter.value = key;
};

const openLoadoutModal = (item: LoadoutItem) => {
  playSfx('slash');
  activeLoadout.value = item;
};

const openBriefingModal = () => {
  playSfx('slash');
  showModal.value = true;
};

const closeModals = () => {
  playSfx('cancel');
  showModal.value = false;
  activeLoadout.value = null;
};

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && (showModal.value || activeLoadout.value)) {
    closeModals();
  }
};

onMounted(async () => {
  window.addEventListener('keydown', onKeydown);
  try {
    profile.value = await fetchAboutProfile();
    document.title = `Confidant: ${profile.value.codename}`;
  } finally {
    loading.value = false;
  }
});

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown);
});
</script>

<template>
  <div class="relative bg-[#F7F4EF] overflow-hidden">
    <!-- COMPACT CONFIDANT HERO -->
    <section class="relative bg-[#09090B] text-white overflow-hidden border-b-4 border-[#E60012]">
      <div class="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div class="p5-kinetic-stripes"></div>
        <div class="absolute inset-0 p5-halftone-dark"></div>
        <div
          class="absolute top-0 right-0 w-full lg:w-[44%] h-full bg-[#E60012] overflow-hidden"
          style="clip-path: polygon(24% 0, 100% 0, 100% 100%, 4% 100%);"
        >
          <div class="p5-kinetic-stripes-on-red"></div>
        </div>
        <svg
          viewBox="0 0 200 200"
          class="p5-hero-star-spin absolute -right-20 top-1/2 w-[400px] h-auto text-[#09090B] opacity-30"
          aria-hidden="true"
        >
          <polygon
            fill="currentColor"
            points="100,5 123,68 190,68 136,108 156,174 100,134 44,174 64,108 10,68 77,68"
          />
        </svg>
      </div>

      <div class="relative z-10 max-w-7xl mx-auto px-4 md:px-8 pt-5 pb-10 md:pb-12">
        <!-- Top HUD Bar -->
        <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div class="flex flex-wrap items-center gap-3">
            <div class="bg-[#09090B] border-2 border-white px-3.5 py-1 transform -skew-x-12 shadow-[4px_4px_0_#E60012] inline-flex items-center gap-2.5">
              <span class="font-display text-xl sm:text-2xl text-white leading-none transform skew-x-12">08/27</span>
              <span class="font-mono-code text-[10px] font-bold text-[#FFD400] uppercase leading-tight transform skew-x-12">
                BIRTHDAY · NGAWI
              </span>
            </div>
            <span class="bg-[#E60012] text-white border-2 border-white px-3 py-1 font-mono-code text-xs font-bold uppercase">
              ARCANA: {{ profile.arcana }}
            </span>
          </div>

          <button
            type="button"
            class="min-h-[40px] px-4 py-1 border-2 border-[#09090B] font-display text-sm tracking-wider uppercase transform -skew-x-12 shadow-[4px_4px_0_#09090B] transition-colors"
            :class="sfxEnabled ? 'bg-white text-[#09090B]' : 'bg-[#FFD400] text-[#09090B]'"
            @click="toggleSfx"
          >
            <span class="block transform skew-x-12">{{ sfxEnabled ? 'SFX: ON' : 'SFX: OFF' }}</span>
          </button>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div class="lg:col-span-8 space-y-4">
            <h1 class="p5-enter-left font-display uppercase leading-[0.95] text-5xl sm:text-6xl md:text-7xl">
              <P5CutoutText
                :text="(profile.codename || 'CEHAA').toUpperCase()"
                :palette="['white', 'red', 'yellow', 'black', 'white']"
              />
            </h1>

            <dl class="p5-enter-copy flex flex-wrap gap-3" style="animation-delay: 100ms;">
              <div class="bg-[#09090B] border-2 border-white/80 px-3.5 py-2 transform -skew-x-6">
                <dt class="font-mono-code text-[10px] uppercase text-[#FFD400] transform skew-x-6">Real Name</dt>
                <dd class="font-display text-base sm:text-lg text-white transform skew-x-6">{{ profile.real_name }}</dd>
              </div>
              <div class="bg-[#09090B] border-2 border-white/80 px-3.5 py-2 transform -skew-x-6">
                <dt class="font-mono-code text-[10px] uppercase text-[#FFD400] transform skew-x-6">Level</dt>
                <dd class="font-display text-base sm:text-lg text-white transform skew-x-6">{{ profile.level }}</dd>
              </div>
              <div class="bg-[#09090B] border-2 border-white/80 px-3.5 py-2 transform -skew-x-6">
                <dt class="font-mono-code text-[10px] uppercase text-[#FFD400] transform skew-x-6">Location</dt>
                <dd class="font-display text-base sm:text-lg text-white transform skew-x-6">{{ profile.location }}</dd>
              </div>
            </dl>

            <div class="p5-enter-up flex flex-wrap gap-3 pt-1" style="animation-delay: 160ms;">
              <button
                type="button"
                class="p5-cmd-item min-h-[46px] px-5 py-2 bg-[#FFD400] text-[#09090B] border-2 border-[#09090B] shadow-[5px_5px_0_#E60012] font-display text-base tracking-wider"
                @mouseenter="playSfx('hover')"
                @click="openBriefingModal"
              >
                <span class="inline-flex items-center gap-2">
                  <span>ALL-OUT ATTACK CARD</span>
                  <span class="p5-cmd-arrow" aria-hidden="true">▶</span>
                </span>
              </button>

              <router-link
                to="/contact"
                class="p5-cmd-item min-h-[46px] px-5 py-2 bg-[#E60012] text-white border-2 border-white shadow-[5px_5px_0_#09090B] font-display text-base tracking-wider"
                @mouseenter="playSfx('hover')"
              >
                <span class="inline-flex items-center gap-2">
                  <span>SEND CALLING CARD</span>
                  <span class="p5-cmd-arrow" aria-hidden="true">▶</span>
                </span>
              </router-link>
            </div>
          </div>

          <div class="lg:col-span-4 flex justify-center lg:justify-end pt-4 lg:pt-0">
            <!-- Outer wrapper handles entrance slam so 3D tilt never fights the animation -->
            <div class="p5-enter-portrait relative w-full max-w-[270px] sm:max-w-[295px]" style="animation-delay: 120ms;">
              <div
                class="p5-portrait-card group relative w-full cursor-pointer"
                :style="{ transform: tiltStyle }"
                @pointermove="onPortraitMove"
                @pointerleave="onPortraitLeave"
              >
                <!-- Layered P5 Comic Backing Slabs -->
                <div
                  class="absolute -inset-2 bg-[#E60012] border-4 border-[#09090B] transform rotate-[5deg] translate-x-2 translate-y-2 shadow-[6px_6px_0_#09090B]"
                  aria-hidden="true"
                ></div>
                <div
                  class="absolute -inset-1.5 bg-[#FFD400] border-4 border-[#09090B] transform -rotate-[3.5deg]"
                  aria-hidden="true"
                ></div>

                <!-- Chamfered Main Frame -->
                <div
                  class="relative aspect-[4/5] w-full bg-[#111115] border-4 border-[#09090B] shadow-[10px_10px_0_#09090B] overflow-hidden"
                >
                  <!-- Stylish P5 halftone + diagonal red accent behind portrait -->
                  <div class="absolute inset-0 bg-[radial-gradient(circle_at_70%_25%,rgba(230,0,18,0.45),transparent_62%)]" aria-hidden="true"></div>
                  <div class="absolute inset-0 p5-halftone-dark opacity-70" aria-hidden="true"></div>
                  <div
                    class="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#09090B] via-[#09090B]/80 to-transparent z-[2] pointer-events-none"
                    aria-hidden="true"
                  ></div>

                  <img
                    :src="portraitUrl"
                    :alt="profile.real_name"
                    width="800"
                    height="1000"
                    fetchpriority="high"
                    class="relative z-[1] w-full h-full object-cover object-top filter contrast-115 group-hover:scale-[1.04] transition-transform duration-300"
                  />

                  <!-- Inner white pinstripe border -->
                  <div class="absolute inset-1.5 border-2 border-white/70 pointer-events-none z-[3]" aria-hidden="true"></div>

                  <!-- Hover Comic Sheen Sweep -->
                  <div
                    class="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-[-20deg] z-[4] pointer-events-none"
                    aria-hidden="true"
                  ></div>

                  <!-- Bottom Slanted Confidant Nameplate -->
                  <div class="absolute bottom-3 left-3 right-3 z-[5] bg-[#09090B] border-2 border-white px-3 py-2 transform -skew-x-6 shadow-[4px_4px_0_#E60012] flex items-center justify-between gap-2">
                    <div class="transform skew-x-6 min-w-0">
                      <p class="font-mono-code text-[10px] font-bold text-[#FFD400] uppercase leading-none tracking-wider truncate">
                        {{ profile.arcana }}
                      </p>
                      <p class="font-display text-lg text-white leading-none mt-1 tracking-wide truncate">
                        {{ profile.codename || 'CEHAA' }}
                      </p>
                    </div>
                    <svg viewBox="0 0 24 24" class="w-5 h-5 text-[#E60012] shrink-0 transform skew-x-6" fill="currentColor" aria-hidden="true">
                      <polygon points="12,2 15,9 22,9 16.5,13.5 18.5,21 12,16.5 5.5,21 7.5,13.5 2,9 9,9" />
                    </svg>
                  </div>
                </div>

                <!-- Top-Left Tilted Rank Tape Badge -->
                <div
                  class="absolute -top-3.5 -left-3 z-20 bg-[#FFD400] text-[#09090B] border-[3px] border-[#09090B] px-3 py-1 transform -rotate-6 -skew-x-6 shadow-[4px_4px_0_#09090B]"
                >
                  <span class="block font-display text-xs sm:text-sm tracking-wider uppercase leading-none transform skew-x-6">
                    CONFIDANT ★ MAX
                  </span>
                </div>

                <!-- Floating P5 Mask outside clipped frame -->
                <img
                  src="https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914651/goblog/image/p5-mask.webp"
                  width="112"
                  height="112"
                  alt=""
                  aria-hidden="true"
                  class="absolute -top-8 -right-6 w-20 sm:w-24 h-auto rotate-12 pointer-events-none z-20 drop-shadow-[5px_5px_0_#09090B] transition-transform duration-300 group-hover:rotate-[20deg] group-hover:scale-105"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- COMPACT 2-COLUMN CONFIDANT CONSOLE (Dossier grid background) -->
    <section class="relative p5-bg-dossier py-10 md:py-14 overflow-hidden">
      <div class="absolute inset-0 p5-halftone-light opacity-50 pointer-events-none" aria-hidden="true"></div>

      <div class="relative z-10 max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <!-- LEFT COLUMN (5 cols): Social Stats Radar + Bars + Compact Timeline -->
        <div class="lg:col-span-5 space-y-6">
          <div class="bg-[#09090B] text-white border-4 border-[#09090B] p-5 shadow-[8px_8px_0_#E60012]">
            <div class="flex items-center justify-between border-b-2 border-[#E60012] pb-2 mb-4">
              <h2 class="font-display text-2xl uppercase tracking-wide">
                SOCIAL <span class="text-[#FFD400]">STATS</span>
              </h2>
              <span class="font-mono-code text-[11px] text-[#B8B8C2]">RANK / 5</span>
            </div>

            <div v-if="loading" class="py-8 text-center font-mono-code text-xs text-[#B8B8C2]">
              Memuat social stats...
            </div>

            <template v-else>
              <svg viewBox="0 0 300 284" class="w-full max-w-[260px] mx-auto h-auto mb-4" role="img" aria-label="Grafik radar Social Stats">
                <polygon
                  v-for="(pts, idx) in radarRings"
                  :key="idx"
                  :points="pts"
                  :fill="idx === 0 ? '#121216' : 'none'"
                  :stroke="idx === 0 ? '#FFFFFF' : 'rgba(255,255,255,0.22)'"
                  :stroke-width="idx === 0 ? 2 : 1"
                />
                <line
                  v-for="s in radarStats"
                  :key="`axis-${s.name}`"
                  :x1="RADAR_CX"
                  :y1="RADAR_CY"
                  :x2="s.ox"
                  :y2="s.oy"
                  stroke="rgba(255,255,255,0.2)"
                  stroke-width="1"
                />
                <polygon
                  :points="radarValuePoints"
                  fill="rgba(230, 0, 18, 0.58)"
                  stroke="#FFD400"
                  stroke-width="3"
                />
                <circle
                  v-for="s in radarStats"
                  :key="`dot-${s.name}`"
                  :cx="s.px"
                  :cy="s.py"
                  r="4.5"
                  fill="#FFD400"
                  stroke="#09090B"
                  stroke-width="2"
                />
                <text
                  v-for="s in radarStats"
                  :key="`lbl-${s.name}`"
                  :x="s.lx"
                  :y="s.ly"
                  text-anchor="middle"
                  dominant-baseline="middle"
                  fill="#FFFFFF"
                  class="font-display text-[12px] uppercase"
                >
                  {{ s.name }}
                </text>
              </svg>

              <div class="space-y-3">
                <div v-for="skill in profile.abilities" :key="skill.name" class="space-y-1">
                  <div class="flex items-center justify-between text-xs">
                    <span class="font-display text-base uppercase tracking-wide">{{ skill.name }}</span>
                    <span
                      class="font-mono-code font-bold px-1.5 py-0.5 text-[10px]"
                      :class="skill.level >= 5 ? 'bg-[#FFD400] text-[#09090B]' : 'bg-[#E60012] text-white'"
                    >
                      {{ skill.level >= 5 ? 'MAX' : `LV.${skill.level}` }}/5
                    </span>
                  </div>
                  <div class="p5-stat-track !h-3.5" :aria-label="`${skill.name} level ${skill.level} dari 5`">
                    <div
                      class="p5-stat-striped"
                      :class="{ 'is-yellow': skill.level >= 5 }"
                      :style="{ width: `${Math.min(100, (skill.level / 5) * 100)}%` }"
                    ></div>
                  </div>
                </div>
              </div>
            </template>
          </div>

          <!-- Compact Rank Timeline -->
          <div class="bg-[#09090B] text-white border-4 border-[#09090B] p-5 shadow-[8px_8px_0_#FFD400]">
            <h2 class="font-display text-xl uppercase tracking-wide border-b-2 border-[#FFD400] pb-2 mb-3">
              CONFIDANT <span class="text-[#E60012]">RANKS</span>
            </h2>
            <div class="space-y-2.5">
              <div
                v-for="step in timelineItems"
                :key="step.rank"
                class="flex items-center justify-between gap-3 bg-[#141418] border border-white/20 px-3 py-2"
              >
                <div class="flex items-center gap-3 min-w-0">
                  <span class="shrink-0 bg-[#FFD400] text-[#09090B] font-display text-sm px-2 py-0.5 transform -skew-x-12">
                    <span class="block transform skew-x-12">{{ step.rank }}</span>
                  </span>
                  <div class="min-w-0">
                    <p class="font-display text-base uppercase leading-tight truncate">{{ step.title }}</p>
                    <p class="font-sans text-xs text-[#B8B8C2] truncate">{{ step.desc }}</p>
                  </div>
                </div>
                <router-link
                  v-if="step.link"
                  :to="step.link"
                  class="shrink-0 font-mono-code text-[11px] font-bold text-[#FFD400] hover:text-[#E60012] uppercase"
                >
                  GO ▶
                </router-link>
              </div>
            </div>
          </div>
        </div>

        <!-- RIGHT COLUMN (7 cols): Persona 5 Dialogue Chat Bubble + Equipped Loadout -->
        <div class="lg:col-span-7 space-y-6">
          <!-- PERSONA 5 DIALOGUE CHAT BUBBLE -->
          <div class="relative">
            <!-- Chapter choice pills styled like P5 dialogue choices -->
            <div class="flex flex-wrap gap-2 mb-4" role="tablist" aria-label="Pilihan dialog">
              <button
                v-for="ch in chapters"
                :key="ch.key"
                type="button"
                role="tab"
                :aria-selected="activeChapter === ch.key"
                class="min-h-[40px] px-3.5 py-1 font-display text-sm tracking-wider uppercase border-2 border-[#09090B] transform -skew-x-12 transition-colors"
                :class="
                  activeChapter === ch.key
                    ? 'bg-[#E60012] text-white shadow-[4px_4px_0_#09090B]'
                    : 'bg-white text-[#09090B] hover:bg-[#FFD400]'
                "
                @mouseenter="playSfx('hover')"
                @click="selectChapter(ch.key)"
              >
                <span class="block transform skew-x-12">{{ ch.label }}</span>
              </button>
            </div>

            <!-- Jagged Comic Dialogue Box with Speaker Nameplate & Tail -->
            <div class="relative bg-[#09090B] text-white border-4 border-white shadow-[10px_10px_0_#E60012] p-6 sm:p-7">
              <!-- Speaker Nametag -->
              <div class="inline-block bg-[#F7F4EF] text-[#09090B] border-2 border-[#09090B] px-4 py-1 transform -skew-x-12 -rotate-1 -mt-10 mb-4 shadow-[4px_4px_0_#E60012]">
                <span class="block transform skew-x-12 font-display text-lg uppercase tracking-wider">
                  {{ activeChapterData.speaker }} // {{ activeChapterData.title }}
                </span>
              </div>

              <Transition name="p5-tab" mode="out-in">
                <div :key="activeChapterData.key" class="min-h-[120px]">
                  <div
                    v-if="activeChapterData.key === 'full'"
                    class="prose prose-invert max-w-none font-optima text-[#F7F4EF] text-sm sm:text-base leading-relaxed max-h-[320px] overflow-y-auto pr-2"
                    v-html="backstoryHtml"
                  ></div>

                  <p v-else class="font-optima text-lg sm:text-xl leading-relaxed text-[#F7F4EF]">
                    "{{ activeChapterData.body }}"
                  </p>
                </div>
              </Transition>

              <div class="mt-4 flex items-center justify-between border-t border-white/20 pt-3">
                <span class="font-mono-code text-[11px] text-[#FFD400] uppercase">
                  PILIH TOPIK DI ATAS UNTUK LANJUT DIALOG
                </span>
                <span class="font-display text-base text-[#E60012]" aria-hidden="true">▼</span>
              </div>
            </div>
          </div>

          <!-- COMPACT EQUIPPED LOADOUT ROW -->
          <div class="bg-[#E60012] border-4 border-[#09090B] p-5 shadow-[8px_8px_0_#09090B]">
            <div class="flex items-center justify-between mb-4">
              <h2 class="font-display text-2xl uppercase text-white tracking-wide drop-shadow-[2px_2px_0_#09090B]">
                EQUIPPED <span class="text-[#FFD400]">LOADOUT</span>
              </h2>
              <span class="font-mono-code text-[11px] font-bold text-white uppercase">KLIK DETAIL</span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button
                v-for="item in loadoutItems"
                :key="item.id"
                type="button"
                class="p5-tilt-card text-left bg-[#09090B] border-2 border-white p-4 shadow-[5px_5px_0_#09090B] transform -skew-x-3 flex flex-col justify-between gap-3"
                :style="{ transform: cardTilts[item.id] || 'skewX(-3deg)' }"
                @pointermove="(e) => onCardMove(item.id, e)"
                @pointerleave="onCardLeave(item.id)"
                @mouseenter="playSfx('hover')"
                @click="openLoadoutModal(item)"
              >
                <div class="transform skew-x-3 space-y-1.5">
                  <span
                    class="inline-block font-mono-code text-[10px] font-bold px-1.5 py-0.5 uppercase"
                    :class="
                      item.accent === 'red'
                        ? 'bg-[#E60012] text-white'
                        : item.accent === 'yellow'
                          ? 'bg-[#FFD400] text-[#09090B]'
                          : 'bg-white text-[#09090B]'
                    "
                  >
                    {{ item.slot }}
                  </span>
                  <h3 class="font-display text-lg uppercase text-white leading-tight">{{ item.title }}</h3>
                  <p class="font-sans text-xs text-[#B8B8C2]">{{ item.subtitle }}</p>
                </div>
                <span class="transform skew-x-3 font-display text-xs text-[#FFD400] uppercase">INSPECT ▶</span>
              </button>
            </div>
          </div>

          <!-- AUTHENTIC PERSONA 5 IM CHAT WIDGET (Left Black Questions -> Right White Replies) -->
          <div class="relative bg-[#D60011] border-4 border-[#09090B] p-4 sm:p-6 shadow-[8px_8px_0_#09090B] overflow-hidden">
            <div class="absolute inset-0 p5-halftone-dark opacity-25 pointer-events-none" aria-hidden="true"></div>

            <!-- IM Header Bar -->
            <div class="relative z-10 flex items-center justify-between mb-5">
              <div class="inline-flex items-center gap-2.5">
                <div class="bg-[#09090B] border-[3px] border-[#09090B] px-2.5 py-0.5 transform -rotate-6 shadow-[3px_3px_0_#FFFFFF]">
                  <span class="font-display text-2xl leading-none tracking-tight">
                    <span class="text-[#E60012]">I</span><span class="text-white">M</span>
                  </span>
                </div>
                <div class="bg-white text-[#09090B] border-2 border-[#09090B] px-3 py-1 transform -skew-x-6 shadow-[3px_3px_0_#09090B]">
                  <span class="block transform skew-x-6 font-mono-code text-[11px] font-bold uppercase leading-none">
                    {{ profile.codename || 'CEHAA' }} · Q&amp;A
                  </span>
                </div>
              </div>
              <span class="font-mono-code text-[10px] font-bold text-white uppercase bg-[#09090B] px-2 py-0.5 border border-white/70 -skew-x-6">
                <span class="block skew-x-6">ONLINE</span>
              </span>
            </div>

            <!-- 2-Way Messages with Diagonal Black Connectors -->
            <div class="relative z-10 space-y-6 pb-1">
              <!-- Vertical black spine running down the left side behind avatars -->
              <div
                class="absolute top-6 bottom-6 left-[20px] w-3 bg-[#09090B] -skew-x-2 pointer-events-none z-0"
                aria-hidden="true"
              ></div>

              <TransitionGroup name="p5-tab">
                <div
                  v-for="(msg, i) in chatMessages"
                  :key="msg.id"
                  class="relative"
                >
                  <!-- Thick black diagonal connector bars placed strictly in z-0 BEHIND bubbles -->
                  <div
                    v-if="msg.sender === 'danny'"
                    class="block absolute -top-5 sm:-top-6 left-7 sm:left-10 right-10 sm:right-20 h-2.5 sm:h-3 bg-[#09090B] rotate-[5deg] sm:rotate-[4.5deg] pointer-events-none z-0"
                    aria-hidden="true"
                  ></div>
                  <div
                    v-if="msg.sender === 'danny' && i < chatMessages.length - 1"
                    class="block absolute -bottom-5 sm:-bottom-6 left-7 sm:left-10 right-10 sm:right-20 h-2.5 sm:h-3 bg-[#09090B] -rotate-[5deg] sm:-rotate-[4.5deg] pointer-events-none z-0"
                    aria-hidden="true"
                  ></div>

                  <!-- LEFT: Incoming Question (Black bubble, white border, avatar on left) -->
                  <div
                    v-if="msg.sender === 'visitor'"
                    class="relative z-20 flex items-start gap-3 max-w-[92%] sm:max-w-[88%]"
                  >
                    <!-- Small tilted avatar -->
                    <div class="shrink-0 w-11 h-11 bg-[#FFD400] text-[#09090B] border-[3px] border-white shadow-[0_0_0_3px_#09090B] flex items-center justify-center transform -rotate-6 -skew-x-3 mt-2 relative z-20">
                      <span class="font-display text-lg transform skew-x-3">{{ msg.avatar }}</span>
                    </div>

                    <div class="relative flex-1 pt-3">
                      <!-- White tilted tag top-left -->
                      <span class="absolute top-0 left-3 z-30 bg-white text-[#09090B] border-2 border-[#09090B] px-2 py-0.5 font-mono-code text-[10px] font-bold uppercase tracking-wider transform -skew-x-12 shadow-[2px_2px_0_#09090B]">
                        <span class="block transform skew-x-12">{{ msg.label }}</span>
                      </span>

                      <!-- Spiky left tail -->
                      <svg class="absolute left-[-11px] top-6 w-4 h-5 z-20" viewBox="0 0 18 22" aria-hidden="true">
                        <polygon points="18,0 1,9 18,19" fill="#09090B" stroke="#FFFFFF" stroke-width="2.5" stroke-linejoin="miter" />
                      </svg>

                      <!-- Clean slanted black bubble (full crisp border, zero clipping) -->
                      <div class="relative z-10 bg-[#09090B] text-white border-[3px] border-white px-4 pt-3.5 pb-2.5 shadow-[5px_5px_0_#09090B] transform -skew-x-6">
                        <p class="font-sans font-bold text-xs sm:text-sm leading-snug transform skew-x-6">
                          {{ msg.text }}
                        </p>
                      </div>
                    </div>
                  </div>

                  <!-- RIGHT: Reply Bubble (White bubble, black border, black tag top-right, tail right) -->
                  <div
                    v-else
                    class="relative z-20 ml-auto max-w-[88%] sm:max-w-[78%] pt-3 pr-2"
                  >
                    <!-- Black tilted tag top-right -->
                    <span class="absolute top-0 right-4 z-30 bg-[#09090B] text-white border-2 border-white px-2.5 py-0.5 font-mono-code text-[10px] font-bold uppercase tracking-wider transform -skew-x-12 shadow-[2px_2px_0_#09090B]">
                      <span class="block transform skew-x-12">{{ profile.codename || 'CEHAA' }}</span>
                    </span>

                    <!-- Spiky right tail -->
                    <svg class="absolute right-[-3px] bottom-2.5 w-5 h-5 z-20" viewBox="0 0 20 20" aria-hidden="true">
                      <polygon points="0,3 19,11 1,18" fill="#FFFFFF" stroke="#09090B" stroke-width="3" stroke-linejoin="miter" />
                    </svg>

                    <!-- Slanted white reply bubble -->
                    <div class="relative z-10 bg-white text-[#09090B] border-[3px] border-[#09090B] px-4 pt-3.5 pb-2.5 shadow-[5px_5px_0_#09090B] transform -skew-x-3">
                      <p class="font-sans font-extrabold text-xs sm:text-sm leading-snug transform skew-x-3">
                        {{ msg.text }}
                      </p>
                    </div>
                  </div>
                </div>
              </TransitionGroup>
            </div>

            <!-- Interactive Quick-Ask Buttons styled like P5 IM input bar -->
            <div class="relative z-10 mt-6 pt-3 border-t-2 border-[#09090B]/35 flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap gap-1.5">
                <button
                  v-for="item in quickQuestions"
                  :key="item.q"
                  type="button"
                  class="min-h-[34px] px-2.5 py-1 bg-white text-[#09090B] border-2 border-[#09090B] shadow-[2px_2px_0_#09090B] font-mono-code text-[10px] font-bold hover:bg-[#FFD400] transition-colors transform -skew-x-6"
                  @mouseenter="playSfx('hover')"
                  @click="askQuickQuestion(item)"
                >
                  <span class="block transform skew-x-6">+ {{ item.q }}</span>
                </button>
              </div>

              <router-link
                to="/contact"
                class="inline-flex items-center gap-1.5 bg-white text-[#09090B] border-[3px] border-[#09090B] px-3.5 py-1.5 font-display text-sm tracking-wider transform -rotate-2 shadow-[4px_4px_0_#09090B] hover:bg-[#FFD400] transition-colors"
                @mouseenter="playSfx('hover')"
              >
                <span>SEND ▶</span>
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- LOADOUT DETAIL MODAL -->
    <Transition name="p5-tab">
      <div
        v-if="activeLoadout"
        role="dialog"
        aria-modal="true"
        :aria-label="activeLoadout.title"
        class="fixed inset-0 z-[9970] bg-black/85 flex items-center justify-center p-4"
        @click="closeModals"
      >
        <div
          class="relative w-full max-w-lg bg-[#09090B] text-white border-4 border-white shadow-[14px_14px_0_#FFD400] p-6 sm:p-8 transform -skew-x-2"
          @click.stop
        >
          <div class="absolute -top-5 left-4 bg-[#E60012] text-white px-4 py-1 font-display text-base uppercase border-2 border-white transform -rotate-2">
            {{ activeLoadout.slot }}
          </div>
          <button
            type="button"
            aria-label="Tutup modal"
            class="absolute -top-4 -right-3 w-11 h-11 bg-[#FFD400] text-[#09090B] font-display text-xl border-2 border-[#09090B] hover:bg-white transition-colors"
            @click="closeModals"
          >
            X
          </button>

          <div class="pt-4 space-y-4 transform skew-x-2">
            <h3 class="font-display text-3xl sm:text-4xl uppercase leading-none text-white">
              {{ activeLoadout.title }}
            </h3>
            <p class="font-mono-code text-xs text-[#FFD400] uppercase">{{ activeLoadout.subtitle }}</p>
            <p class="font-sans text-base leading-relaxed text-[#F7F4EF]">{{ activeLoadout.reason }}</p>
            <div class="flex flex-wrap gap-2 pt-2">
              <span
                v-for="tag in activeLoadout.tags"
                :key="tag"
                class="font-mono-code text-xs bg-[#E60012] text-white px-2.5 py-1 border border-white"
              >
                {{ tag }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <!-- ALL-OUT ATTACK BRIEFING MODAL -->
    <Transition name="p5-tab">
      <div
        v-if="showModal"
        role="dialog"
        aria-modal="true"
        aria-label="All-Out Attack Card"
        class="fixed inset-0 z-[9970] bg-black/85 flex items-center justify-center p-4"
        @click="closeModals"
      >
        <div
          class="relative w-full max-w-xl bg-[#09090B] text-white border-4 border-white shadow-[14px_14px_0_#E60012] p-6 sm:p-8 transform -skew-x-2"
          @click.stop
        >
          <div class="absolute -top-5 left-4 bg-[#FFD400] text-[#09090B] px-4 py-1 font-display text-lg uppercase border-2 border-[#09090B] transform -rotate-2">
            ALL-OUT ATTACK BRIEFING
          </div>

          <button
            type="button"
            aria-label="Tutup modal"
            class="absolute -top-4 -right-3 w-11 h-11 bg-[#E60012] text-white font-display text-xl border-2 border-white hover:bg-[#FFD400] hover:text-[#09090B] transition-colors"
            @click="closeModals"
          >
            X
          </button>

          <div class="pt-4 space-y-5 transform skew-x-2">
            <div class="border-b-4 border-[#E60012] pb-3">
              <p class="font-mono-code text-xs text-[#FFD400] uppercase">
                {{ profile.arcana }} / {{ profile.location }}
              </p>
              <h3 class="font-display text-4xl sm:text-5xl uppercase tracking-tight leading-none mt-1">
                {{ profile.codename }}
              </h3>
              <p class="font-sans text-sm text-[#B8B8C2] mt-1">{{ profile.real_name }} · LVL {{ profile.level }}</p>
            </div>

            <p class="font-sans text-sm sm:text-base leading-relaxed text-[#F7F4EF]">
              Ruang pribadi untuk menulis catatan perjalanan kuliah, cerita game RPG berbasis naratif, dan mengarsipkan kenangan.
            </p>

            <div class="flex flex-wrap gap-3 pt-2">
              <router-link
                to="/blog"
                class="min-h-[44px] inline-flex items-center px-5 py-2 bg-[#E60012] text-white border-2 border-white font-display tracking-wider hover:bg-[#FFD400] hover:text-[#09090B] transition-colors"
                @click="closeModals"
              >
                MISSION LOGS
              </router-link>
              <router-link
                to="/contact"
                class="min-h-[44px] inline-flex items-center px-5 py-2 bg-white text-[#09090B] border-2 border-[#09090B] font-display tracking-wider hover:bg-[#FFD400] transition-colors"
                @click="closeModals"
              >
                SEND CALLING CARD
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>
