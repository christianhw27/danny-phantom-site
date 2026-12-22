<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    text: string;
    palette?: Array<'black' | 'white' | 'red' | 'yellow'>;
  }>(),
  {
    palette: () => ['white', 'black', 'red', 'white', 'yellow'],
  },
);

const tilts = [-4, 3, -2, 4, -3, 2, -5, 3, -1];

const letters = computed(() =>
  props.text.split('').map((char, idx) => ({
    char,
    isSpace: char === ' ',
    tone: props.palette[idx % props.palette.length],
    rotate: tilts[idx % tilts.length],
    delay: idx * 35,
  })),
);
</script>

<template>
  <span class="inline-flex flex-wrap items-center">
    <template v-for="(item, idx) in letters" :key="`${item.char}-${idx}`">
      <span v-if="item.isSpace" class="inline-block w-[0.28em]">&nbsp;</span>
      <span
        v-else
        class="cutout-char"
        :class="`cutout-${item.tone}`"
        :style="{
          transform: `rotate(${item.rotate}deg)`,
          animationDelay: `${item.delay}ms`,
        }"
      >
        {{ item.char }}
      </span>
    </template>
  </span>
</template>
