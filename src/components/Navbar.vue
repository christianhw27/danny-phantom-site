<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

const isOpen = ref(false);
const route = useRoute();

const navLinks = [
  { to: '/', label: 'HOME' },
  { to: '/about', label: 'ABOUT' },
  { to: '/projects', label: 'PROJECTS' },
  { to: '/blog', label: 'LOGS' },
  { to: '/gallery', label: 'ARCHIVES' },
];

const isActive = (path: string) => {
  if (path === '/') return route.path === '/';
  return route.path === path || route.path.startsWith(`${path}/`);
};

const toggleMenu = () => {
  isOpen.value = !isOpen.value;
};

const closeMenu = () => {
  isOpen.value = false;
};

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && isOpen.value) {
    closeMenu();
  }
};

onMounted(() => {
  window.addEventListener('keydown', onKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown);
  document.body.classList.remove('overflow-hidden');
});

watch(isOpen, (open) => {
  document.body.classList.toggle('overflow-hidden', open);
});

watch(
  () => route.fullPath,
  () => {
    isOpen.value = false;
  },
);
</script>

<template>
  <header class="fixed w-full top-0 z-50 h-20 bg-[#09090B] border-b-4 border-[#E60012] flex items-center">
    <nav
      aria-label="Navigasi utama"
      class="flex justify-between items-center w-full max-w-7xl mx-auto px-4 md:px-8"
    >
      <router-link
        to="/"
        class="flex items-center gap-2 md:gap-3 group select-none shrink-0 min-h-[44px]"
        aria-label="Danny Christian Home"
      >
        <span
          class="bg-[#E60012] px-2.5 md:px-3.5 py-1 transform -skew-x-12 border-2 border-white shadow-[3px_3px_0px_0px_#fff] group-hover:bg-white group-hover:shadow-[3px_3px_0px_0px_#E60012] transition-colors"
        >
          <span class="block font-display text-lg md:text-2xl leading-none tracking-wide text-white group-hover:text-[#09090B] transform skew-x-12">
            DANNY
          </span>
        </span>
        <span class="text-white font-display text-lg md:text-2xl leading-none tracking-widest group-hover:text-[#E60012] transition-colors">
          CHRISTIAN
        </span>
      </router-link>

      <ul class="hidden md:flex items-center gap-3 lg:gap-5 font-display text-lg tracking-wider">
        <li v-for="link in navLinks" :key="link.to">
          <router-link
            :to="link.to"
            class="p5-nav-link"
            :class="{ 'is-active': isActive(link.to) }"
          >
            {{ link.label }}
          </router-link>
        </li>

        <li class="ml-2">
          <router-link
            to="/contact"
            class="inline-flex items-center px-5 py-2 min-h-[44px] bg-[#FFD400] text-[#09090B] border-2 border-[#09090B] transform -skew-x-12 shadow-[4px_4px_0px_0px_#E60012] hover:bg-[#E60012] hover:text-white hover:border-white hover:shadow-[4px_4px_0px_0px_#FFD400] transition-[transform,background-color,color,border-color,box-shadow] duration-200 active:scale-95"
          >
            <span class="block transform skew-x-12 tracking-wider">CALLING CARD</span>
          </router-link>
        </li>
      </ul>

      <button
        type="button"
        :aria-expanded="isOpen"
        aria-controls="mobile-p5-drawer"
        :aria-label="isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'"
        class="md:hidden z-50 min-w-[44px] min-h-[44px] flex items-center justify-center bg-[#E60012] text-white border-2 border-white transform -skew-x-12 px-3 active:scale-95 transition"
        @click="toggleMenu"
      >
        <span class="block transform skew-x-12 font-display text-base tracking-wider">
          {{ isOpen ? 'CLOSE' : 'MENU' }}
        </span>
      </button>
    </nav>
  </header>

  <div
    id="mobile-p5-drawer"
    class="fixed inset-0 top-20 bg-[#E60012] z-40 flex flex-col justify-center items-center transform transition-transform duration-300 md:hidden border-t-4 border-[#09090B] overflow-hidden"
    style="transition-timing-function: var(--ease-drawer);"
    :class="isOpen ? 'translate-x-0 pointer-events-auto' : 'translate-x-full pointer-events-none'"
    :aria-hidden="!isOpen"
  >
    <div class="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
      <div class="absolute -top-10 right-[-15%] w-[55%] h-[130%] bg-[#09090B] transform -skew-x-12"></div>
      <div class="absolute inset-0 p5-halftone-dark opacity-40"></div>
    </div>

    <ul class="relative z-10 w-full max-w-xs px-6 space-y-4 font-display text-3xl tracking-wider">
      <li v-for="link in navLinks" :key="link.to">
        <router-link
          :to="link.to"
          class="flex items-center justify-between w-full min-h-[52px] px-5 py-3 transform -skew-x-12 border-2 border-[#09090B] transition-colors"
          :class="
            isActive(link.to)
              ? 'bg-[#09090B] text-[#F7F4EF] shadow-[6px_6px_0px_0px_#F7F4EF]'
              : 'bg-[#F7F4EF] text-[#09090B] hover:bg-[#09090B] hover:text-white'
          "
          @click="closeMenu"
        >
          <span class="block transform skew-x-12">{{ link.label }}</span>
          <span class="block transform skew-x-12 text-lg" aria-hidden="true">▶</span>
        </router-link>
      </li>
      <li class="pt-4">
        <router-link
          to="/contact"
          class="flex items-center justify-center w-full min-h-[56px] bg-[#09090B] text-white border-4 border-white px-6 py-3 transform -skew-x-12 shadow-[6px_6px_0px_0px_#09090B] hover:bg-white hover:text-[#E60012] transition-colors"
          @click="closeMenu"
        >
          <span class="block transform skew-x-12 text-2xl">SEND CALLING CARD</span>
        </router-link>
      </li>
    </ul>

    <img
      src="https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914653/goblog/image/p5-take-your-time.webp"
      width="112"
      height="112"
      class="absolute bottom-5 right-5 w-24 h-auto pointer-events-none z-10"
      alt=""
      aria-hidden="true"
    />
  </div>
</template>
