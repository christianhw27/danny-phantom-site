<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { fetchPosts } from '@/services/api';
import { formatDateId } from '@/lib/markdown';
import { optimizeImageUrl } from '@/lib/cloudinary';
import { useP5Sfx } from '@/composables/useP5Sfx';
import P5CutoutText from '@/components/P5CutoutText.vue';
import type { Post } from '@/types/models';

const PAGE_SIZE = 6;
const { playSfx } = useP5Sfx();

const allPosts = ref<Post[]>([]);
const loading = ref(true);
const errorMsg = ref('');
const searchQuery = ref('');
const selectedCategory = ref('ALL');
const currentPage = ref(1);
const cardTilts = ref<Record<string, string>>({});

const categories = computed(() => {
  const set = new Set<string>();
  allPosts.value.forEach((p) => {
    if (p.category) set.add(p.category);
  });
  return Array.from(set);
});

const filteredPosts = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return allPosts.value.filter((post) => {
    const catMatch =
      selectedCategory.value === 'ALL' ||
      (post.category || '').toLowerCase() === selectedCategory.value.toLowerCase();
    if (!catMatch) return false;
    if (!q) return true;
    return (
      post.title.toLowerCase().includes(q) ||
      post.description.toLowerCase().includes(q) ||
      post.category.toLowerCase().includes(q) ||
      post.tags.some((t) => t.toLowerCase().includes(q))
    );
  });
});

const totalPages = computed(() => Math.max(1, Math.ceil(filteredPosts.value.length / PAGE_SIZE)));

const paginatedPosts = computed(() => {
  const start = (currentPage.value - 1) * PAGE_SIZE;
  return filteredPosts.value.slice(start, start + PAGE_SIZE);
});

const selectCategory = (cat: string) => {
  playSfx('confirm');
  selectedCategory.value = cat;
  currentPage.value = 1;
};

const goToPage = (page: number) => {
  if (page < 1 || page > totalPages.value) return;
  playSfx('confirm');
  currentPage.value = page;
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const onCardMove = (id: string, e: PointerEvent) => {
  if (e.pointerType !== 'mouse') return;
  const el = e.currentTarget as HTMLElement;
  const r = el.getBoundingClientRect();
  const rx = ((e.clientY - r.top - r.height / 2) / (r.height / 2)) * -6;
  const ry = ((e.clientX - r.left - r.width / 2) / (r.width / 2)) * 6;
  cardTilts.value[id] = `perspective(800px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) skewX(-2deg) scale(1.02)`;
};

const onCardLeave = (id: string) => {
  cardTilts.value[id] = 'skewX(-2deg)';
};

onMounted(async () => {
  document.title = "Mementos Mission Logs - Danny's Palace";
  try {
    allPosts.value = await fetchPosts(false);
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Gagal memuat artikel.';
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="relative p5-bg-mementos-red text-white min-h-screen overflow-hidden">
    <!-- Bold Mementos Crimson kinetic background -->
    <div class="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
      <div class="p5-kinetic-stripes-on-red"></div>
      <div
        class="absolute -bottom-16 -right-12 font-display text-[10rem] md:text-[18rem] leading-none text-[#09090B]/15 uppercase select-none transform -rotate-6 whitespace-nowrap"
      >
        TARGETS
      </div>
    </div>

    <section class="relative z-10 max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-16">
      <!-- MEMENTOS MISSION HEADER -->
      <div class="flex flex-col lg:flex-row items-start lg:items-end justify-between mb-10 gap-6 border-b-4 border-[#09090B] pb-8">
        <div class="space-y-3">
          <div class="flex flex-wrap items-center gap-3">
            <span class="bg-[#FFD400] text-[#09090B] px-3 py-0.5 font-mono-code text-xs font-bold uppercase transform -skew-x-12">
              <span class="block transform skew-x-12">MEMENTOS REQUESTS</span>
            </span>
            <span class="bg-[#09090B] text-white px-3 py-0.5 font-mono-code text-xs font-bold uppercase border border-white">
              {{ filteredPosts.length }} TARGETS
            </span>
          </div>

          <h1 class="p5-enter-left font-display text-5xl sm:text-6xl md:text-7xl uppercase leading-[0.95]">
            <P5CutoutText text="MISSION LOGS" :palette="['white', 'red', 'yellow', 'black', 'white']" />
          </h1>
        </div>

        <!-- Search + Instant Filter Pills -->
        <div class="flex flex-col items-start lg:items-end gap-4 w-full lg:w-auto">
          <div class="w-full lg:w-80">
            <label for="blog-search" class="sr-only">Cari mission log</label>
            <input
              id="blog-search"
              v-model="searchQuery"
              type="search"
              placeholder="Cari judul, kategori, atau tag..."
              class="w-full min-h-[46px] bg-[#F7F4EF] text-[#09090B] border-4 border-white px-4 py-2 font-sans font-bold text-sm focus:border-[#FFD400] placeholder:text-[#4A4A52] shadow-[5px_5px_0_#E60012]"
              @input="currentPage = 1"
            />
          </div>

          <div class="flex flex-wrap gap-2 justify-start lg:justify-end" role="tablist" aria-label="Filter kategori">
            <button
              type="button"
              role="tab"
              :aria-selected="selectedCategory === 'ALL'"
              class="min-h-[38px] px-4 py-1 font-display text-sm tracking-wider uppercase border-2 border-white transform -skew-x-12 transition-colors"
              :class="
                selectedCategory === 'ALL'
                  ? 'bg-[#FFD400] text-[#09090B] border-[#09090B] shadow-[4px_4px_0_#E60012]'
                  : 'bg-[#09090B] text-white hover:bg-[#E60012]'
              "
              @mouseenter="playSfx('hover')"
              @click="selectCategory('ALL')"
            >
              <span class="block transform skew-x-12">ALL</span>
            </button>

            <button
              v-for="cat in categories"
              :key="cat"
              type="button"
              role="tab"
              :aria-selected="selectedCategory === cat"
              class="min-h-[38px] px-4 py-1 font-display text-sm tracking-wider uppercase border-2 border-white transform -skew-x-12 transition-colors"
              :class="
                selectedCategory === cat
                  ? 'bg-[#FFD400] text-[#09090B] border-[#09090B] shadow-[4px_4px_0_#E60012]'
                  : 'bg-[#09090B] text-white hover:bg-[#E60012]'
              "
              @mouseenter="playSfx('hover')"
              @click="selectCategory(cat)"
            >
              <span class="block transform skew-x-12">{{ cat }}</span>
            </button>
          </div>
        </div>
      </div>

      <div v-if="loading" class="border-4 border-white/25 bg-[#121216] p-12 text-center font-mono-code text-sm text-[#B8B8C2]">
        INFILTRATING MEMENTOS ARCHIVES...
      </div>

      <div v-else-if="errorMsg" class="max-w-lg mx-auto bg-[#121216] border-4 border-[#E60012] p-6 text-center shadow-[8px_8px_0_#09090B]">
        <p class="font-display text-2xl text-[#E60012] uppercase">Gagal Memuat Data</p>
        <p class="font-sans text-sm text-[#B8B8C2] mt-2">{{ errorMsg }}</p>
      </div>

      <div v-else-if="paginatedPosts.length === 0" class="max-w-lg mx-auto bg-[#121216] border-4 border-white p-8 text-center shadow-[8px_8px_0_#E60012]">
        <p class="font-display text-2xl uppercase">Tidak Ada Target</p>
        <p class="font-sans text-sm text-[#B8B8C2] mt-2">Belum ada tulisan yang cocok dengan filter atau pencarianmu.</p>
      </div>

      <!-- 3D TILT MEMENTOS MISSION CARDS -->
      <Transition v-else name="p5-tab" mode="out-in">
        <div :key="`${selectedCategory}-${currentPage}`" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <article
            v-for="post in paginatedPosts"
            :key="post.id"
            class="p5-tilt-card group flex flex-col"
            :style="{ transform: cardTilts[post.id] || 'skewX(-2deg)' }"
            @pointermove="(e) => onCardMove(post.id, e)"
            @pointerleave="onCardLeave(post.id)"
            @mouseenter="playSfx('hover')"
          >
            <router-link
              :to="`/blog/${post.slug}`"
              class="flex-1 flex flex-col bg-[#F7F4EF] text-[#09090B] border-4 border-[#09090B] shadow-[10px_10px_0_#09090B] group-hover:shadow-[12px_12px_0_#FFD400] transition-shadow overflow-hidden relative"
            >
              <!-- Yellow TARGET LOCKED corner stamp -->
              <span class="absolute top-2.5 left-2.5 z-20 bg-[#FFD400] text-[#09090B] font-display text-[11px] px-2 py-0.5 border-2 border-[#09090B] transform -rotate-3">
                TARGET LOCKED
              </span>

              <div class="relative overflow-hidden border-b-4 border-[#09090B] aspect-[16/10] bg-[#09090B]">
                <img
                  :src="optimizeImageUrl(post.cover_image, 800) || 'https://placehold.co/600x400/09090B/FFFFFF/png?text=MISSION+LOG'"
                  :alt="post.title"
                  width="800"
                  height="500"
                  loading="lazy"
                  class="w-full h-full object-cover filter contrast-125 md:grayscale md:group-hover:grayscale-0 transition-all duration-500"
                />
                <span class="absolute bottom-2.5 right-2.5 bg-[#E60012] text-white font-mono-code font-bold text-[11px] px-2.5 py-0.5 border border-[#09090B]">
                  {{ formatDateId(post.pub_date, 'short') }}
                </span>
              </div>

              <div class="p-5 flex-1 flex flex-col transform skew-x-2">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-mono-code text-[11px] font-bold uppercase tracking-wider text-[#E60012]">
                    // {{ post.category || 'Uncategorized' }}
                  </span>
                  <span v-if="post.tags?.length" class="font-mono-code text-[10px] text-[#4A4A52]">
                    #{{ post.tags[0] }}
                  </span>
                </div>

                <h2 class="font-display text-2xl uppercase leading-tight text-[#09090B] group-hover:text-[#E60012] transition-colors mt-1.5 line-clamp-2">
                  {{ post.title }}
                </h2>

                <p class="text-sm text-[#4A4A52] font-sans line-clamp-3 mt-2 flex-1 leading-relaxed">
                  {{ post.description }}
                </p>

                <div class="mt-4 pt-3 border-t-2 border-dashed border-[#09090B]/25 flex items-center justify-between">
                  <span class="font-display text-sm tracking-wider uppercase text-[#09090B] group-hover:text-[#E60012]">
                    INSPECT MISSION
                  </span>
                  <span class="font-display text-base text-[#E60012]" aria-hidden="true">▶</span>
                </div>
              </div>
            </router-link>
          </article>
        </div>
      </Transition>

      <div v-if="totalPages > 1" class="mt-14 flex justify-center items-center gap-6 font-display text-lg">
        <button
          type="button"
          :disabled="currentPage <= 1"
          class="min-h-[44px] px-5 py-2 transform -skew-x-12 border-2 border-white transition-colors"
          :class="currentPage <= 1 ? 'opacity-30 bg-white/10 text-white' : 'bg-[#E60012] text-white hover:bg-[#FFD400] hover:text-[#09090B] shadow-[4px_4px_0_#09090B]'"
          @click="goToPage(currentPage - 1)"
        >
          <span class="block transform skew-x-12">PREV</span>
        </button>

        <div class="bg-[#09090B] border-2 border-[#FFD400] text-[#FFD400] px-4 py-1.5 font-mono-code text-sm font-bold">
          {{ currentPage }} / {{ totalPages }}
        </div>

        <button
          type="button"
          :disabled="currentPage >= totalPages"
          class="min-h-[44px] px-5 py-2 transform -skew-x-12 border-2 border-white transition-colors"
          :class="currentPage >= totalPages ? 'opacity-30 bg-white/10 text-white' : 'bg-[#E60012] text-white hover:bg-[#FFD400] hover:text-[#09090B] shadow-[4px_4px_0_#09090B]'"
          @click="goToPage(currentPage + 1)"
        >
          <span class="block transform skew-x-12">NEXT</span>
        </button>
      </div>
    </section>
  </div>
</template>
