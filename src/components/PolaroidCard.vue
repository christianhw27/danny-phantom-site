<script setup lang="ts">
import { computed } from 'vue';
import { optimizeImageUrl } from '@/lib/cloudinary';

const props = withDefaults(
  defineProps<{
    src: string;
    alt: string;
    caption: string;
    description?: string;
    rotate?: string;
    customClass?: string;
    isFlipped?: boolean;
    isZoomed?: boolean;
  }>(),
  {
    description: '',
    rotate: 'rotate-0',
    customClass: '',
    isFlipped: false,
    isZoomed: false,
  },
);

const emit = defineEmits<{
  (e: 'card-click'): void;
}>();

const backText = computed(() => props.description || props.caption);
</script>

<template>
  <div
    class="relative inline-block perspective-1000 group hover:z-[100]"
    :class="[customClass, (isFlipped || isZoomed) ? 'z-[100]' : '']"
    @click.stop="emit('card-click')"
  >
    <div
      class="transform transition-all duration-300 ease-out cursor-pointer group-hover:scale-108 group-hover:-translate-y-1"
      :class="[rotate, isZoomed ? '!scale-112 !z-[100]' : '']"
    >
      <div
        class="relative w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] transform-style-3d"
        :class="isFlipped ? 'is-flipped' : ''"
      >
        <!-- FRONT -->
        <div class="backface-hidden bg-[#f4f1e8] p-2 md:p-3 shadow-[3px_3px_10px_rgba(0,0,0,0.6)] border-2 border-gray-400 relative z-[2] inline-flex flex-col items-center">
          <div class="absolute -top-2 left-1/2 -translate-x-1/2 w-5 md:w-6 h-5 md:h-6 bg-gradient-to-br from-[#E60012] to-[#800000] rounded-full shadow-[2px_2px_4px_rgba(0,0,0,0.7)] border border-black z-20">
            <div class="absolute inset-0 rounded-full border-2 border-black opacity-30 transform scale-125"></div>
            <div class="absolute top-1 left-1 w-1.5 h-1.5 bg-white rounded-full opacity-70 blur-[0.5px]"></div>
          </div>

          <div class="relative overflow-hidden border-2 border-black mt-3 bg-black">
            <div class="absolute inset-0 z-10 pointer-events-none opacity-30 bg-[radial-gradient(circle,black_1px,transparent_1px)] bg-[length:4px_4px]"></div>

            <img
              :src="optimizeImageUrl(src, 700)"
              :alt="alt"
              class="w-auto h-auto max-w-full md:max-w-[320px] max-h-[160px] sm:max-h-[200px] md:max-h-[350px] filter contrast-125 group-hover:grayscale-0 transition-all duration-500 relative z-0"
              :class="(isZoomed || isFlipped) ? 'grayscale-0 contrast-100' : 'grayscale'"
              loading="lazy"
            />

            <div
              class="absolute bottom-1 right-1 md:bottom-2 md:right-2 transition-all duration-300 z-30 pointer-events-none"
              :class="isFlipped ? 'opacity-0' : (isZoomed ? 'opacity-100' : 'opacity-0 group-hover:opacity-100')"
            >
              <span
                class="block font-black italic text-[10px] md:text-xs text-[#E60012] uppercase tracking-wider transform -rotate-6 drop-shadow-[2px_2px_0_rgba(0,0,0,1)]"
                style="-webkit-text-stroke: 0.5px white;"
              >
                TAP TO FLIP ↺
              </span>
            </div>
          </div>

          <div class="w-full mt-3 relative">
            <div class="absolute inset-0 bg-black transform -skew-x-3 scale-105 border border-[#E60012]"></div>
            <div class="relative z-10 w-full min-h-[2rem] flex justify-center items-center px-2 py-1.5 bg-[#f4f1e8] transform skew-x-3 border-b-2 border-r-2 border-black">
              <p class="text-black font-bold uppercase text-[11px] sm:text-xs md:text-sm text-center line-clamp-2 break-words leading-snug w-full">
                {{ caption }}
              </p>
            </div>
          </div>
        </div>

        <!-- BACK -->
        <div class="polaroid-back absolute inset-0 backface-hidden bg-[#d4c8b4] p-3 md:p-4 shadow-[3px_3px_10px_rgba(0,0,0,0.5)] border-2 border-gray-500 flex flex-col items-center justify-center z-[1] overflow-hidden">
          <div class="absolute inset-2 border-2 border-[#E60012] opacity-40 border-dashed pointer-events-none"></div>

          <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transform -rotate-12 pointer-events-none opacity-15 z-0">
            <span class="text-4xl md:text-6xl font-black text-[#E60012] tracking-[0.2em] border-4 border-[#E60012] p-2 rounded-sm">
              EVIDENCE
            </span>
          </div>

          <div class="relative z-10 w-full h-full overflow-y-auto flex items-center justify-center my-2">
            <p
              class="text-black font-bold text-[11px] md:text-sm text-left leading-relaxed break-words whitespace-normal px-2 w-full"
              style="font-family: 'Courier New', monospace;"
            >
              <span class="bg-black text-white px-1 text-xs">&gt;_ LOG ENTRY:</span><br />
              {{ backText }}
            </p>
          </div>

          <img
            src="https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914652/goblog/image/p5-star.webp"
            alt=""
            class="absolute bottom-1 right-1 w-6 md:w-10 opacity-40 mix-blend-multiply pointer-events-none rotate-12"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.perspective-1000 {
  perspective: 1000px;
}
.transform-style-3d {
  transform-style: preserve-3d;
}
.backface-hidden {
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}
.polaroid-back,
.is-flipped {
  transform: rotateY(180deg);
}
</style>
