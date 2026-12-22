<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';

const enabled = ref(false);
const x = ref(-100);
const y = ref(-100);
const hovered = ref(false);
const pressed = ref(false);
const visible = ref(false);

const INTERACTIVE_SELECTOR = 'a, button, input, textarea, select, [role="button"], .cutout-char, .p5-tilt-card';

const onMove = (e: PointerEvent) => {
  if (e.pointerType !== 'mouse') return;
  visible.value = true;
  x.value = e.clientX;
  y.value = e.clientY;
  const target = e.target as HTMLElement | null;
  hovered.value = Boolean(target?.closest(INTERACTIVE_SELECTOR));
};

const onDown = (e: PointerEvent) => {
  if (e.pointerType === 'mouse') {
    pressed.value = true;
    spawnParticles(e.clientX, e.clientY, 8);
  } else {
    // Crisp, lightweight tap spark burst on mobile/touch
    spawnParticles(e.clientX, e.clientY, 6);
  }
};

const onUp = () => {
  pressed.value = false;
};

const onLeave = () => {
  visible.value = false;
};

function spawnParticles(cx: number, cy: number, count = 8) {
  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.className = 'p5-click-particle';
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const dist = 28 + Math.random() * 38;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist;
    el.style.left = `${cx}px`;
    el.style.top = `${cy}px`;
    el.style.setProperty('--dx', `${dx}px`);
    el.style.setProperty('--dy', `${dy}px`);
    el.style.background = i % 2 === 0 ? '#FFD400' : '#E60012';
    document.body.appendChild(el);
    window.setTimeout(() => el.remove(), 520);
  }
}

onMounted(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  // Enable tap/click particle bursts on ALL devices (desktop & mobile)
  window.addEventListener('pointerdown', onDown, { passive: true });

  const isFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!isFine) return;

  enabled.value = true;
  document.documentElement.classList.add('p5-has-cursor');
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerup', onUp, { passive: true });
  document.addEventListener('mouseleave', onLeave);
});

onUnmounted(() => {
  document.documentElement.classList.remove('p5-has-cursor');
  window.removeEventListener('pointermove', onMove);
  window.removeEventListener('pointerdown', onDown);
  window.removeEventListener('pointerup', onUp);
  document.removeEventListener('mouseleave', onLeave);
});
</script>

<template>
  <div
    v-if="enabled"
    aria-hidden="true"
    class="p5-diamond-cursor"
    :class="{
      'is-visible': visible,
      'is-hovered': hovered,
      'is-pressed': pressed,
    }"
    :style="{ left: `${x}px`, top: `${y}px` }"
  ></div>
</template>
