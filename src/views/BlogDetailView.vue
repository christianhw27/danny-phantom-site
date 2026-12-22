<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { fetchPostBySlug, fetchPosts } from '@/services/api';
import { formatDateId, parsePostContent } from '@/lib/markdown';
import { optimizeImageUrl } from '@/lib/cloudinary';
import { useP5Sfx } from '@/composables/useP5Sfx';
import PhotoScroller from '@/components/PhotoScroller.vue';
import type { ContentBlock, Post, ScrollerImage } from '@/types/models';

interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

const route = useRoute();
const { playSfx } = useP5Sfx();

const post = ref<Post | null>(null);
const allPosts = ref<Post[]>([]);
const loading = ref(true);
const errorMsg = ref('');
const readProgress = ref(0);
const showTopBtn = ref(false);
const activeHeadingId = ref('');

// Reader preferences
const readerTheme = ref<'paper' | 'noir'>('paper');
const fontSize = ref<'sm' | 'md' | 'lg'>('md');
const mobileTocOpen = ref(false);
const copiedToast = ref(false);

// Multi-image Lightbox state
const lightboxItems = ref<ScrollerImage[]>([]);
const lightboxIndex = ref(-1);

let toastTimer: number | undefined;

const lightboxOpen = computed(() => lightboxIndex.value >= 0 && lightboxItems.value.length > 0);
const activeLightbox = computed<ScrollerImage | null>(() =>
  lightboxOpen.value ? (lightboxItems.value[lightboxIndex.value] ?? null) : null,
);

const slugifyHeading = (raw: string, index: number): string => {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
  return cleaned ? `sec-${index}-${cleaned}` : `sec-${index}`;
};

// Parse content blocks & inject deterministic IDs on h2/h3 for TOC
const parsedWithToc = computed<{ blocks: ContentBlock[]; toc: TocItem[] }>(() => {
  if (!post.value) return { blocks: [], toc: [] };
  const rawBlocks = parsePostContent(post.value.content);
  const toc: TocItem[] = [];
  let headingCounter = 0;

  const blocks = rawBlocks.map((block): ContentBlock => {
    if (block.type !== 'html') return block;
    const html = block.html.replace(
      /<(h[23])([^>]*)>([\s\S]*?)<\/\1>/gi,
      (_match, tag: string, attrs: string, inner: string) => {
        const plain = inner.replace(/<[^>]+>/g, '').trim();
        const level: 2 | 3 = tag.toLowerCase() === 'h2' ? 2 : 3;
        headingCounter += 1;
        const id = slugifyHeading(plain, headingCounter);
        if (plain) {
          toc.push({ id, text: plain, level });
        }
        const hasId = /\bid\s*=/.test(attrs);
        const nextAttrs = hasId ? attrs : `${attrs} id="${id}"`;
        return `<${tag}${nextAttrs}>${inner}</${tag}>`;
      },
    );
    return { type: 'html', html };
  });

  return { blocks, toc };
});

const contentBlocks = computed(() => parsedWithToc.value.blocks);
const tocItems = computed(() => parsedWithToc.value.toc);
const firstHtmlIndex = computed(() => contentBlocks.value.findIndex((b) => b.type === 'html'));

// Reading time & word count
const wordCount = computed(() => {
  if (!post.value) return 0;
  const text = post.value.content
    .replace(/```scroller[\s\S]*?```/g, ' ')
    .replace(/[#>*_`[\]()-]/g, ' ')
    .trim();
  if (!text) return 0;
  return text.split(/\s+/).length;
});

const readingMinutes = computed(() => Math.max(1, Math.ceil(wordCount.value / 200)));

// Previous & Next posts navigation
const currentIndex = computed(() => {
  if (!post.value) return -1;
  return allPosts.value.findIndex((p) => p.slug === post.value?.slug);
});

const prevPost = computed<Post | null>(() => {
  const idx = currentIndex.value;
  if (idx <= 0) return null;
  return allPosts.value[idx - 1] ?? null;
});

const nextPost = computed<Post | null>(() => {
  const idx = currentIndex.value;
  if (idx < 0 || idx >= allPosts.value.length - 1) return null;
  return allPosts.value[idx + 1] ?? null;
});

const fileCode = computed(() => {
  if (!post.value) return 'FILE-000';
  const idx = currentIndex.value >= 0 ? allPosts.value.length - currentIndex.value : 1;
  return `LOG-${String(idx).padStart(3, '0')}`;
});

const fontSizeClass = computed(() => {
  if (fontSize.value === 'sm') return 'p5-prose-sm';
  if (fontSize.value === 'lg') return 'p5-prose-lg';
  return 'p5-prose-md';
});

const onScroll = () => {
  const doc = document.documentElement;
  const max = doc.scrollHeight - window.innerHeight;
  readProgress.value = max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 100)) : 0;
  showTopBtn.value = window.scrollY > 420;

  // Scrollspy for TOC
  if (tocItems.value.length > 0) {
    let current = tocItems.value[0]?.id ?? '';
    for (const item of tocItems.value) {
      const el = document.getElementById(item.id);
      if (el && el.getBoundingClientRect().top <= 160) {
        current = item.id;
      }
    }
    activeHeadingId.value = current;
  }
};

const scrollToTop = () => {
  playSfx('confirm');
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const scrollToHeading = (id: string) => {
  playSfx('confirm');
  mobileTocOpen.value = false;
  const el = document.getElementById(id);
  if (el) {
    const top = el.getBoundingClientRect().top + window.scrollY - 110;
    window.scrollTo({ top, behavior: 'smooth' });
  }
};

const toggleTheme = () => {
  playSfx('confirm');
  readerTheme.value = readerTheme.value === 'paper' ? 'noir' : 'paper';
};

const cycleFontSize = (size: 'sm' | 'md' | 'lg') => {
  playSfx('hover');
  fontSize.value = size;
};

const copyShareLink = async () => {
  playSfx('confirm');
  try {
    await navigator.clipboard.writeText(window.location.href);
  } catch {
    const input = document.createElement('input');
    input.value = window.location.href;
    document.body.appendChild(input);
    input.select();
    document.execCommand('copy');
    document.body.removeChild(input);
  }
  copiedToast.value = true;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    copiedToast.value = false;
  }, 2200);
};

// Lightbox helpers (single or gallery set)
const openSingleLightbox = (src: string, caption = '') => {
  playSfx('confirm');
  lightboxItems.value = [{ src, alt: caption, caption }];
  lightboxIndex.value = 0;
  document.body.classList.add('overflow-hidden');
};

const openGalleryLightbox = (index: number, images: ScrollerImage[]) => {
  if (!images.length) return;
  playSfx('confirm');
  lightboxItems.value = images;
  lightboxIndex.value = Math.max(0, Math.min(index, images.length - 1));
  document.body.classList.add('overflow-hidden');
};

const lightboxPrev = () => {
  if (lightboxItems.value.length <= 1) return;
  playSfx('hover');
  lightboxIndex.value =
    (lightboxIndex.value - 1 + lightboxItems.value.length) % lightboxItems.value.length;
};

const lightboxNext = () => {
  if (lightboxItems.value.length <= 1) return;
  playSfx('hover');
  lightboxIndex.value = (lightboxIndex.value + 1) % lightboxItems.value.length;
};

const closeLightbox = () => {
  if (!lightboxOpen.value) return;
  playSfx('cancel');
  lightboxIndex.value = -1;
  lightboxItems.value = [];
  document.body.classList.remove('overflow-hidden');
};

const onArticleClick = (e: MouseEvent) => {
  const target = e.target as HTMLElement | null;
  if (
    target &&
    target.tagName === 'IMG' &&
    target.closest('.p5-article-content') &&
    !target.closest('.p5-evidence-deck')
  ) {
    const img = target as HTMLImageElement;
    if (img.src) {
      openSingleLightbox(img.src, img.alt || '');
    }
  }
};

const onKeydown = (e: KeyboardEvent) => {
  if (!lightboxOpen.value) return;
  if (e.key === 'Escape') closeLightbox();
  else if (e.key === 'ArrowLeft') lightboxPrev();
  else if (e.key === 'ArrowRight') lightboxNext();
};

async function loadPost() {
  loading.value = true;
  errorMsg.value = '';
  readProgress.value = 0;
  activeHeadingId.value = '';
  try {
    const slug = String(route.params.slug ?? '');
    const [data, list] = await Promise.all([
      fetchPostBySlug(slug),
      allPosts.value.length > 0 ? Promise.resolve(allPosts.value) : fetchPosts(false),
    ]);
    post.value = data;
    allPosts.value = list;
    document.title = data ? `${data.title} | Danny's Palace` : 'Mission Log Not Found';
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Gagal memuat artikel.';
  } finally {
    loading.value = false;
  }
}

watch(() => route.params.slug, loadPost, { immediate: true });

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('keydown', onKeydown);
});

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll);
  window.removeEventListener('keydown', onKeydown);
  window.clearTimeout(toastTimer);
  document.body.classList.remove('overflow-hidden');
});
</script>

<template>
  <div class="p5-reader-desk relative min-h-screen overflow-x-clip">
    <!-- Top Reading Progress Bar under Navbar -->
    <div
      class="fixed top-20 left-0 right-0 h-1.5 bg-[#09090B] border-b border-white/15 z-40"
      aria-hidden="true"
    >
      <div
        class="h-full p5-progress-fill origin-left transition-transform duration-75 relative"
        :style="{ transform: `scaleX(${readProgress / 100})` }"
      >
        <span
          v-if="readProgress > 0"
          class="absolute right-0 top-0 bottom-0 w-2 bg-[#FFD400]"
        ></span>
      </div>
    </div>

    <!-- Copy Link Toast -->
    <transition name="p5-toast">
      <div
        v-if="copiedToast"
        role="status"
        class="fixed top-28 right-4 md:right-8 z-50 bg-[#FFD400] text-[#09090B] border-4 border-[#09090B] px-5 py-2.5 font-display text-lg tracking-wider uppercase transform -skew-x-12 shadow-[6px_6px_0_#E60012]"
      >
        <span class="block transform skew-x-12">LINK COPIED!</span>
      </div>
    </transition>

    <!-- Floating Back-to-Top & Mobile Quick Progress -->
    <transition name="p5-tab">
      <button
        v-if="post && !loading && showTopBtn"
        type="button"
        aria-label="Kembali ke atas"
        class="fixed bottom-5 right-4 md:right-6 z-40 bg-[#E60012] text-white border-2 border-white px-4 py-2 font-display text-sm tracking-wider uppercase transform -skew-x-12 shadow-[5px_5px_0_#09090B] hover:bg-[#FFD400] hover:text-[#09090B] hover:-translate-y-0.5 transition-all cursor-pointer flex items-center gap-2"
        @click="scrollToTop"
      >
        <span class="transform skew-x-12 font-mono-code text-[11px] font-bold text-[#FFD400] lg:hidden">
          {{ readProgress }}%
        </span>
        <span class="block transform skew-x-12">TOP ▲</span>
      </button>
    </transition>

    <!-- Loading State -->
    <div v-if="loading" class="relative z-10 max-w-4xl mx-auto px-4 pt-24 pb-28">
      <div class="bg-[#F7F4EF] border-4 border-[#09090B] p-12 md:p-16 text-center shadow-[12px_12px_0_#E60012]">
        <div class="inline-block bg-[#09090B] text-[#FFD400] px-5 py-1.5 font-display text-2xl tracking-widest uppercase transform -skew-x-12 animate-pulse mb-3">
          <span class="block transform skew-x-12">DECRYPTING...</span>
        </div>
        <p class="font-mono-code text-xs uppercase tracking-widest text-[#4A4A52]">
          Accessing Phantom Thieves Archive
        </p>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="errorMsg || !post" class="relative z-10 max-w-3xl mx-auto px-4 pt-24 pb-28">
      <div class="bg-[#F7F4EF] border-4 border-[#E60012] p-10 md:p-14 text-center shadow-[12px_12px_0_#09090B]">
        <div class="inline-block bg-[#E60012] text-white px-4 py-1 font-mono-code text-xs font-bold uppercase transform -skew-x-12 mb-4">
          <span class="block transform skew-x-12">ERROR 404 // ARCHIVE</span>
        </div>
        <h1 class="font-display text-4xl md:text-5xl text-[#09090B] uppercase">FILE NOT FOUND</h1>
        <p class="font-sans text-[#4A4A52] mt-3 max-w-md mx-auto">
          {{ errorMsg || 'Mission Log ini tidak ditemukan atau sudah dihapus.' }}
        </p>
        <router-link
          to="/blog"
          class="inline-flex items-center mt-6 bg-[#09090B] text-[#FFD400] px-6 py-2.5 font-display text-lg uppercase transform -skew-x-12 hover:bg-[#E60012] hover:text-white transition-colors"
        >
          <span class="block transform skew-x-12">RETURN TO TARGETS</span>
        </router-link>
      </div>
    </div>

    <template v-else>
      <!-- =========================================================
           1. FULL-BLEED CINEMATIC SPLIT HERO STAGE
      ========================================================== -->
      <section class="p5-hero-stage relative overflow-hidden pt-10 pb-16 md:pt-14 md:pb-24">
        <!-- Dynamic Background Layers -->
        <div class="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div class="p5-hero-stripes"></div>
          <div class="absolute inset-0 p5-halftone-dark opacity-40"></div>
          <div
            class="font-display text-[20vw] leading-none text-white/[0.035] uppercase select-none whitespace-nowrap absolute -top-6 -left-8 -rotate-6"
          >
            {{ post.category || 'ARCHIVE' }}
          </div>
          <!-- Giant rotating 5-point P5 star -->
          <svg viewBox="0 0 200 200" class="p5-hero-star hidden md:block" fill="none">
            <polygon
              points="100,6 124,72 194,72 138,112 159,178 100,138 41,178 62,112 6,72 76,72"
              fill="#E60012"
              fill-opacity="0.18"
              stroke="#FFD400"
              stroke-opacity="0.22"
              stroke-width="2"
            />
          </svg>
        </div>

        <div class="relative z-10 max-w-7xl mx-auto px-4 md:px-8">
          <!-- Top Breadcrumb Strip -->
          <div class="flex flex-wrap items-center justify-between gap-3 mb-7 md:mb-10">
            <router-link
              to="/blog"
              class="inline-flex items-center min-h-[40px] bg-[#E60012] text-white px-4 py-1.5 font-display text-sm sm:text-base tracking-wider transform -skew-x-12 border-2 border-white hover:bg-[#FFD400] hover:text-[#09090B] hover:-translate-x-0.5 shadow-[4px_4px_0_#09090B] transition-all"
              @mouseenter="playSfx('hover')"
              @click="playSfx('cancel')"
            >
              <span class="block transform skew-x-12">◀ ALL LOGS</span>
            </router-link>

            <div class="flex flex-wrap items-center gap-2 font-mono-code text-[11px] font-bold uppercase tracking-widest">
              <span class="bg-[#FFD400] text-[#09090B] border-2 border-[#09090B] px-2.5 py-1 transform -skew-x-12 shadow-[3px_3px_0_#E60012]">
                <span class="block transform skew-x-12">{{ fileCode }}</span>
              </span>
              <span class="bg-white/10 text-white border border-white/35 px-2.5 py-1 transform -skew-x-12">
                <span class="block transform skew-x-12">~{{ readingMinutes }} MIN READ</span>
              </span>
            </div>
          </div>

          <!-- Split Grid: Left Typography / Right Layered Exhibit Frame -->
          <div
            class="grid gap-8 lg:gap-12 items-center"
            :class="post.cover_image ? 'lg:grid-cols-12' : 'max-w-4xl'"
          >
            <!-- Left: Title & Dossier Metadata -->
            <div :class="post.cover_image ? 'lg:col-span-7' : ''">
              <div class="flex flex-wrap items-center gap-2.5 mb-5">
                <span class="inline-block bg-[#E60012] text-white border-2 border-white px-3 py-0.5 font-mono-code text-xs font-bold uppercase transform -skew-x-12">
                  <span class="block transform skew-x-12">CLASSIFIED LOG</span>
                </span>
                <router-link
                  :to="`/category/${encodeURIComponent(post.category || 'Uncategorized')}`"
                  class="inline-block bg-white text-[#09090B] border-2 border-[#09090B] px-3 py-0.5 font-mono-code text-xs font-bold uppercase transform -skew-x-12 hover:bg-[#FFD400] transition-colors"
                >
                  <span class="block transform skew-x-12">{{ post.category || 'UNCATEGORIZED' }}</span>
                </router-link>
              </div>

              <h1 class="font-display text-white uppercase leading-[0.94] tracking-tight text-4xl sm:text-5xl md:text-6xl xl:text-[4.25rem] break-words p5-hero-title">
                {{ post.title }}
              </h1>

              <!-- Crimson/Yellow Diagonal Accent Bar -->
              <div class="flex items-center gap-2 my-5" aria-hidden="true">
                <span class="h-2 w-24 bg-[#E60012] transform -skew-x-12"></span>
                <span class="h-2 w-10 bg-[#FFD400] transform -skew-x-12"></span>
                <span class="h-2 w-3 bg-white transform -skew-x-12"></span>
              </div>

              <p
                v-if="post.description"
                class="text-base sm:text-lg md:text-xl leading-relaxed text-[#E9E4DC] italic max-w-[58ch] mb-7"
              >
                {{ post.description }}
              </p>

              <!-- Metadata Chips -->
              <div class="flex flex-wrap items-center gap-2.5 font-mono-code text-[11px] font-bold uppercase tracking-wider">
                <span class="bg-[#09090B] text-white border border-white/30 px-3 py-1.5 transform -skew-x-6">
                  <span class="block transform skew-x-6">
                    <span class="text-[#FFD400] mr-1">DATE:</span>{{ formatDateId(post.pub_date, 'long') }}
                  </span>
                </span>
                <span
                  v-if="post.author"
                  class="bg-[#09090B] text-white border border-white/30 px-3 py-1.5 transform -skew-x-6"
                >
                  <span class="block transform skew-x-6">
                    <span class="text-[#E60012] mr-1">BY:</span>{{ post.author }}
                  </span>
                </span>
                <span class="bg-[#09090B] text-white border border-white/30 px-3 py-1.5 transform -skew-x-6">
                  <span class="block transform skew-x-6">
                    <span class="text-[#FFD400] mr-1">WORDS:</span>{{ wordCount }}
                  </span>
                </span>
              </div>
            </div>

            <!-- Right: Clean Sharp Hero Cover Photo -->
            <div v-if="post.cover_image" class="lg:col-span-5 flex justify-center lg:justify-end">
              <button
                type="button"
                class="group relative w-full max-w-[460px] text-left cursor-zoom-in focus:outline-none border-2 border-white/80 bg-[#09090B] shadow-[6px_6px_0_#E60012] overflow-hidden transition-transform duration-300 hover:-translate-y-0.5"
                :aria-label="`Perbesar gambar sampul ${post.title}`"
                @click="openSingleLightbox(optimizeImageUrl(post.cover_image, 1400), post.title)"
              >
                <div class="aspect-[16/10] w-full overflow-hidden relative bg-[#121216]">
                  <img
                    :src="optimizeImageUrl(post.cover_image, 1100)"
                    :alt="post.title"
                    fetchpriority="high"
                    class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span class="absolute bottom-2.5 right-2.5 bg-[#09090B]/80 text-white px-2.5 py-0.5 font-mono-code text-[10px] font-bold uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">
                    ZOOM ⤢
                  </span>
                </div>
              </button>
            </div>
          </div>
        </div>

        <!-- Angled P5 Diagonal Slash Divider into Reading Stage -->
        <div class="absolute bottom-0 left-0 right-0 leading-none pointer-events-none" aria-hidden="true">
          <svg viewBox="0 0 1440 56" preserveAspectRatio="none" class="w-full h-8 md:h-14 block">
            <polygon points="0,56 1440,12 1440,56" fill="#0D0D11" />
            <polygon points="0,50 1440,6 1440,14 0,56" fill="#E60012" />
          </svg>
        </div>
      </section>

      <!-- =========================================================
           2. WIDE 2-COLUMN READING STAGE (Sticky Rail + Editorial Body)
      ========================================================== -->
      <div class="relative z-10 max-w-7xl mx-auto px-4 md:px-8 pt-6 pb-28 md:pt-10 md:pb-24">
        <!-- Mobile Reader Controls Strip -->
        <div class="lg:hidden mb-6 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2 bg-[#09090B] border-2 border-white p-2.5 shadow-[5px_5px_0_#E60012]">
            <div class="flex items-center gap-1" role="group" aria-label="Ukuran huruf">
              <button
                v-for="s in (['sm', 'md', 'lg'] as const)"
                :key="s"
                type="button"
                class="px-2.5 py-1 font-mono-code text-xs font-bold transition-colors cursor-pointer"
                :class="fontSize === s ? 'bg-[#E60012] text-white' : 'text-white/70 hover:text-white'"
                :aria-pressed="fontSize === s"
                @click="cycleFontSize(s)"
              >
                {{ s === 'sm' ? 'A-' : s === 'md' ? 'A' : 'A+' }}
              </button>
            </div>

            <div class="flex items-center gap-2">
              <button
                type="button"
                class="px-3 py-1 font-mono-code text-xs font-bold uppercase border border-white/30 cursor-pointer"
                :class="readerTheme === 'noir' ? 'bg-[#FFD400] text-[#09090B]' : 'text-white'"
                @click="toggleTheme"
              >
                {{ readerTheme === 'paper' ? 'NOIR' : 'PAPER' }}
              </button>
              <button
                type="button"
                class="px-3 py-1 font-mono-code text-xs font-bold uppercase bg-[#E60012] text-white cursor-pointer"
                @click="copyShareLink"
              >
                SHARE
              </button>
            </div>
          </div>

          <!-- Mobile Collapsible TOC -->
          <div v-if="tocItems.length >= 2" class="bg-[#09090B] border-2 border-[#FFD400]">
            <button
              type="button"
              class="w-full flex items-center justify-between px-4 py-2.5 font-display text-base tracking-wider uppercase text-white cursor-pointer"
              :aria-expanded="mobileTocOpen"
              @click="mobileTocOpen = !mobileTocOpen; playSfx('hover')"
            >
              <span>INDEX ({{ tocItems.length }})</span>
              <span class="font-mono-code text-xs text-[#FFD400]">{{ mobileTocOpen ? 'HIDE ▲' : 'OPEN ▼' }}</span>
            </button>
            <ul v-show="mobileTocOpen" class="border-t border-white/20 px-4 py-2.5 space-y-1.5">
              <li
                v-for="(item, i) in tocItems"
                :key="item.id"
                :class="item.level === 3 ? 'pl-4' : ''"
              >
                <button
                  type="button"
                  class="w-full text-left py-1 font-mono-code text-xs text-white/85 hover:text-[#FFD400] cursor-pointer"
                  @click="scrollToHeading(item.id)"
                >
                  <span class="text-[#E60012] font-bold mr-2">
                    {{ item.level === 2 ? String(i + 1).padStart(2, '0') : '▸' }}
                  </span>
                  {{ item.text }}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <!-- Desktop Asymmetric Grid -->
        <div class="lg:grid lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)] gap-8 xl:gap-10 items-start">
          <!-- LEFT: Sticky Tactical Rail (Desktop) -->
          <aside class="hidden lg:flex flex-col gap-5 sticky top-28 self-start" aria-label="Navigasi dan kontrol baca">
            <!-- Reading Progress Card -->
            <div class="bg-[#09090B] border-2 border-white p-4 shadow-[6px_6px_0_#E60012]">
              <div class="flex items-center justify-between mb-2">
                <span class="font-mono-code text-[10px] font-bold uppercase tracking-widest text-white/65">
                  {{ fileCode }} STATUS
                </span>
                <span class="font-display text-2xl leading-none text-[#FFD400] tabular-nums">
                  {{ readProgress }}%
                </span>
              </div>
              <div class="h-2.5 w-full bg-white/10 border border-white/25 overflow-hidden">
                <div
                  class="h-full p5-progress-fill transition-all duration-100"
                  :style="{ width: `${readProgress}%` }"
                ></div>
              </div>
              <div class="mt-2.5 flex items-center justify-between font-mono-code text-[10px] text-white/60 uppercase">
                <span>~{{ readingMinutes }} MIN</span>
                <span>{{ wordCount }} WORDS</span>
              </div>
            </div>

            <!-- Scrollspy Mission Briefing Index -->
            <nav
              v-if="tocItems.length >= 2"
              aria-label="Daftar isi artikel"
              class="bg-[#09090B] border-2 border-white/85 p-4 shadow-[6px_6px_0_#FFD400]"
            >
              <div class="flex items-center gap-2 pb-2.5 mb-3 border-b border-white/20">
                <span class="inline-block w-2 h-2 bg-[#E60012] transform rotate-45"></span>
                <span class="font-display text-base tracking-wider uppercase text-white">
                  BRIEFING INDEX
                </span>
              </div>
              <ul class="space-y-1.5 max-h-[38vh] overflow-y-auto pr-1">
                <li
                  v-for="(item, i) in tocItems"
                  :key="item.id"
                  :class="item.level === 3 ? 'pl-4' : ''"
                >
                  <button
                    type="button"
                    class="w-full text-left flex items-baseline gap-2 py-1 px-2 font-mono-code text-xs leading-snug transition-all border-l-2 cursor-pointer"
                    :class="
                      activeHeadingId === item.id
                        ? 'border-[#FFD400] bg-white/10 text-[#FFD400] font-bold'
                        : 'border-transparent text-white/75 hover:text-white hover:border-[#E60012]'
                    "
                    @click="scrollToHeading(item.id)"
                  >
                    <span class="text-[#E60012] font-bold shrink-0">
                      {{ item.level === 2 ? String(i + 1).padStart(2, '0') : '▸' }}
                    </span>
                    <span class="line-clamp-2">{{ item.text }}</span>
                  </button>
                </li>
              </ul>
            </nav>

            <!-- Reader Controls Deck -->
            <div class="bg-[#09090B] border-2 border-white/85 p-4 space-y-3">
              <div class="font-mono-code text-[10px] font-bold uppercase tracking-widest text-white/60">
                READER DECK
              </div>

              <!-- Font Size -->
              <div class="grid grid-cols-3 gap-1.5" role="group" aria-label="Ukuran huruf">
                <button
                  v-for="s in (['sm', 'md', 'lg'] as const)"
                  :key="s"
                  type="button"
                  class="py-1.5 font-mono-code text-xs font-bold border transition-colors cursor-pointer"
                  :class="
                    fontSize === s
                      ? 'bg-[#E60012] text-white border-[#E60012]'
                      : 'bg-transparent text-white/75 border-white/25 hover:border-white hover:text-white'
                  "
                  :aria-pressed="fontSize === s"
                  @click="cycleFontSize(s)"
                >
                  {{ s === 'sm' ? 'A-' : s === 'md' ? 'A' : 'A+' }}
                </button>
              </div>

              <!-- Theme Toggle -->
              <button
                type="button"
                class="w-full py-2 px-3 font-display text-sm tracking-wider uppercase border-2 transition-all cursor-pointer flex items-center justify-between"
                :class="
                  readerTheme === 'noir'
                    ? 'bg-[#FFD400] text-[#09090B] border-[#FFD400]'
                    : 'bg-transparent text-white border-white/40 hover:border-[#FFD400] hover:text-[#FFD400]'
                "
                @click="toggleTheme"
              >
                <span>MODE</span>
                <span>{{ readerTheme === 'paper' ? 'PAPER → NOIR' : 'NOIR → PAPER' }}</span>
              </button>

              <!-- Share -->
              <button
                type="button"
                class="w-full py-2 px-3 font-display text-sm tracking-wider uppercase bg-[#E60012] text-white border-2 border-white hover:bg-[#FFD400] hover:text-[#09090B] transition-colors cursor-pointer"
                @click="copyShareLink"
              >
                COPY LINK ↗
              </button>
            </div>

            <!-- Tags -->
            <div v-if="post.tags && post.tags.length > 0" class="flex flex-wrap gap-1.5">
              <span
                v-for="tag in post.tags"
                :key="tag"
                class="bg-[#09090B] text-[#FFD400] border border-white/30 font-mono-code font-bold text-[10px] px-2.5 py-1 transform -skew-x-6"
              >
                <span class="block transform skew-x-6">#{{ tag }}</span>
              </span>
            </div>
          </aside>

          <!-- RIGHT: Editorial Reading Canvas -->
          <article class="min-w-0">
            <div
              class="p5-dossier-sheet relative border-4 p-5 sm:p-8 md:p-11 xl:p-12 transition-colors duration-300"
              :class="
                readerTheme === 'noir'
                  ? 'bg-[#141419] border-[#E60012] text-[#F4F1EC] shadow-[10px_10px_0_#FFD400] is-noir'
                  : 'bg-[#F7F4EF] border-[#09090B] text-[#141418] shadow-[12px_12px_0_#E60012]'
              "
            >
              <!-- Decorative Red Tape on Top Edge -->
              <div
                class="hidden sm:block absolute -top-3.5 left-10 w-24 h-6 bg-[#E60012] border-2 border-[#09090B] transform -rotate-2 shadow-[2px_2px_0_#09090B]"
                aria-hidden="true"
              ></div>

              <!-- Subtle Printed Corner Registration Marks -->
              <div
                class="hidden sm:block absolute top-3 right-3 w-5 h-5 border-t-2 border-r-2 opacity-35 pointer-events-none"
                :class="readerTheme === 'noir' ? 'border-[#FFD400]' : 'border-[#09090B]'"
                aria-hidden="true"
              ></div>
              <div
                class="hidden sm:block absolute bottom-3 left-3 w-5 h-5 border-b-2 border-l-2 opacity-35 pointer-events-none"
                :class="readerTheme === 'noir' ? 'border-[#FFD400]' : 'border-[#09090B]'"
                aria-hidden="true"
              ></div>

              <!-- Article Body Blocks -->
              <div
                class="space-y-8 p5-dossier-prose"
                :class="fontSizeClass"
                @click="onArticleClick"
              >
                <template v-for="(block, idx) in contentBlocks" :key="idx">
                  <div
                    v-if="block.type === 'html'"
                    class="p5-article-content max-w-[72ch] mx-auto"
                    :class="{ 'is-lead-block': idx === firstHtmlIndex }"
                    v-html="block.html"
                  ></div>

                  <!-- Breakout Evidence Archive (wider than text column for breathing room!) -->
                  <div
                    v-else-if="block.type === 'scroller'"
                    class="w-full max-w-none my-10"
                  >
                    <PhotoScroller
                      :images="block.images"
                      :theme="readerTheme"
                      @select="openGalleryLightbox"
                    />
                  </div>
                </template>
              </div>

              <!-- Mobile Tags Strip -->
              <div
                v-if="post.tags && post.tags.length > 0"
                class="lg:hidden mt-10 pt-6 border-t-2 border-dashed flex flex-wrap items-center gap-2"
                :class="readerTheme === 'noir' ? 'border-white/20' : 'border-[#09090B]/30'"
              >
                <span
                  v-for="tag in post.tags"
                  :key="tag"
                  class="bg-[#09090B] text-[#FFD400] border border-[#09090B] font-mono-code font-bold text-[11px] px-2.5 py-1 transform -skew-x-12"
                >
                  <span class="block transform skew-x-12">#{{ tag }}</span>
                </span>
              </div>

              <!-- Mission Complete Debrief Footer -->
              <div
                class="mt-12 md:mt-16 pt-6 border-t-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                :class="readerTheme === 'noir' ? 'border-[#E60012]' : 'border-[#09090B]'"
              >
                <div class="flex items-center gap-3">
                  <svg viewBox="0 0 24 24" class="w-7 h-7 text-[#E60012] shrink-0" fill="currentColor" aria-hidden="true">
                    <polygon points="12,2 15,9 22,9 16.5,13.5 18.5,21 12,16.5 5.5,21 7.5,13.5 2,9 9,9" />
                  </svg>
                  <div>
                    <div class="font-display text-2xl leading-none uppercase tracking-wider">
                      MISSION COMPLETE
                    </div>
                    <div
                      class="font-mono-code text-[11px] uppercase tracking-widest mt-0.5"
                      :class="readerTheme === 'noir' ? 'text-white/60' : 'text-[#4A4A52]'"
                    >
                      END OF {{ fileCode }} · {{ formatDateId(post.pub_date, 'long') }}
                    </div>
                  </div>
                </div>

                <div class="flex items-center gap-2.5">
                  <button
                    type="button"
                    class="bg-[#FFD400] text-[#09090B] border-2 border-[#09090B] px-4 py-2 font-display text-sm uppercase tracking-wider transform -skew-x-12 shadow-[4px_4px_0_#09090B] hover:bg-[#E60012] hover:text-white transition-colors cursor-pointer"
                    @click="copyShareLink"
                  >
                    <span class="block transform skew-x-12">COPY LINK</span>
                  </button>
                  <img
                    src="https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914650/goblog/image/p5-logo-small.webp"
                    width="38"
                    height="38"
                    class="w-9 opacity-85"
                    alt=""
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>

            <!-- Prev / Next Mission Log Cards -->
            <nav
              v-if="prevPost || nextPost"
              aria-label="Navigasi artikel"
              class="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mt-10"
            >
              <router-link
                v-if="prevPost"
                :to="`/blog/${prevPost.slug}`"
                class="group bg-[#09090B] text-white border-4 border-white p-5 transform -skew-x-3 shadow-[8px_8px_0_#E60012] hover:-translate-y-1 hover:border-[#FFD400] transition-all"
                @mouseenter="playSfx('hover')"
                @click="playSfx('confirm')"
              >
                <div class="transform skew-x-3">
                  <span class="font-mono-code text-[11px] font-bold text-[#FFD400] uppercase tracking-widest">
                    ◀ NEWER LOG
                  </span>
                  <h2 class="font-display text-xl md:text-2xl uppercase leading-tight mt-1.5 group-hover:text-[#FFD400] transition-colors line-clamp-2">
                    {{ prevPost.title }}
                  </h2>
                </div>
              </router-link>
              <div v-else class="hidden md:block"></div>

              <router-link
                v-if="nextPost"
                :to="`/blog/${nextPost.slug}`"
                class="group bg-[#09090B] text-white border-4 border-white p-5 transform -skew-x-3 shadow-[8px_8px_0_#FFD400] hover:-translate-y-1 hover:border-[#E60012] transition-all md:text-right"
                @mouseenter="playSfx('hover')"
                @click="playSfx('confirm')"
              >
                <div class="transform skew-x-3">
                  <span class="font-mono-code text-[11px] font-bold text-[#E60012] uppercase tracking-widest">
                    OLDER LOG ▶
                  </span>
                  <h2 class="font-display text-xl md:text-2xl uppercase leading-tight mt-1.5 group-hover:text-[#FFD400] transition-colors line-clamp-2">
                    {{ nextPost.title }}
                  </h2>
                </div>
              </router-link>
            </nav>
          </article>
        </div>
      </div>
    </template>

    <!-- Full-screen Multi-Image Exhibit Lightbox -->
    <transition name="p5-tab">
      <div
        v-if="lightboxOpen && activeLightbox"
        role="dialog"
        aria-modal="true"
        :aria-label="activeLightbox.caption || activeLightbox.alt || 'Pratinjau gambar'"
        class="fixed inset-0 z-[9980] bg-black/94 backdrop-blur-sm flex items-center justify-center p-4 md:p-8 cursor-zoom-out"
        @click="closeLightbox"
      >
        <!-- Top Bar -->
        <div class="fixed top-4 left-4 right-4 flex items-center justify-between z-20 pointer-events-none">
          <span
            v-if="lightboxItems.length > 1"
            class="pointer-events-auto bg-[#09090B] text-[#FFD400] border-2 border-white px-3 py-1 font-mono-code text-xs font-bold uppercase transform -skew-x-12"
          >
            <span class="block transform skew-x-12">
              {{ String(lightboxIndex + 1).padStart(2, '0') }} / {{ String(lightboxItems.length).padStart(2, '0') }}
            </span>
          </span>
          <span v-else></span>

          <button
            type="button"
            class="pointer-events-auto bg-[#E60012] text-white border-2 border-white px-4 py-1.5 font-display text-base uppercase transform -skew-x-12 hover:bg-[#FFD400] hover:text-[#09090B] transition-colors cursor-pointer"
            @click.stop="closeLightbox"
          >
            <span class="block transform skew-x-12">CLOSE [ESC]</span>
          </button>
        </div>

        <!-- Prev / Next Arrows for Multi-image Sets -->
        <template v-if="lightboxItems.length > 1">
          <button
            type="button"
            aria-label="Foto sebelumnya"
            class="fixed left-3 md:left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 md:w-13 md:h-13 bg-[#09090B] text-white border-2 border-white flex items-center justify-center shadow-[4px_4px_0_#E60012] hover:bg-[#E60012] transition-colors cursor-pointer"
            @click.stop="lightboxPrev"
          >
            <span class="font-display text-xl">◀</span>
          </button>
          <button
            type="button"
            aria-label="Foto berikutnya"
            class="fixed right-3 md:right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 md:w-13 md:h-13 bg-[#09090B] text-white border-2 border-white flex items-center justify-center shadow-[4px_4px_0_#FFD400] hover:bg-[#FFD400] hover:text-[#09090B] transition-colors cursor-pointer"
            @click.stop="lightboxNext"
          >
            <span class="font-display text-xl">▶</span>
          </button>
        </template>

        <figure class="max-w-5xl w-full flex flex-col items-center cursor-default" @click.stop>
          <img
            :src="optimizeImageUrl(activeLightbox.src, 1600)"
            :alt="activeLightbox.alt || activeLightbox.caption || ''"
            class="max-h-[78vh] w-auto object-contain border-4 border-white shadow-[10px_10px_0_#E60012]"
          />
          <figcaption
            v-if="activeLightbox.caption || activeLightbox.alt"
            class="mt-4 max-w-2xl text-center bg-[#09090B] text-[#F4F1EC] border-2 border-[#FFD400] px-5 py-2 font-sans italic text-sm md:text-base shadow-[5px_5px_0_#E60012]"
          >
            "{{ activeLightbox.caption || activeLightbox.alt }}"
          </figcaption>
        </figure>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.p5-reader-desk {
  background-color: #0d0d11;
}

/* Hero stage dramatic crimson/noir canvas */
.p5-hero-stage {
  background: radial-gradient(circle at 75% 35%, rgba(230, 0, 18, 0.34), transparent 55%),
    linear-gradient(135deg, #09090b 0%, #15080a 58%, #09090b 100%);
}

.p5-hero-stripes {
  position: absolute;
  inset: -40%;
  width: 180%;
  height: 180%;
  background-image: repeating-linear-gradient(
    -45deg,
    transparent,
    transparent 52px,
    rgba(230, 0, 18, 0.14) 52px,
    rgba(230, 0, 18, 0.14) 104px
  );
  animation: p5-move-stripes 14s linear infinite;
  will-change: transform;
}

.p5-hero-star {
  position: absolute;
  top: -40px;
  right: -90px;
  width: 440px;
  height: 440px;
  animation: p5-hero-star-spin 36s linear infinite;
}

@keyframes p5-hero-star-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.p5-hero-title {
  text-shadow: 4px 4px 0 #e60012;
}

.p5-progress-fill {
  background-image: repeating-linear-gradient(
    -45deg,
    #e60012 0px,
    #e60012 10px,
    #b8000e 10px,
    #b8000e 18px
  );
}

/* Font size presets */
.p5-prose-sm :deep(.p5-article-content) {
  font-size: 0.98rem;
  line-height: 1.82;
}

.p5-prose-md :deep(.p5-article-content) {
  font-size: 1.09rem;
  line-height: 1.9;
}

.p5-prose-lg :deep(.p5-article-content) {
  font-size: 1.24rem;
  line-height: 1.94;
}

/* Persona 5 Editorial Typography */
.p5-dossier-sheet :deep(.p5-article-content) {
  font-family: 'Optima', sans-serif;
  color: #16161a;
}

.p5-dossier-sheet.is-noir :deep(.p5-article-content) {
  color: #ebe7e0;
}

.p5-dossier-sheet :deep(.p5-article-content p) {
  margin-bottom: 1.35em;
}

/* Stylized P5 Drop Cap on the very first paragraph */
.p5-dossier-sheet :deep(.p5-article-content.is-lead-block > p:first-of-type::first-letter) {
  float: left;
  font-family: 'Anton', 'Impact', 'Arial Black', sans-serif;
  font-size: 3.4em;
  line-height: 0.86;
  padding: 0.08em 0.16em 0.06em;
  margin-right: 0.16em;
  margin-top: 0.05em;
  background: #e60012;
  color: #ffffff;
  border: 2px solid #09090b;
  box-shadow: 4px 4px 0 #ffd400;
  transform: skewX(-6deg);
}

.p5-dossier-sheet.is-noir :deep(.p5-article-content.is-lead-block > p:first-of-type::first-letter) {
  border-color: #ffffff;
}

.p5-dossier-sheet :deep(.p5-article-content h2) {
  font-family: 'Anton', 'Impact', 'Arial Black', sans-serif;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  font-size: clamp(1.5rem, 3vw, 2rem);
  line-height: 1.1;
  margin-top: 2.2em;
  margin-bottom: 0.75em;
  padding: 0.45rem 0.95rem;
  background: #09090b;
  color: #ffffff;
  border-left: 8px solid #e60012;
  box-shadow: 6px 6px 0 #ffd400;
  transform: skewX(-6deg);
  display: inline-block;
  max-width: 100%;
}

.p5-dossier-sheet.is-noir :deep(.p5-article-content h2) {
  background: #e60012;
  color: #ffffff;
  border-left-color: #ffd400;
  box-shadow: 6px 6px 0 #ffffff;
}

.p5-dossier-sheet :deep(.p5-article-content h3) {
  font-family: 'Anton', 'Impact', 'Arial Black', sans-serif;
  text-transform: uppercase;
  letter-spacing: 0.02em;
  font-size: clamp(1.25rem, 2.2vw, 1.55rem);
  line-height: 1.2;
  margin-top: 1.8em;
  margin-bottom: 0.6em;
  padding-left: 0.75rem;
  border-left: 5px solid #e60012;
  color: #09090b;
}

.p5-dossier-sheet.is-noir :deep(.p5-article-content h3) {
  color: #ffd400;
}

.p5-dossier-sheet :deep(.p5-article-content strong) {
  font-weight: 800;
  color: #09090b;
}

.p5-dossier-sheet.is-noir :deep(.p5-article-content strong) {
  color: #ffd400;
}

.p5-dossier-sheet :deep(.p5-article-content a) {
  color: #e60012;
  font-weight: 700;
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 3px;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.p5-dossier-sheet :deep(.p5-article-content a:hover) {
  background-color: #ffd400;
  color: #09090b;
  text-decoration: none;
}

/* Persona 5 Dialogue Blockquote */
.p5-dossier-sheet :deep(.p5-article-content blockquote) {
  margin: 2em 0;
  padding: 1.15rem 1.4rem;
  background: #09090b;
  color: #ffffff;
  border: 3px solid #ffffff;
  border-left: 8px solid #ffd400;
  box-shadow: 7px 7px 0 #e60012;
  transform: skewX(-3deg);
  font-style: italic;
}

.p5-dossier-sheet :deep(.p5-article-content blockquote p:last-child) {
  margin-bottom: 0;
}

/* Custom Lists */
.p5-dossier-sheet :deep(.p5-article-content ul),
.p5-dossier-sheet :deep(.p5-article-content ol) {
  margin: 1.2em 0 1.4em;
  padding-left: 1.6em;
}

.p5-dossier-sheet :deep(.p5-article-content ul) {
  list-style: none;
}

.p5-dossier-sheet :deep(.p5-article-content ul li) {
  position: relative;
  margin-bottom: 0.55em;
}

.p5-dossier-sheet :deep(.p5-article-content ul li::before) {
  content: '';
  position: absolute;
  left: -1.25em;
  top: 0.62em;
  width: 7px;
  height: 7px;
  background: #e60012;
  transform: rotate(45deg);
}

.p5-dossier-sheet :deep(.p5-article-content ol) {
  list-style: decimal;
}

.p5-dossier-sheet :deep(.p5-article-content ol li) {
  margin-bottom: 0.55em;
}

.p5-dossier-sheet :deep(.p5-article-content ol li::marker) {
  color: #e60012;
  font-family: 'IBM Plex Mono', monospace;
  font-weight: 700;
}

/* Inline & Block Code */
.p5-dossier-sheet :deep(.p5-article-content code) {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 0.88em;
  background: #09090b;
  color: #ffd400;
  padding: 0.12em 0.4em;
  border-radius: 2px;
}

.p5-dossier-sheet :deep(.p5-article-content pre) {
  margin: 1.8em 0;
  padding: 1.1rem 1.25rem;
  background: #09090b;
  color: #f7f4ef;
  border: 3px solid #ffd400;
  box-shadow: 7px 7px 0 #e60012;
  overflow-x: auto;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 0.86rem;
  line-height: 1.65;
}

.p5-dossier-sheet :deep(.p5-article-content pre code) {
  background: transparent;
  color: inherit;
  padding: 0;
}

/* Article Images (zoomable) */
.p5-dossier-sheet :deep(.p5-article-content img) {
  display: block;
  max-width: 100%;
  height: auto;
  margin: 1.8em auto;
  border: 2px solid #09090b;
  box-shadow: 5px 5px 0 #e60012;
  cursor: zoom-in;
  transition: transform 0.2s ease;
}

.p5-dossier-sheet.is-noir :deep(.p5-article-content img) {
  border-color: rgba(255, 255, 255, 0.35);
}

.p5-dossier-sheet :deep(.p5-article-content img:hover) {
  transform: scale(1.012);
}

/* Divider */
.p5-dossier-sheet :deep(.p5-article-content hr) {
  margin: 2.5em 0;
  border: 0;
  border-top: 4px dashed #e60012;
}
</style>
