<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

interface CommandItem {
  id: string;
  label: string;
  sub: string;
  boxIdx?: number;
  badgeType: 'l2' | 'dpad' | 'triangle' | 'square' | 'circle' | 'cross';
  keyHint: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotate: number;
  origin: string;
  blackPoly: string;
  redPoly: string;
  /** Optional extra red needle/accent inside same blade coordinate space */
  extraRedPoly?: string;
  badgeStyle: string;
  labelStyle: string;
  subStyle: string;
  fontSize: string;
  action: () => void;
}

const route = useRoute();
const router = useRouter();

const isOpen = ref(false);
const menuX = ref(0);
const menuY = ref(0);
const activeId = ref<string | null>(null);
const toastText = ref('');
let toastTimer: number | null = null;

function showToast(msg: string) {
  toastText.value = msg;
  if (toastTimer !== null) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastText.value = '';
  }, 1800);
}

function closeMenu() {
  isOpen.value = false;
  activeId.value = null;
}

function go(path: string) {
  closeMenu();
  if (route.path === path) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  router.push(path);
}

function handleBackOrTop() {
  closeMenu();
  if (route.path !== '/' && window.history.length > 1) {
    router.back();
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

async function handleCopyLink() {
  closeMenu();
  try {
    await navigator.clipboard.writeText(window.location.href);
    showToast('LINK COPIED!');
  } catch {
    showToast('COPY FAILED');
  }
}

const commands = computed<CommandItem[]>(() => {
  const canGoBack = route.path !== '/' && window.history.length > 1;
  return [
    // 1. ORDER position (top-left): chunky banner + thin upper red needle + tightly docked L2 badge
    {
      id: 'back',
      label: canGoBack ? 'BACK' : 'TOP',
      sub: canGoBack ? 'Previous Page' : 'Scroll to Top',
      badgeType: 'l2',
      keyHint: '1',
      x: -268,
      y: -88,
      w: 222,
      h: 72,
      rotate: 26,
      origin: '96% 78%',
      // Upper needle hugs TOP edge pointing up-left, just like the reference image!
      extraRedPoly: '-46,-18 -40,-24 98,10 88,18',
      // Sleek trailing flare along bottom-right hugging the blade (turns white on hover!)
      redPoly: '18,58 176,56 170,72 34,68',
      blackPoly: '0,6 164,8 214,48 164,54 218,62 152,64 14,62',
      badgeStyle: 'position:absolute; right:26px; bottom:4px; transform:rotate(-26deg);',
      labelStyle: 'position:absolute; left:22px; top:11px;',
      subStyle: 'position:absolute; left:28px; bottom:2px;',
      fontSize: '2.2rem',
      action: handleBackOrTop,
    },
    // 2. GUN position (mid-left): wide thick wedge + clean tucked crimson tail shooting down-left
    {
      id: 'copy',
      label: 'COPY',
      sub: 'Share Link',
      badgeType: 'dpad',
      keyHint: '2',
      x: -272,
      y: -12,
      w: 226,
      h: 74,
      rotate: -3,
      origin: '96% 50%',
      // Sleek angled crimson wing tucked cleanly behind lower edge (no fat messy blob)
      redPoly: '16,66 156,50 144,76 42,84 -16,104 -20,98 30,72',
      blackPoly: '0,8 170,22 226,38 168,54 14,68',
      badgeStyle: 'position:absolute; right:48px; top:16px;',
      labelStyle: 'position:absolute; left:22px; top:12px;',
      subStyle: 'position:absolute; left:30px; bottom:7px;',
      fontSize: '2.2rem',
      action: handleCopyLink,
    },
    // 3. PERSONA position (top-right): razor tip + long sleek crimson ribbon flaring right
    {
      id: 'projects',
      label: 'PROJECTS',
      boxIdx: 6,
      sub: 'Operations',
      badgeType: 'triangle',
      keyHint: '3',
      x: -14,
      y: -86,
      w: 294,
      h: 82,
      rotate: -20,
      origin: '2% 85%',
      redPoly: '48,68 292,16 284,66 72,76',
      blackPoly: '0,68 70,18 242,4 246,64 74,70',
      badgeStyle: 'position:absolute; left:48px; top:27px;',
      labelStyle: 'position:absolute; left:92px; top:15px;',
      subStyle: 'position:absolute; left:104px; bottom:5px;',
      fontSize: '1.98rem',
      action: () => go('/projects'),
    },
    // 4. ITEM position (center-right): crisp bar, shortened red edge so it never touches ARCHIVES badge
    {
      id: 'logs',
      label: 'LOGS',
      sub: 'Read Journal',
      badgeType: 'square',
      keyHint: '4',
      x: -54,
      y: -14,
      w: 168,
      h: 72,
      rotate: -4,
      origin: '8% 50%',
      redPoly: '18,56 142,46 136,68 28,66',
      blackPoly: '6,30 42,6 154,4 148,60 36,64',
      badgeStyle: 'position:absolute; left:6px; top:16px;',
      labelStyle: 'position:absolute; left:48px; top:12px;',
      subStyle: 'position:absolute; left:52px; bottom:3px;',
      fontSize: '2.1rem',
      action: () => go('/blog'),
    },
    // 5. SWORD position (far-right): thick sweeping blade with generous right flare
    {
      id: 'archives',
      label: 'ARCHIVES',
      sub: 'Case Files',
      badgeType: 'circle',
      keyHint: '5',
      x: 88,
      y: -4,
      w: 256,
      h: 78,
      rotate: 10,
      origin: '2% 45%',
      redPoly: '12,50 226,52 216,78 28,68',
      blackPoly: '0,34 48,10 254,4 234,68 42,66',
      badgeStyle: 'position:absolute; left:14px; top:19px;',
      labelStyle: 'position:absolute; left:58px; top:14px;',
      subStyle: 'position:absolute; left:68px; bottom:3px;',
      fontSize: '2.02rem',
      action: () => go('/gallery'),
    },
    // 6. GUARD position (bottom-right): chunky downward blade WITH crisp trailing red ribbon
    {
      id: 'card',
      label: 'CALLING',
      sub: 'Send Card',
      badgeType: 'cross',
      keyHint: '6',
      x: -2,
      y: 52,
      w: 258,
      h: 82,
      rotate: 26,
      origin: '4% 20%',
      // Matches PROJECTS & ARCHIVES — clear trailing ribbon out past bottom-right edge!
      redPoly: '40,46 256,42 240,84 56,64',
      blackPoly: '0,6 76,12 242,18 222,74 70,62',
      badgeStyle: 'position:absolute; left:36px; top:16px;',
      labelStyle: 'position:absolute; left:78px; top:16px;',
      subStyle: 'position:absolute; left:82px; bottom:7px;',
      fontSize: '2.02rem',
      action: () => go('/contact'),
    },
  ];
});

function shouldUseNativeMenu(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (
    target.closest(
      'input, textarea, select, [contenteditable="true"], a[href], img, video, canvas, svg.allow-native'
    )
  ) {
    return true;
  }
  const selection = window.getSelection()?.toString().trim() ?? '';
  return selection.length > 0;
}

function clampPosition(rawX: number, rawY: number) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  // Exact bounding box including rotated corners & red trailing needles
  const padLeft = 326;
  const padRight = 365;
  const padTop = 228;
  const padBottom = 258;

  return {
    x: Math.min(Math.max(rawX, padLeft), Math.max(padLeft, vw - padRight)),
    y: Math.min(Math.max(rawY, padTop), Math.max(padTop, vh - padBottom)),
  };
}

function handleContextMenu(e: MouseEvent) {
  if (e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return;
  if (shouldUseNativeMenu(e.target)) return;

  e.preventDefault();

  const { x, y } = clampPosition(e.clientX, e.clientY);
  menuX.value = x;
  menuY.value = y;
  activeId.value = null;
  isOpen.value = true;
}

function handleKeyDown(e: KeyboardEvent) {
  if (!isOpen.value) return;
  if (e.key === 'Escape') {
    closeMenu();
    return;
  }
  const index = Number(e.key) - 1;
  if (index >= 0 && index < commands.value.length) {
    const cmd = commands.value[index];
    if (cmd) {
      e.preventDefault();
      cmd.action();
    }
  }
}

watch(
  () => route.fullPath,
  () => {
    closeMenu();
  }
);

onMounted(() => {
  window.addEventListener('contextmenu', handleContextMenu);
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('scroll', closeMenu, { passive: true });
  window.addEventListener('resize', closeMenu, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener('contextmenu', handleContextMenu);
  window.removeEventListener('keydown', handleKeyDown);
  window.removeEventListener('scroll', closeMenu);
  window.removeEventListener('resize', closeMenu);
  if (toastTimer !== null) window.clearTimeout(toastTimer);
});
</script>

<template>
  <Teleport to="body">
    <Transition name="p5-ctx">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-[9990] select-none"
        role="menu"
        aria-label="Persona 5 Command Menu"
        @mousedown.self="closeMenu"
        @contextmenu.prevent="closeMenu"
      >
        <!-- Dark scrim so the iconic white/black/red silhouette pops sharply -->
        <div
          class="absolute inset-0 bg-black/50 backdrop-blur-[1.5px]"
          @mousedown="closeMenu"
        />

        <!-- Anchor centered on clamped click coordinates -->
        <div
          class="absolute pointer-events-none"
          :style="{ left: `${menuX}px`, top: `${menuY}px` }"
        >
          <!-- Radiating Persona 5 battle command blades -->
          <button
            v-for="(cmd, idx) in commands"
            :key="cmd.id"
            type="button"
            role="menuitem"
            :aria-label="`${cmd.label} - ${cmd.sub}`"
            class="p5-ctx-cmd pointer-events-auto absolute group focus:outline-none"
            :class="{ 'is-active': activeId === cmd.id }"
            :style="{
              left: `${cmd.x}px`,
              top: `${cmd.y}px`,
              width: `${cmd.w}px`,
              height: `${cmd.h}px`,
              '--cmd-rot': `${cmd.rotate}deg`,
              '--cmd-delay': `${idx * 22}ms`,
              transformOrigin: cmd.origin,
              zIndex: cmd.id === 'logs' ? 6 : 2,
            }"
            @mouseenter="activeId = cmd.id"
            @mouseleave="activeId = null"
            @focus="activeId = cmd.id"
            @click.stop="cmd.action"
          >
            <!-- Thick black blade + sleek trailing flare (turns crimson + white on hover!) -->
            <svg
              class="absolute inset-0 w-full h-full overflow-visible"
              :viewBox="`0 0 ${cmd.w} ${cmd.h}`"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <polygon v-if="cmd.extraRedPoly" :points="cmd.extraRedPoly" class="p5-ctx-red-poly" />
              <polygon :points="cmd.redPoly" class="p5-ctx-red-poly" />
              <polygon :points="cmd.blackPoly" class="p5-ctx-black-poly" />
            </svg>

            <!-- Crisp PS-style vector badge -->
            <span class="z-20 flex items-center justify-center leading-none" :style="cmd.badgeStyle">
              <!-- L2 white trapezoid pill tightly anchored on BACK -->
              <span
                v-if="cmd.badgeType === 'l2'"
                class="px-2 py-[4px] rounded-[5px] bg-white text-[#09090B] font-display text-[1.05rem] tracking-wider leading-none border-[3px] border-[#09090B] shadow-[0_0_0_2px_#FFFFFF]"
              >
                L2
              </span>

              <!-- Bold circular D-Pad -->
              <span
                v-else-if="cmd.badgeType === 'dpad'"
                class="w-10 h-10 rounded-full border-[3px] border-white bg-[#09090B] flex items-center justify-center shadow-[0_0_0_2px_#09090B]"
                aria-hidden="true"
              >
                <svg viewBox="0 0 24 24" class="w-7 h-7 fill-none stroke-white stroke-[2]">
                  <path d="M12 2.5l2.5 3.6v2.6h-5V6.1L12 2.5z" />
                  <path d="M12 21.5l-2.5-3.6v-2.6h5v2.6L12 21.5z" />
                  <path d="M2.5 12l3.6-2.5h2.6v5H6.1L2.5 12z" />
                  <path d="M21.5 12l-3.6 2.5h-2.6v-5h2.6l3.6 2.5z" />
                </svg>
              </span>

              <!-- PlayStation △ Triangle -->
              <span
                v-else-if="cmd.badgeType === 'triangle'"
                class="w-9 h-9 rounded-full border-[3px] border-white bg-[#09090B] flex items-center justify-center shadow-[0_0_0_2px_#09090B]"
                aria-hidden="true"
              >
                <svg viewBox="0 0 24 24" class="w-5 h-5 fill-none stroke-[#4FD1C5] stroke-[3]">
                  <polygon points="12,4 20.5,19 3.5,19" stroke-linejoin="round" />
                </svg>
              </span>

              <!-- PlayStation □ Square -->
              <span
                v-else-if="cmd.badgeType === 'square'"
                class="w-9 h-9 rounded-full border-[3px] border-white bg-[#09090B] flex items-center justify-center shadow-[0_0_0_2px_#09090B]"
                aria-hidden="true"
              >
                <svg viewBox="0 0 24 24" class="w-4 h-4 fill-none stroke-[#F472B6] stroke-[3.2]">
                  <rect x="4" y="4" width="16" height="16" rx="1" />
                </svg>
              </span>

              <!-- PlayStation ○ Circle -->
              <span
                v-else-if="cmd.badgeType === 'circle'"
                class="w-9 h-9 rounded-full border-[3px] border-white bg-[#09090B] flex items-center justify-center shadow-[0_0_0_2px_#09090B]"
                aria-hidden="true"
              >
                <svg viewBox="0 0 24 24" class="w-5 h-5 fill-none stroke-[#FF2A3C] stroke-[3]">
                  <circle cx="12" cy="12" r="7.5" />
                </svg>
              </span>

              <!-- PlayStation ✕ Cross -->
              <span
                v-else
                class="w-9 h-9 rounded-full border-[3px] border-white bg-[#09090B] flex items-center justify-center shadow-[0_0_0_2px_#09090B]"
                aria-hidden="true"
              >
                <svg viewBox="0 0 24 24" class="w-5 h-5 fill-none stroke-[#60A5FA] stroke-[3.2]" stroke-linecap="round">
                  <line x1="5.5" y1="5.5" x2="18.5" y2="18.5" />
                  <line x1="18.5" y1="5.5" x2="5.5" y2="18.5" />
                </svg>
              </span>
            </span>

            <!-- Big bold P5 label seated cleanly inside the black blade -->
            <span
              class="z-10 font-display uppercase leading-[0.88] tracking-[0.015em] text-white whitespace-nowrap p5-text-main"
              :style="[cmd.labelStyle, { fontSize: cmd.fontSize }]"
              aria-hidden="true"
            >
              <template v-for="(ch, ci) in cmd.label" :key="ci">
                <span
                  v-if="cmd.boxIdx === ci"
                  class="inline-block border-[2px] border-white bg-[#09090B] text-white px-[2.5px] mx-[1px] leading-[0.84] group-hover:bg-white group-hover:text-[#09090B]"
                  >{{ ch }}</span
                ><template v-else>{{ ch }}</template>
              </template>
            </span>

            <!-- Sticker-outlined subtitle hugging the bottom edge -->
            <span
              class="z-20 text-[11px] font-extrabold tracking-wide text-white whitespace-nowrap leading-none p5-sub-sticker"
              :style="cmd.subStyle"
              aria-hidden="true"
            >
              {{ cmd.sub }}
            </span>
          </button>
        </div>

        <!-- Bottom screen hint pill -->
        <div
          class="p5-ctx-hint fixed bottom-4 left-1/2 -translate-x-1/2 bg-[#09090B] text-white/95 border-2 border-white px-3.5 py-1 text-[10px] font-mono-code font-bold tracking-widest uppercase whitespace-nowrap -skew-x-12 shadow-[3px_3px_0_#FF1E1E] pointer-events-none"
        >
          1–6 SHORTCUT · ESC CLOSE · SHIFT+R-CLICK NATIVE
        </div>
      </div>
    </Transition>

    <!-- Copy confirmation toast -->
    <Transition name="p5-toast">
      <div
        v-if="toastText"
        class="fixed bottom-6 left-1/2 -translate-x-1/2 z-[9995] bg-[#09090B] text-[#FFD400] border-2 border-white px-5 py-2 font-display text-lg tracking-wider uppercase -skew-x-12 shadow-[5px_5px_0_#FF1E1E] pointer-events-none"
      >
        {{ toastText }}
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.p5-text-main {
  text-shadow:
    -1.5px -1.5px 0 #09090B,
    1.5px -1.5px 0 #09090B,
    -1.5px 1.5px 0 #09090B,
    1.5px 1.5px 0 #09090B;
}

.p5-sub-sticker {
  text-shadow:
    -2px -2px 0 #09090B,
    0 -2px 0 #09090B,
    2px -2px 0 #09090B,
    2px 0 0 #09090B,
    2px 2px 0 #09090B,
    0 2px 0 #09090B,
    -2px 2px 0 #09090B,
    -2px 0 0 #09090B;
}

.p5-ctx-red-poly {
  fill: #FF1E1E;
  transition: fill 120ms ease;
}

.p5-ctx-black-poly {
  fill: #09090B;
  transition: fill 120ms ease;
}

.p5-ctx-cmd {
  transform: rotate(var(--cmd-rot)) scale(1);
  animation: p5-cmd-snap 220ms cubic-bezier(0.175, 0.885, 0.32, 1.275) var(--cmd-delay) both;
  transition: transform 130ms cubic-bezier(0.23, 1, 0.32, 1);
}

.p5-ctx-cmd:hover,
.p5-ctx-cmd.is-active,
.p5-ctx-cmd:focus-visible {
  transform: rotate(calc(var(--cmd-rot) * 0.65)) scale(1.09);
  z-index: 20 !important;
}

.p5-ctx-cmd:hover .p5-ctx-black-poly,
.p5-ctx-cmd.is-active .p5-ctx-black-poly {
  fill: #FF1E1E;
}

.p5-ctx-cmd:hover .p5-ctx-red-poly,
.p5-ctx-cmd.is-active .p5-ctx-red-poly {
  fill: #FFFFFF;
}

.p5-ctx-hint {
  animation: p5-hint-in 200ms ease-out 120ms both;
}

@keyframes p5-cmd-snap {
  0% {
    opacity: 0;
    transform: rotate(calc(var(--cmd-rot) + 10deg)) scale(0.24);
  }
  100% {
    opacity: 1;
    transform: rotate(var(--cmd-rot)) scale(1);
  }
}

@keyframes p5-hint-in {
  0% {
    opacity: 0;
    transform: translate(-50%, 8px) skewX(-12deg);
  }
  100% {
    opacity: 1;
    transform: translate(-50%, 0) skewX(-12deg);
  }
}

.p5-ctx-enter-active,
.p5-ctx-leave-active {
  transition: opacity 130ms ease;
}
.p5-ctx-enter-from,
.p5-ctx-leave-to {
  opacity: 0;
}

.p5-toast-enter-active,
.p5-toast-leave-active {
  transition: transform 180ms cubic-bezier(0.175, 0.885, 0.32, 1.275), opacity 180ms ease;
}
.p5-toast-enter-from,
.p5-toast-leave-to {
  opacity: 0;
  transform: translate(-50%, 14px) skewX(-12deg) scale(0.92);
}

@media (prefers-reduced-motion: reduce) {
  .p5-ctx-cmd,
  .p5-ctx-hint {
    animation: none;
  }
}
</style>
