<script setup lang="ts">
import { computed, onUnmounted, provide, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import Navbar from '@/components/Navbar.vue';
import Footer from '@/components/Footer.vue';
import P5LoadingScreen from '@/components/P5LoadingScreen.vue';
import P5Cursor from '@/components/P5Cursor.vue';
import P5TransitionManager from '@/components/P5TransitionManager.vue';
import P5ContextMenu from '@/components/P5ContextMenu.vue';

const route = useRoute();
const router = useRouter();
const isAdminRoute = computed(() => route.path.startsWith('/admin'));
const loaderRef = ref<InstanceType<typeof P5LoadingScreen> | null>(null);
const transitionRef = ref<InstanceType<typeof P5TransitionManager> | null>(null);

provide('replayP5Intro', () => {
  loaderRef.value?.playIntro();
});

function getRouteSlashLabel(path: string): string {
  if (path === '/') return 'METAVERSE';
  if (path.startsWith('/about')) return 'CONFIDANT';
  if (path.startsWith('/blog/')) return 'LOG FILE';
  if (path.startsWith('/blog')) return 'MISSION LOGS';
  if (path.startsWith('/category')) return 'CATEGORY';
  if (path.startsWith('/gallery/')) return 'CASE FILE';
  if (path.startsWith('/gallery')) return 'EVIDENCE ROOM';
  if (path.startsWith('/projects')) return 'OPERATIONS';
  if (path.startsWith('/contact')) return 'CALLING CARD';
  if (path.startsWith('/admin')) return 'HIDEOUT';
  return "DANNY'S PALACE";
}

// 6-template random anti-repeat P5 transitions on every route change
let isFirstNavigation = true;
const removeBeforeEach = router.beforeEach((to, from, next) => {
  if (isFirstNavigation || to.fullPath === from.fullPath) {
    isFirstNavigation = false;
    next();
    return;
  }

  const mgr = transitionRef.value;
  if (!mgr) {
    next();
    return;
  }

  mgr.runTransition(getRouteSlashLabel(to.path), () => {
    next();
  });
});

onUnmounted(() => {
  removeBeforeEach();
});
</script>

<template>
  <div class="flex flex-col min-h-screen relative w-full max-w-[100vw] overflow-x-clip">
    <!-- Custom Persona 5 Diamond Cursor + Click Starburst Particles -->
    <P5Cursor v-if="!isAdminRoute" />

    <!-- Persona 5 "Take Your Time" Loading Splash Screen -->
    <P5LoadingScreen v-if="!isAdminRoute" ref="loaderRef" />

    <!-- 6-Template Random Anti-Repeat Persona 5 Route Transitions -->
    <P5TransitionManager ref="transitionRef" />

    <!-- Persona 5 Battle Command Right-Click Context Menu -->
    <P5ContextMenu v-if="!isAdminRoute" />

    <Navbar v-if="!isAdminRoute" />

    <main
      class="flex-grow w-full max-w-[100vw] overflow-x-clip relative"
      :class="isAdminRoute ? '' : 'pt-20'"
    >
      <router-view v-slot="{ Component, route: currentRoute }">
        <Transition name="p5-page" mode="out-in">
          <component :is="Component" :key="currentRoute.fullPath" />
        </Transition>
      </router-view>
    </main>

    <Footer v-if="!isAdminRoute" />
  </div>
</template>
