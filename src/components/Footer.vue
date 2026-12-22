<script setup lang="ts">
import { inject } from 'vue';

const replayP5Intro = inject<() => void>('replayP5Intro');
</script>

<template>
  <footer class="bg-[#09090B] text-[#F7F4EF] relative border-t-4 border-[#E60012] overflow-hidden">
    <div class="absolute inset-0 p5-diagonal-stripes pointer-events-none" aria-hidden="true"></div>

    <div class="relative z-10 max-w-7xl mx-auto px-4 md:px-8 py-12 flex flex-col md:flex-row items-center justify-between gap-8">
      <div class="flex items-center gap-4">
        <router-link
          to="/admin"
          title="Hideout (Admin)"
          aria-label="Buka Admin Hideout"
          class="min-w-[44px] min-h-[44px] flex items-center justify-center bg-[#E60012] border-2 border-white transform -skew-x-12 p-2 hover:bg-white transition-colors"
        >
          <img
            src="https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914650/goblog/image/p5-logo-small.webp"
            width="32"
            height="32"
            class="w-7 h-7 object-contain transform skew-x-12"
            alt=""
            aria-hidden="true"
          />
        </router-link>

        <div>
          <p class="font-display text-xl tracking-wider text-white">DANNY'S PALACE</p>
          <p class="font-mono-code text-xs text-[#B8B8C2]">
            Ngawi, Indonesia. Take Your Time.
          </p>
        </div>
      </div>

      <nav aria-label="Tautan footer" class="flex flex-wrap justify-center items-center gap-5 font-display tracking-wider text-sm">
        <router-link to="/about" class="text-[#F7F4EF] hover:text-[#FFD400] transition-colors py-1">ABOUT</router-link>
        <router-link to="/projects" class="text-[#F7F4EF] hover:text-[#FFD400] transition-colors py-1">PROJECTS</router-link>
        <router-link to="/blog" class="text-[#F7F4EF] hover:text-[#FFD400] transition-colors py-1">LOGS</router-link>
        <router-link to="/gallery" class="text-[#F7F4EF] hover:text-[#FFD400] transition-colors py-1">ARCHIVES</router-link>
        <router-link to="/contact" class="text-[#E60012] hover:text-[#FFD400] transition-colors py-1">CALLING CARD</router-link>
        <button
          v-if="replayP5Intro"
          type="button"
          class="min-h-[36px] px-3 py-1 bg-[#E60012] text-white border-2 border-white transform -skew-x-12 text-xs hover:bg-[#FFD400] hover:text-[#09090B] hover:border-[#09090B] transition-colors"
          @click="replayP5Intro()"
        >
          <span class="block transform skew-x-12">REPLAY INTRO</span>
        </button>
      </nav>

      <p class="font-mono-code text-xs text-[#B8B8C2] text-center md:text-right">
        &copy; {{ new Date().getFullYear() }} Danny Christian
      </p>
    </div>
  </footer>
</template>
