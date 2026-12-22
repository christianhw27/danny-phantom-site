<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';

const visible = ref(true);
const exiting = ref(false);
const progress = ref(0);

let progressTimer: number | undefined;
let exitTimer: number | undefined;
let hideTimer: number | undefined;

const finishIntro = () => {
  if (!visible.value || exiting.value) return;
  window.clearInterval(progressTimer);
  window.clearTimeout(exitTimer);
  progress.value = 100;
  exiting.value = true;
  hideTimer = window.setTimeout(() => {
    visible.value = false;
    document.body.classList.remove('overflow-hidden');
  }, 580);
};

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
    finishIntro();
  }
};

const playIntro = () => {
  window.clearInterval(progressTimer);
  window.clearTimeout(exitTimer);
  window.clearTimeout(hideTimer);

  visible.value = true;
  exiting.value = false;
  progress.value = 0;
  document.body.classList.add('overflow-hidden');

  const startedAt = performance.now();
  const totalMs = 1600;
  progressTimer = window.setInterval(() => {
    const elapsed = performance.now() - startedAt;
    const pct = Math.min(100, Math.round((elapsed / totalMs) * 100));
    progress.value = pct;
    if (pct >= 100) {
      window.clearInterval(progressTimer);
    }
  }, 24);

  exitTimer = window.setTimeout(finishIntro, totalMs);
};

defineExpose({ playIntro });

onMounted(() => {
  window.addEventListener('keydown', onKeydown);
  playIntro();
});

onUnmounted(() => {
  window.clearInterval(progressTimer);
  window.clearTimeout(exitTimer);
  window.clearTimeout(hideTimer);
  window.removeEventListener('keydown', onKeydown);
  document.body.classList.remove('overflow-hidden');
});
</script>

<template>
  <div
    v-if="visible"
    role="status"
    aria-live="polite"
    aria-label="Memuat Danny's Palace"
    class="p5-tyt-loader"
    :class="{ 'is-exiting': exiting }"
    @click="finishIntro"
  >
    <!-- Diagonal crimson & black split shutters for P5 exit -->
    <div class="p5-shutter p5-shutter-top" aria-hidden="true"></div>
    <div class="p5-shutter p5-shutter-bottom" aria-hidden="true"></div>

    <!-- Bottom-right iconic Persona 5 Joker + "Take Your Time" -->
    <div class="p5-tyt-figure" aria-hidden="true">
      <img
        src="https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797917627/goblog/image/take-your-time-joker-alpha.webp"
        width="196"
        height="263"
        alt="Take Your Time"
        class="p5-tyt-img select-none"
      />
    </div>

    <!-- Bottom-left minimal hint -->
    <div class="p5-tyt-hint font-mono-code text-[11px] tracking-widest text-white/50 uppercase">
      Klik atau tekan Esc
    </div>

    <!-- Razor-thin crimson progress bar at the very bottom edge -->
    <div class="p5-tyt-bar" aria-hidden="true">
      <div
        class="p5-tyt-bar-fill"
        :style="{ transform: `scaleX(${progress / 100})` }"
      ></div>
    </div>
  </div>
</template>

<style scoped>
.p5-tyt-loader {
  position: fixed;
  inset: 0;
  z-index: 9995;
  background: #000000;
  overflow: hidden;
  cursor: pointer;
}

.p5-shutter {
  position: absolute;
  inset: -12%;
  transition: transform 0.56s cubic-bezier(0.77, 0, 0.175, 1);
  will-change: transform;
  z-index: 1;
}

.p5-shutter-top {
  clip-path: polygon(0 0, 100% 0, 100% 42%, 0 60%);
  background: #000000;
}

.p5-shutter-bottom {
  clip-path: polygon(0 60%, 100% 42%, 100% 100%, 0 100%);
  background: #000000;
  border-top: 4px solid #e60012;
}

.p5-tyt-figure {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 5;
  pointer-events: none;
  perspective: 900px;
  animation: p5-tyt-enter 0.4s cubic-bezier(0.23, 1, 0.32, 1) both;
}

.p5-tyt-img {
  width: clamp(190px, 32vw, 270px);
  height: auto;
  filter: drop-shadow(0 0 28px rgba(230, 0, 18, 0.35));
  transform-style: preserve-3d;
  will-change: transform;
  animation: p5-tyt-float-flip 1.5s cubic-bezier(0.34, 1.56, 0.64, 1) infinite;
}

.p5-tyt-hint {
  position: fixed;
  left: clamp(1.25rem, 4vw, 2.5rem);
  bottom: clamp(1.5rem, 4vw, 2.5rem);
  z-index: 5;
}

.p5-tyt-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  height: 4px;
  background: rgba(255, 255, 255, 0.12);
  z-index: 6;
}

.p5-tyt-bar-fill {
  height: 100%;
  background: #e60012;
  transform-origin: left center;
  transition: transform 60ms linear;
}

@keyframes p5-tyt-enter {
  from {
    opacity: 0;
    transform: translate3d(24px, 16px, 0) scale(0.96);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
  }
}

@keyframes p5-tyt-float-flip {
  0% {
    transform: translate3d(0, 0, 0) scale(1) rotateY(0deg) rotateZ(0deg);
  }
  20% {
    transform: translate3d(0, -18px, 0) scale(1.06) rotateY(0deg) rotateZ(-3deg);
  }
  50% {
    transform: translate3d(0, -28px, 0) scale(1.1) rotateY(180deg) rotateZ(3deg);
  }
  78% {
    transform: translate3d(0, -8px, 0) scale(1.03) rotateY(360deg) rotateZ(-2deg);
  }
  90% {
    transform: translate3d(0, 6px, 0) scale(0.96) rotateY(360deg) rotateZ(0deg);
  }
  100% {
    transform: translate3d(0, 0, 0) scale(1) rotateY(360deg) rotateZ(0deg);
  }
}

/* Exit: fade emblem cleanly + diagonal crimson-edged split */
.p5-tyt-loader.is-exiting {
  background: transparent;
  pointer-events: none;
}

.p5-tyt-loader.is-exiting .p5-tyt-figure,
.p5-tyt-loader.is-exiting .p5-tyt-hint,
.p5-tyt-loader.is-exiting .p5-tyt-bar {
  opacity: 0 !important;
  visibility: hidden;
  transition: opacity 0.14s cubic-bezier(0.23, 1, 0.32, 1), visibility 0s linear 0.14s;
}

.p5-tyt-loader.is-exiting .p5-shutter-top {
  transform: translate3d(-110%, -110%, 0);
}

.p5-tyt-loader.is-exiting .p5-shutter-bottom {
  transform: translate3d(110%, 110%, 0);
}
</style>
