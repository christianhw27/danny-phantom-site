<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';

interface TransitionTemplate {
  id: 'take-your-time' | 'trans-slash' | 'trans-shatter' | 'trans-comic' | 'trans-iris' | 'trans-rip';
  name: string;
  swapAt: number;
  duration: number;
}

const TEMPLATES: TransitionTemplate[] = [
  { id: 'take-your-time', name: 'TAKE YOUR TIME', swapAt: 300, duration: 740 },
  { id: 'trans-slash', name: 'ALL-OUT SLASH', swapAt: 280, duration: 680 },
  { id: 'trans-shatter', name: 'GLASS SHATTER', swapAt: 390, duration: 980 },
  { id: 'trans-comic', name: 'COMIC CUT-IN', swapAt: 290, duration: 660 },
  { id: 'trans-iris', name: 'STAR IRIS', swapAt: 310, duration: 720 },
  { id: 'trans-rip', name: 'TORN PAPER RIP', swapAt: 360, duration: 920 },
];

interface GlassShard {
  clip: string;
  tx: string;
  ty: string;
  rz: string;
  rx: string;
  ry: string;
  color: string;
  delay: string;
}

// 16 jagged shards tiling 100% of the viewport around impact core (42%, 54%)
// Matching the iconic Persona 5 crimson shattered glass pattern
const GLASS_SHARDS: GlassShard[] = [
  // Inner core ring (fast, violent burst)
  { clip: 'polygon(42% 54%, 34% 43%, 47% 39%)', tx: '-8vw', ty: '-30vh', rz: '-52deg', rx: '48deg', ry: '-26deg', color: '#ff1a24', delay: '0ms' },
  { clip: 'polygon(42% 54%, 47% 39%, 61% 42%)', tx: '22vw', ty: '-26vh', rz: '44deg', rx: '-40deg', ry: '34deg', color: '#d4000f', delay: '10ms' },
  { clip: 'polygon(42% 54%, 61% 42%, 62% 57%)', tx: '40vw', ty: '-4vh', rz: '38deg', rx: '22deg', ry: '52deg', color: '#ff0814', delay: '5ms' },
  { clip: 'polygon(42% 54%, 62% 57%, 52% 68%)', tx: '28vw', ty: '34vh', rz: '58deg', rx: '-44deg', ry: '28deg', color: '#e60012', delay: '12ms' },
  { clip: 'polygon(42% 54%, 52% 68%, 35% 70%)', tx: '2vw', ty: '42vh', rz: '-34deg', rx: '54deg', ry: '18deg', color: '#c9000f', delay: '8ms' },
  { clip: 'polygon(42% 54%, 35% 70%, 24% 60%)', tx: '-30vw', ty: '32vh', rz: '-48deg', rx: '-36deg', ry: '-38deg', color: '#ff141e', delay: '14ms' },
  { clip: 'polygon(42% 54%, 24% 60%, 26% 47%)', tx: '-42vw', ty: '2vh', rz: '-36deg', rx: '26deg', ry: '-48deg', color: '#dd0011', delay: '4ms' },
  { clip: 'polygon(42% 54%, 26% 47%, 34% 43%)', tx: '-26vw', ty: '-22vh', rz: '-62deg', rx: '38deg', ry: '-22deg', color: '#ff0011', delay: '6ms' },

  // Outer giant shards (heavy glass slabs flying outward with 3D tumble)
  { clip: 'polygon(0% 0%, 19% 0%, 34% 43%, 26% 47%, 0% 24%)', tx: '-38vw', ty: '-36vh', rz: '-22deg', rx: '24deg', ry: '-32deg', color: '#e60012', delay: '22ms' },
  { clip: 'polygon(19% 0%, 48% 0%, 47% 39%, 34% 43%)', tx: '-6vw', ty: '-46vh', rz: '14deg', rx: '36deg', ry: '-12deg', color: '#f70013', delay: '26ms' },
  { clip: 'polygon(48% 0%, 84% 0%, 61% 42%, 47% 39%)', tx: '24vw', ty: '-44vh', rz: '24deg', rx: '-28deg', ry: '22deg', color: '#d90010', delay: '18ms' },
  { clip: 'polygon(84% 0%, 100% 0%, 100% 42%, 61% 42%)', tx: '48vw', ty: '-28vh', rz: '30deg', rx: '18deg', ry: '42deg', color: '#ff0a16', delay: '24ms' },
  { clip: 'polygon(100% 42%, 100% 100%, 72% 100%, 62% 57%, 61% 42%)', tx: '50vw', ty: '28vh', rz: '22deg', rx: '-26deg', ry: '36deg', color: '#cc0010', delay: '20ms' },
  { clip: 'polygon(72% 100%, 32% 100%, 35% 70%, 52% 68%, 62% 57%)', tx: '12vw', ty: '48vh', rz: '-18deg', rx: '-38deg', ry: '16deg', color: '#f00012', delay: '28ms' },
  { clip: 'polygon(32% 100%, 0% 100%, 0% 56%, 24% 60%, 35% 70%)', tx: '-42vw', ty: '42vh', rz: '-28deg', rx: '-24deg', ry: '-30deg', color: '#ff0011', delay: '20ms' },
  { clip: 'polygon(0% 24%, 26% 47%, 24% 60%, 0% 56%)', tx: '-52vw', ty: '-2vh', rz: '-16deg', rx: '18deg', ry: '-44deg', color: '#d2000f', delay: '16ms' },
];

const COMIC_CALLOUTS = ['SHOWTIME!', 'WHOA!', 'LOOKING COOL!'];

const activeId = ref<TransitionTemplate['id'] | null>(null);
const activeName = ref('');
const routeLabel = ref('');
const comicText = ref('SHOWTIME!');
const irisX = ref(50);
const irisY = ref(50);

let lastIndex = -1;
let templateBag: number[] = [];
let lastComicIndex = -1;
let comicBag: number[] = [];
let isAnimating = false;

function drawFromBag(size: number, bag: number[], last: number): { index: number; nextBag: number[] } {
  let pool = bag;
  if (pool.length === 0) {
    pool = Array.from({ length: size }, (_, i) => i);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    // Avoid repeating the last item across cycle boundary
    if (size > 1 && pool[pool.length - 1] === last) {
      [pool[0], pool[pool.length - 1]] = [pool[pool.length - 1], pool[0]];
    }
  }
  const index = pool.pop() as number;
  return { index, nextBag: pool };
}
let swapTimer: number | undefined;
let doneTimer: number | undefined;
let lastClickX = 0;
let lastClickY = 0;
let hasClick = false;

const onPointerDown = (e: PointerEvent) => {
  lastClickX = e.clientX;
  lastClickY = e.clientY;
  hasClick = true;
};

function runTransition(label: string, onSwap: () => void) {
  if (isAnimating) {
    onSwap();
    return;
  }

  isAnimating = true;
  window.clearTimeout(swapTimer);
  window.clearTimeout(doneTimer);

  // Shuffle-bag pick: every transition plays once per cycle before repeating
  const picked = drawFromBag(TEMPLATES.length, templateBag, lastIndex);
  templateBag = picked.nextBag;
  lastIndex = picked.index;

  const t = TEMPLATES[picked.index];
  activeName.value = t.name;
  routeLabel.value = label;

  if (t.id === 'trans-comic') {
    const pickedComic = drawFromBag(COMIC_CALLOUTS.length, comicBag, lastComicIndex);
    comicBag = pickedComic.nextBag;
    lastComicIndex = pickedComic.index;
    comicText.value = COMIC_CALLOUTS[pickedComic.index];
  } else if (t.id === 'trans-iris') {
    if (hasClick && window.innerWidth > 0 && window.innerHeight > 0) {
      irisX.value = Math.round((lastClickX / window.innerWidth) * 100);
      irisY.value = Math.round((lastClickY / window.innerHeight) * 100);
    } else {
      irisX.value = 50;
      irisY.value = 50;
    }
  }

  activeId.value = null;
  requestAnimationFrame(() => {
    activeId.value = t.id;

    swapTimer = window.setTimeout(() => {
      onSwap();
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }, t.swapAt);

    doneTimer = window.setTimeout(() => {
      activeId.value = null;
      isAnimating = false;
    }, t.duration);
  });
}

defineExpose({ runTransition });

onMounted(() => {
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener('pointerdown', onPointerDown);
  window.clearTimeout(swapTimer);
  window.clearTimeout(doneTimer);
});
</script>

<template>
  <div aria-hidden="true">
    <!-- Floating badge showing active transition name (briefly) -->
    <div
      v-if="activeId"
      class="fixed top-3 right-3 sm:top-4 sm:right-4 z-[9990] pointer-events-none max-w-[calc(100vw-1.5rem)] bg-[#09090B] text-[#FFD400] border-2 border-white px-2.5 sm:px-3 py-1 transform -skew-x-12 font-mono-code text-[10px] sm:text-[11px] font-bold uppercase shadow-[4px_4px_0_#E60012]"
    >
      <span class="block transform skew-x-12 truncate">{{ activeName }} · {{ routeLabel }}</span>
    </div>

    <!-- T1: TAKE YOUR TIME -->
    <div
      class="p5-t-layer p5-t-tyt"
      :class="{ 'is-active': activeId === 'take-your-time' }"
    >
      <img
        src="https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797917627/goblog/image/take-your-time-joker-alpha.webp"
        width="196"
        height="263"
        alt=""
        class="p5-t-tyt-img"
      />
    </div>

    <!-- T2: ALL-OUT SLASH -->
    <div
      class="p5-t-layer"
      :class="{ 'is-active': activeId === 'trans-slash' }"
    >
      <div class="p5-t-blade b1"></div>
      <div class="p5-t-blade b2"></div>
      <div class="p5-t-blade b3"></div>
    </div>

    <!-- T3: GLASS SHATTER (Persona 5 crimson spiderweb shatter) -->
    <div
      class="p5-t-layer p5-shatter-stage"
      :class="{ 'is-active': activeId === 'trans-shatter' }"
    >
      <!-- Black fissure backdrop that shows inside cracks before shards fly away -->
      <div class="p5-shatter-backdrop"></div>

      <!-- 16 irregular crimson glass shards radiating from (42%, 54%) -->
      <div
        v-for="(shard, i) in GLASS_SHARDS"
        :key="i"
        class="p5-glass-shard"
        :style="{
          clipPath: shard.clip,
          backgroundColor: shard.color,
          '--tx': shard.tx,
          '--ty': shard.ty,
          '--rz': shard.rz,
          '--rx': shard.rx,
          '--ry': shard.ry,
          '--s-delay': shard.delay,
        }"
      ></div>

      <!-- Crisp jagged black spiderweb cracks + impact core -->
      <svg
        class="p5-shatter-cracks"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <g stroke="#050507" stroke-linecap="square" stroke-linejoin="miter" fill="none">
          <!-- Primary radial crack lines from impact point (42, 54) -->
          <path stroke-width="0.9" d="M42,54 L34,43 L19,0" />
          <path stroke-width="0.85" d="M42,54 L47,39 L48,0" />
          <path stroke-width="0.95" d="M42,54 L61,42 L84,0" />
          <path stroke-width="0.9" d="M42,54 L62,57 L72,100" />
          <path stroke-width="0.85" d="M42,54 L52,68 L35,70 L32,100" />
          <path stroke-width="0.9" d="M42,54 L24,60 L0,56" />
          <path stroke-width="0.8" d="M42,54 L26,47 L0,24" />
          <path stroke-width="0.7" d="M61,42 L100,42" />
          <path stroke-width="0.65" d="M61,42 L68,26 L100,14" />
          <path stroke-width="0.6" d="M34,43 L18,28 L12,0" />
          <path stroke-width="0.65" d="M24,60 L14,82 L0,92" />
          <path stroke-width="0.65" d="M52,68 L69,80 L88,78 L100,88" />
          <path stroke-width="0.55" d="M62,57 L84,56 L100,64" />
          <path stroke-width="0.55" d="M47,39 L56,22 L62,12" />
          <path stroke-width="0.5" d="M26,47 L11,48 L0,43" />

          <!-- Concentric spiderweb fracture rings -->
          <path stroke-width="0.6" d="M34,43 L47,39 L61,42 L62,57 L52,68 L35,70 L24,60 L26,47 Z" />
          <path stroke-width="0.4" d="M28,34 L49,26 L70,29 L76,55 L64,76 L34,82 L14,72 L13,44 Z" />
          <path stroke-width="0.35" d="M18,28 L33,18 L56,22 L76,18" />
          <path stroke-width="0.35" d="M14,82 L34,82 L54,88 L69,80" />
        </g>

        <!-- Jagged black impact crater hole -->
        <polygon
          fill="#050507"
          points="39.5,52 43,50.5 45.2,53 44.5,56.5 41.2,57.8 38.5,55.5"
        />
        <!-- Razor white specular hairlines near impact core -->
        <g stroke="#ffffff" stroke-width="0.22" opacity="0.65" fill="none">
          <path d="M42,54 L54,47" />
          <path d="M42,54 L31,45" />
          <path d="M42,54 L48,65" />
          <path d="M42,54 L29,57" />
        </g>
      </svg>

      <!-- Brief crisp white impact flash at hit point -->
      <div class="p5-shatter-flash"></div>
    </div>

    <!-- T4: COMIC CUT-IN (Upgraded full-bleed yellow halftone banner) -->
    <div
      class="p5-t-layer p5-comic-stage"
      :class="{ 'is-active': activeId === 'trans-comic' }"
    >
      <div class="p5-comic-backdrop"></div>

      <div class="p5-comic-strip">
        <!-- Subtle diagonal speed lines inside the comic strip -->
        <div class="p5-comic-speedlines" aria-hidden="true"></div>

        <!-- Giant bold comic callout -->
        <div class="p5-comic-callout">
          {{ comicText }}
        </div>
      </div>
    </div>

    <!-- T5: STAR IRIS -->
    <div
      class="p5-t-layer"
      :class="{ 'is-active': activeId === 'trans-iris' }"
    >
      <svg
        viewBox="0 0 200 200"
        class="p5-star-iris"
        :style="{ left: `${irisX}%`, top: `${irisY}%` }"
      >
        <polygon
          fill="#E60012"
          stroke="#09090B"
          stroke-width="8"
          points="100,5 123,68 190,68 136,108 156,174 100,134 44,174 64,108 10,68 77,68"
        />
      </svg>
    </div>

    <!-- T6: TORN PAPER RIP (Transparent center tear reveals the NEW page behind!) -->
    <div
      class="p5-t-layer p5-rip-stage"
      :class="{ 'is-active': activeId === 'trans-rip' }"
    >
      <!-- Top-left dark sheet with jagged white/black/red torn edge -->
      <svg
        viewBox="0 0 1000 600"
        preserveAspectRatio="none"
        class="p5-rip-half is-top-half"
        aria-hidden="true"
      >
        <!-- Solid dark paper covering top-left down to jagged seam -->
        <path
          fill="#141417"
          d="M-20,-20 L1020,-20 L1020,164 L966,184 L922,196 L876,222 L832,226 L786,252 L740,262 L696,288 L648,292 L602,318 L556,326 L510,350 L462,356 L416,384 L368,390 L324,416 L276,422 L230,448 L182,456 L136,482 L88,488 L42,514 L-20,534 Z"
        />
        <!-- Crisp red inner trim peeking along tear edge -->
        <path
          fill="none"
          stroke="#E60012"
          stroke-width="14"
          stroke-linejoin="miter"
          d="M-20,534 L42,514 L88,488 L136,482 L182,456 L230,448 L276,422 L324,416 L368,390 L416,384 L462,356 L510,350 L556,326 L602,318 L648,292 L696,288 L740,262 L786,252 L832,226 L876,222 L922,196 L966,184 L1020,164"
        />
        <!-- Raw white torn paper fibers hugging the rip -->
        <path
          fill="none"
          stroke="#FFFFFF"
          stroke-width="9"
          stroke-linejoin="miter"
          d="M-20,524 L42,504 L88,478 L136,472 L182,446 L230,438 L276,412 L324,406 L368,380 L416,374 L462,346 L510,340 L556,316 L602,308 L648,282 L696,278 L740,252 L786,242 L832,216 L876,212 L922,186 L966,174 L1020,154"
        />
        <!-- Bold black comic ink tear stroke -->
        <path
          fill="none"
          stroke="#09090B"
          stroke-width="5"
          stroke-linejoin="miter"
          d="M-20,518 L42,498 L88,472 L136,466 L182,440 L230,432 L276,406 L324,400 L368,374 L416,368 L462,340 L510,334 L556,310 L602,302 L648,276 L696,272 L740,246 L786,236 L832,210 L876,206 L922,180 L966,168 L1020,148"
        />
        <!-- Tiny white scratch flecks on dark paper -->
        <polygon fill="#FFFFFF" points="242,380 282,356 296,352 274,374" />
        <polygon fill="#FFFFFF" points="496,278 548,252 566,260 522,284 486,290" />
      </svg>

      <!-- Bottom-right dark sheet with jagged white/black/red torn edge -->
      <svg
        viewBox="0 0 1000 600"
        preserveAspectRatio="none"
        class="p5-rip-half is-bottom-half"
        aria-hidden="true"
      >
        <!-- Solid dark paper covering bottom-right up to jagged seam -->
        <path
          fill="#141417"
          d="M-20,520 L42,500 L88,474 L136,468 L182,442 L230,434 L276,408 L324,402 L368,376 L416,370 L462,342 L510,336 L556,312 L602,304 L648,278 L696,274 L740,248 L786,238 L832,212 L876,208 L922,182 L966,170 L1020,150 L1020,620 L-20,620 Z"
        />
        <!-- Crisp red inner trim peeking along tear edge -->
        <path
          fill="none"
          stroke="#E60012"
          stroke-width="14"
          stroke-linejoin="miter"
          d="M-20,520 L42,500 L88,474 L136,468 L182,442 L230,434 L276,408 L324,402 L368,376 L416,370 L462,342 L510,336 L556,312 L602,304 L648,278 L696,274 L740,248 L786,238 L832,212 L876,208 L922,182 L966,170 L1020,150"
        />
        <!-- Raw white torn paper fibers hugging the rip -->
        <path
          fill="none"
          stroke="#FFFFFF"
          stroke-width="9"
          stroke-linejoin="miter"
          d="M-20,530 L42,510 L88,484 L136,478 L182,452 L230,444 L276,418 L324,412 L368,386 L416,380 L462,352 L510,346 L556,322 L602,314 L648,288 L696,284 L740,258 L786,248 L832,222 L876,218 L922,192 L966,180 L1020,160"
        />
        <!-- Bold black comic ink tear stroke -->
        <path
          fill="none"
          stroke="#09090B"
          stroke-width="5"
          stroke-linejoin="miter"
          d="M-20,536 L42,516 L88,490 L136,484 L182,458 L230,450 L276,424 L324,418 L368,392 L416,386 L462,358 L510,352 L556,328 L602,320 L648,294 L696,290 L740,264 L786,254 L832,228 L876,224 L922,198 L966,186 L1020,166"
        />
        <!-- Small jagged white tear sliver on dark paper -->
        <polygon fill="#FFFFFF" points="656,392 706,368 726,358 700,382 642,402" />
      </svg>
    </div>
  </div>
</template>

<style scoped>
.p5-t-layer {
  position: fixed;
  inset: 0;
  z-index: 9960;
  pointer-events: none;
  display: none;
  overflow: hidden;
}

.p5-t-layer.is-active {
  display: block;
}

/* T1: Take Your Time */
.p5-t-tyt {
  background: #000000;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  perspective: 900px;
}

.p5-t-tyt.is-active {
  display: flex;
  animation: p5-t-fade 0.72s ease forwards;
}

.p5-t-tyt-img {
  width: clamp(180px, 30vw, 260px);
  height: auto;
  filter: drop-shadow(0 0 24px rgba(230, 0, 18, 0.4));
  transform-style: preserve-3d;
  will-change: transform;
}

.p5-t-tyt.is-active .p5-t-tyt-img {
  animation: p5-t-tyt-bounce-flip 0.72s cubic-bezier(0.25, 0.9, 0.35, 1) forwards;
}

@keyframes p5-t-tyt-bounce-flip {
  0% {
    transform: translate3d(0, 18px, 0) scale(0.88) rotateY(0deg);
  }
  42% {
    transform: translate3d(0, -18px, 0) scale(1.06) rotateY(180deg);
  }
  78% {
    transform: translate3d(0, 4px, 0) scale(0.98) rotateY(360deg);
  }
  100% {
    transform: translate3d(0, 0, 0) scale(1) rotateY(360deg);
  }
}

@keyframes p5-t-fade {
  0% { opacity: 0; }
  22% { opacity: 1; }
  78% { opacity: 1; }
  100% { opacity: 0; }
}

/* T2: All-Out Slash */
.p5-t-blade {
  position: absolute;
  top: -40%;
  left: -130%;
  width: 140%;
  height: 180%;
  transform: skewX(-28deg);
}

.p5-t-layer.is-active .p5-t-blade {
  animation: p5-t-blade-wipe 0.62s cubic-bezier(0.65, 0, 0.35, 1) forwards;
}

.p5-t-blade.b1 { background: #e60012; animation-delay: 0s; z-index: 1; }
.p5-t-blade.b2 { background: #09090b; animation-delay: 0.1s; z-index: 2; }
.p5-t-blade.b3 { background: #ffffff; animation-delay: 0.18s; z-index: 3; }

@keyframes p5-t-blade-wipe {
  0% { transform: translateX(0) skewX(-28deg); }
  45% { transform: translateX(95%) skewX(-28deg); }
  55% { transform: translateX(95%) skewX(-28deg); }
  100% { transform: translateX(215%) skewX(-28deg); }
}

/* T3: Persona 5 Crimson Glass Shatter */
.p5-shatter-stage {
  perspective: 1100px;
}

.p5-shatter-backdrop {
  position: absolute;
  inset: 0;
  background: #050507;
  opacity: 0;
}

.p5-t-layer.is-active .p5-shatter-backdrop {
  animation: p5-shatter-bg 0.96s ease forwards;
}

@keyframes p5-shatter-bg {
  0% { opacity: 0; }
  10% { opacity: 1; }
  46% { opacity: 1; }
  72% { opacity: 0.25; }
  100% { opacity: 0; }
}

.p5-glass-shard {
  position: absolute;
  inset: 0;
  opacity: 0;
  background-image: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.24) 0%,
    rgba(255, 255, 255, 0.04) 36%,
    rgba(0, 0, 0, 0.14) 100%
  );
  transform-origin: 42% 54%;
  will-change: transform, opacity;
  backface-visibility: visible;
}

.p5-t-layer.is-active .p5-glass-shard {
  animation: p5-shard-burst 0.96s cubic-bezier(0.22, 0.85, 0.32, 1) var(--s-delay, 0ms) forwards;
}

@keyframes p5-shard-burst {
  0% {
    opacity: 0;
    transform: translate3d(0, 0, 0) scale(1.03);
  }
  10% {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
  }
  /* Dramatic calm hold so user clearly sees the crimson spiderweb crack */
  44% {
    opacity: 1;
    transform: translate3d(0, 0, 0) rotateZ(0deg) rotateX(0deg) rotateY(0deg) scale(1);
  }
  /* Smooth radial 3D shatter outward like real glass */
  100% {
    opacity: 0;
    transform: translate3d(var(--tx), var(--ty), 140px) rotateZ(var(--rz)) rotateX(var(--rx)) rotateY(var(--ry)) scale(0.84);
  }
}

.p5-shatter-cracks {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 4;
  opacity: 0;
  transform-origin: 42% 54%;
  will-change: transform, opacity;
}

.p5-t-layer.is-active .p5-shatter-cracks {
  animation: p5-cracks-snap 0.96s ease forwards;
}

@keyframes p5-cracks-snap {
  0% {
    opacity: 0;
    transform: scale(0.86);
  }
  10% {
    opacity: 1;
    transform: scale(1.02);
  }
  16% {
    opacity: 1;
    transform: scale(1);
  }
  44% {
    opacity: 1;
    transform: scale(1);
  }
  62% {
    opacity: 0;
    transform: scale(1.12);
  }
  100% {
    opacity: 0;
    transform: scale(1.15);
  }
}

.p5-shatter-flash {
  position: absolute;
  left: 42%;
  top: 54%;
  width: 240px;
  height: 240px;
  border-radius: 9999px;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.9) 0%, rgba(255, 212, 0, 0.35) 30%, transparent 70%);
  transform: translate(-50%, -50%) scale(0);
  z-index: 5;
  opacity: 0;
  pointer-events: none;
}

.p5-t-layer.is-active .p5-shatter-flash {
  animation: p5-impact-flash 0.28s ease-out forwards;
}

@keyframes p5-impact-flash {
  0% { opacity: 0.95; transform: translate(-50%, -50%) scale(0.2); }
  45% { opacity: 0.9; transform: translate(-50%, -50%) scale(1.8); }
  100% { opacity: 0; transform: translate(-50%, -50%) scale(3); }
}

/* T4: Upgraded Yellow Halftone Comic Cut-In */
.p5-comic-stage {
  display: none;
  align-items: center;
  justify-content: center;
}

.p5-comic-stage.is-active {
  display: flex;
}

.p5-comic-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(9, 9, 11, 0.72);
  opacity: 0;
}

.p5-comic-stage.is-active .p5-comic-backdrop {
  animation: p5-comic-bg 0.64s ease forwards;
}

@keyframes p5-comic-bg {
  0% { opacity: 0; }
  18% { opacity: 1; }
  78% { opacity: 1; }
  100% { opacity: 0; }
}

.p5-comic-strip {
  position: relative;
  width: 132vw;
  min-height: clamp(150px, 24vh, 230px);
  background-color: #ffd400;
  background-image: radial-gradient(rgba(9, 9, 11, 0.24) 2.5px, transparent 2.5px);
  background-size: 14px 14px;
  border-top: 9px solid #09090b;
  border-bottom: 9px solid #09090b;
  box-shadow:
    0 18px 0 #e60012,
    0 -14px 0 #09090b,
    0 28px 0 rgba(9, 9, 11, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  transform: translate3d(-135vw, 0, 0) rotate(-5deg) skewX(-12deg);
  will-change: transform;
}

.p5-comic-stage.is-active .p5-comic-strip {
  animation: p5-comic-glide 0.64s cubic-bezier(0.25, 0.9, 0.35, 1) forwards;
}

@keyframes p5-comic-glide {
  0% {
    transform: translate3d(-135vw, 4vh, 0) rotate(-5deg) skewX(-12deg);
  }
  30% {
    transform: translate3d(0, 0, 0) rotate(-5deg) skewX(-12deg);
  }
  70% {
    transform: translate3d(0, 0, 0) rotate(-5deg) skewX(-12deg);
  }
  100% {
    transform: translate3d(135vw, -4vh, 0) rotate(-5deg) skewX(-12deg);
  }
}

.p5-comic-speedlines {
  position: absolute;
  inset: 0;
  background-image: repeating-linear-gradient(
    90deg,
    transparent 0px,
    transparent 46px,
    rgba(255, 255, 255, 0.28) 46px,
    rgba(255, 255, 255, 0.28) 54px,
    transparent 54px,
    transparent 120px,
    rgba(230, 0, 18, 0.14) 120px,
    rgba(230, 0, 18, 0.14) 132px
  );
  opacity: 0.9;
  pointer-events: none;
}

.p5-comic-callout {
  position: relative;
  z-index: 2;
  font-family: 'Anton', 'Impact', 'Arial Black', sans-serif;
  font-size: clamp(2.2rem, 10.5vw, 7.2rem);
  line-height: 0.95;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: #09090b;
  text-shadow:
    5px 5px 0 #ffffff,
    10px 10px 0 #e60012;
  transform: skewX(12deg);
  white-space: nowrap;
  padding: 0 2rem;
}

.p5-comic-stage.is-active .p5-comic-callout {
  animation: p5-callout-pop 0.64s cubic-bezier(0.25, 0.9, 0.35, 1) forwards;
}

@keyframes p5-callout-pop {
  0% { transform: skewX(12deg) scale(0.9); }
  30% { transform: skewX(12deg) scale(1.06); }
  45% { transform: skewX(12deg) scale(1); }
  70% { transform: skewX(12deg) scale(1); }
  100% { transform: skewX(12deg) scale(0.95); }
}

/* T5: Star Iris */
.p5-star-iris {
  position: absolute;
  width: 140px;
  height: 140px;
  transform: translate(-50%, -50%) scale(0) rotate(0deg);
  transform-origin: center;
}

.p5-t-layer.is-active .p5-star-iris {
  animation: p5-t-iris 0.7s cubic-bezier(0.45, 0, 0.25, 1) forwards;
}

@keyframes p5-t-iris {
  0% { transform: translate(-50%, -50%) scale(0) rotate(0deg); }
  44% { transform: translate(-50%, -50%) scale(22) rotate(65deg); }
  58% { transform: translate(-50%, -50%) scale(22) rotate(78deg); }
  100% { transform: translate(-50%, -50%) scale(0) rotate(140deg); }
}

/* T6: Persona 5 Transparent Tear Reveal (shows the NEW page behind!) */
.p5-rip-stage {
  overflow: hidden;
  background: transparent;
}

.p5-rip-half {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  will-change: transform, opacity;
}

.p5-rip-half.is-top-half {
  transform: translate3d(-10%, -105%, 0);
}

.p5-rip-half.is-bottom-half {
  transform: translate3d(10%, 105%, 0);
}

.p5-rip-stage.is-active .p5-rip-half.is-top-half {
  animation: p5-rip-top-peel 0.9s cubic-bezier(0.25, 0.9, 0.35, 1) forwards;
}

.p5-rip-stage.is-active .p5-rip-half.is-bottom-half {
  animation: p5-rip-bottom-peel 0.9s cubic-bezier(0.25, 0.9, 0.35, 1) forwards;
}

@keyframes p5-rip-top-peel {
  /* Slam closed to cover old page */
  0% { transform: translate3d(-6%, -105%, 0); opacity: 1; }
  24% { transform: translate3d(0%, 0%, 0); opacity: 1; }
  /* Hold briefly while NEW page swaps behind */
  44% { transform: translate3d(0%, 0%, 0); opacity: 1; }
  /* Rip slightly open so the NEW page peeks straight through the jagged gap */
  60% { transform: translate3d(-1.5%, -9%, 0); opacity: 1; }
  /* Peel completely off top-left to reveal the NEW page */
  100% { transform: translate3d(-16%, -115%, 0); opacity: 1; }
}

@keyframes p5-rip-bottom-peel {
  /* Slam closed to cover old page */
  0% { transform: translate3d(6%, 105%, 0); opacity: 1; }
  24% { transform: translate3d(0%, 0%, 0); opacity: 1; }
  /* Hold briefly while NEW page swaps behind */
  44% { transform: translate3d(0%, 0%, 0); opacity: 1; }
  /* Rip slightly open so the NEW page peeks straight through the jagged gap */
  60% { transform: translate3d(1.5%, 9%, 0); opacity: 1; }
  /* Peel completely off bottom-right to reveal the NEW page */
  100% { transform: translate3d(16%, 115%, 0); opacity: 1; }
}
</style>
