<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { ScrollerImage } from '@/types/models';
import { optimizeImageUrl } from '@/lib/cloudinary';
import { useP5Sfx } from '@/composables/useP5Sfx';

const props = withDefaults(
  defineProps<{
    images: ScrollerImage[];
    theme?: 'paper' | 'noir';
  }>(),
  {
    theme: 'paper',
  },
);

const emit = defineEmits<{
  (e: 'select', index: number, images: ScrollerImage[]): void;
}>();

const { playSfx } = useP5Sfx();

const activeIndex = ref(0);
const slideDir = ref<'next' | 'prev'>('next');
let touchStartX = 0;

watch(
  () => props.images.length,
  (len) => {
    if (activeIndex.value >= len) activeIndex.value = 0;
  },
);

const total = computed(() => props.images.length);
const activeImage = computed<ScrollerImage | null>(() => props.images[activeIndex.value] ?? null);

const goTo = (index: number) => {
  if (total.value <= 1) return;
  const wrapped = ((index % total.value) + total.value) % total.value;
  if (wrapped === activeIndex.value) return;
  slideDir.value = index > activeIndex.value ? 'next' : 'prev';
  activeIndex.value = wrapped;
  playSfx('hover');
};

const prev = () => goTo(activeIndex.value - 1);
const next = () => goTo(activeIndex.value + 1);

const openZoom = (index: number) => {
  playSfx('confirm');
  emit('select', index, props.images);
};

const onTouchStart = (e: TouchEvent) => {
  touchStartX = e.changedTouches[0]?.clientX ?? 0;
};

const onTouchEnd = (e: TouchEvent) => {
  const endX = e.changedTouches[0]?.clientX ?? 0;
  const delta = endX - touchStartX;
  if (Math.abs(delta) > 48) {
    if (delta < 0) next();
    else prev();
  }
};
</script>

<template>
  <figure
    v-if="total > 0 && activeImage"
    class="p5-evidence-deck not-prose my-8 md:my-10 select-none"
    aria-label="Slide foto artikel"
  >
    <!-- Single clean framed stage (no thumbnails, no peeking next slide) -->
    <div
      class="relative overflow-hidden border-2 bg-[#0D0D11] transition-colors"
      :class="
        theme === 'noir'
          ? 'border-white/30 shadow-[5px_5px_0_#E60012]'
          : 'border-[#09090B] shadow-[5px_5px_0_#E60012]'
      "
      @touchstart.passive="onTouchStart"
      @touchend.passive="onTouchEnd"
    >
      <div class="relative w-full aspect-[16/10] bg-[#0B0B0F] overflow-hidden group">
        <transition :name="slideDir === 'next' ? 'p5-slide-next' : 'p5-slide-prev'" mode="out-in">
          <button
            :key="`${activeImage.src}-${activeIndex}`"
            type="button"
            class="w-full h-full flex items-center justify-center cursor-zoom-in focus:outline-none"
            :aria-label="`Perbesar foto ${activeIndex + 1} dari ${total}`"
            @click="openZoom(activeIndex)"
          >
            <img
              :src="optimizeImageUrl(activeImage.src, 1200)"
              :alt="activeImage.alt || activeImage.caption || `Foto ${activeIndex + 1}`"
              class="w-full h-full object-contain"
              loading="lazy"
            />
          </button>
        </transition>

        <!-- Minimal Prev / Next Buttons -->
        <template v-if="total > 1">
          <button
            type="button"
            aria-label="Foto sebelumnya"
            class="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 bg-[#09090B]/80 text-white border border-white/60 flex items-center justify-center hover:bg-[#E60012] hover:border-[#E60012] transition-colors cursor-pointer"
            @click.stop="prev"
          >
            <span class="text-sm leading-none">◀</span>
          </button>
          <button
            type="button"
            aria-label="Foto berikutnya"
            class="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 bg-[#09090B]/80 text-white border border-white/60 flex items-center justify-center hover:bg-[#E60012] hover:border-[#E60012] transition-colors cursor-pointer"
            @click.stop="next"
          >
            <span class="text-sm leading-none">▶</span>
          </button>
        </template>

        <!-- Subtle counter badge -->
        <span
          v-if="total > 1"
          class="absolute top-3 right-3 z-10 bg-[#09090B]/80 text-white/90 font-mono-code text-[11px] font-bold px-2.5 py-0.5 tabular-nums pointer-events-none"
        >
          {{ activeIndex + 1 }} / {{ total }}
        </span>
      </div>

      <!-- Clean minimal caption strip -->
      <figcaption
        v-if="activeImage.caption || activeImage.alt || total > 1"
        class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[#111116] border-t border-white/15"
      >
        <p
          v-if="activeImage.caption || activeImage.alt"
          class="font-sans text-sm leading-snug text-[#EAE6DF] m-0 flex-1 min-w-[200px]"
        >
          {{ activeImage.caption || activeImage.alt }}
        </p>
        <span v-else class="flex-1"></span>

        <!-- Minimal dot indicators (no image previews) -->
        <div
          v-if="total > 1"
          class="flex items-center gap-1.5 shrink-0"
          role="tablist"
          aria-label="Indikator slide"
        >
          <button
            v-for="(_, idx) in images"
            :key="`dot-${idx}`"
            type="button"
            role="tab"
            :aria-selected="idx === activeIndex"
            :aria-label="`Slide ${idx + 1}`"
            class="h-1.5 transition-all cursor-pointer"
            :class="
              idx === activeIndex
                ? 'w-5 bg-[#E60012]'
                : 'w-1.5 bg-white/35 hover:bg-white/70'
            "
            @click="goTo(idx)"
          ></button>
        </div>
      </figcaption>
    </div>
  </figure>
</template>

<style scoped>
.p5-slide-next-enter-active,
.p5-slide-next-leave-active,
.p5-slide-prev-enter-active,
.p5-slide-prev-leave-active {
  transition: opacity 0.18s ease, transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.p5-slide-next-enter-from {
  opacity: 0;
  transform: translateX(18px);
}
.p5-slide-next-leave-to {
  opacity: 0;
  transform: translateX(-18px);
}

.p5-slide-prev-enter-from {
  opacity: 0;
  transform: translateX(-18px);
}
.p5-slide-prev-leave-to {
  opacity: 0;
  transform: translateX(18px);
}
</style>
