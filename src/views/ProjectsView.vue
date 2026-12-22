<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { ExternalLink, Github, Search, Sparkles, X } from 'lucide-vue-next';
import { fetchProjects } from '@/services/api';
import { optimizeImageUrl } from '@/lib/cloudinary';
import { useP5Sfx } from '@/composables/useP5Sfx';
import P5CutoutText from '@/components/P5CutoutText.vue';
import type { Project, ProjectStatus } from '@/types/models';

const { playSfx } = useP5Sfx();

const projects = ref<Project[]>([]);
const loading = ref(true);
const errorMsg = ref('');
const searchQuery = ref('');
const selectedStatus = ref<'ALL' | ProjectStatus>('ALL');
const selectedProject = ref<Project | null>(null);
const cardTilts = ref<Record<string, string>>({});

const statusTabs: { value: 'ALL' | ProjectStatus; label: string }[] = [
  { value: 'ALL', label: 'ALL' },
  { value: 'COMPLETED', label: 'COMPLETED' },
  { value: 'IN PROGRESS', label: 'IN PROGRESS' },
  { value: 'ARCHIVED', label: 'ARCHIVED' },
];

const filteredProjects = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return projects.value.filter((p) => {
    const statusOk = selectedStatus.value === 'ALL' || p.status === selectedStatus.value;
    if (!statusOk) return false;
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.summary.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.tech_stack.some((t) => t.toLowerCase().includes(q))
    );
  });
});

const statusBadgeClass = (status: ProjectStatus) => {
  if (status === 'COMPLETED') return 'bg-[#FFD400] text-[#09090B]';
  if (status === 'IN PROGRESS') return 'bg-[#E60012] text-white';
  return 'bg-white/20 text-white';
};

const isInternalUrl = (url: string) => url.startsWith('/');

const selectStatus = (val: 'ALL' | ProjectStatus) => {
  playSfx('confirm');
  selectedStatus.value = val;
};

const openDetails = (project: Project) => {
  playSfx('slash');
  selectedProject.value = project;
};

const closeDetails = () => {
  playSfx('cancel');
  selectedProject.value = null;
};

const handleTilt = (event: MouseEvent, id: string) => {
  const el = event.currentTarget as HTMLElement | null;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - 0.5;
  const y = (event.clientY - rect.top) / rect.height - 0.5;
  cardTilts.value[id] = `perspective(900px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg) translateY(-5px)`;
};

const resetTilt = (id: string) => {
  delete cardTilts.value[id];
};

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && selectedProject.value) closeDetails();
};

onMounted(async () => {
  document.title = "Projects - Danny's Palace";
  window.addEventListener('keydown', onKeydown);
  try {
    projects.value = await fetchProjects();
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Gagal memuat daftar project.';
  } finally {
    loading.value = false;
  }
});

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown);
});
</script>

<template>
  <div class="relative min-h-screen p5-bg-velvet text-[#F7F4EF] overflow-x-clip">
    <!-- Velvet Room Kinetic Background -->
    <div class="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      <div class="p5-velvet-stripes"></div>

      <!-- Subtle golden 5-point rotating wireframe stars -->
      <svg
        class="p5-velvet-star absolute top-20 right-[7%] w-28 h-28 md:w-44 md:h-44 text-[#FFD400]/18"
        viewBox="0 0 100 100"
        fill="none"
        stroke="currentColor"
        stroke-width="1.6"
      >
        <polygon points="50,2 62,36 98,36 69,58 80,93 50,72 20,93 31,58 2,36 38,36" />
      </svg>
      <svg
        class="p5-velvet-star-reverse absolute bottom-20 left-[5%] w-20 h-20 md:w-28 md:h-28 text-[#FFD400]/15"
        viewBox="0 0 100 100"
        fill="currentColor"
      >
        <polygon points="50,2 62,36 98,36 69,58 80,93 50,72 20,93 31,58 2,36 38,36" />
      </svg>

      <!-- Diagonal gold accent slash -->
      <div class="hidden lg:block absolute top-0 right-[18%] w-1 h-full bg-[#FFD400]/15 transform -skew-x-[14deg]"></div>
      <div class="hidden lg:block absolute top-0 right-[16.5%] w-px h-full bg-white/10 transform -skew-x-[14deg]"></div>

      <div class="p5-velvet-wm absolute top-14 -left-16 font-display text-[8rem] md:text-[17rem] leading-none text-white/[0.035] uppercase select-none whitespace-nowrap">
        PROJECTS
      </div>
    </div>

    <section class="relative z-10 max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-16">
      <!-- Header -->
      <div class="mb-10 border-b-4 border-[#FFD400] pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div class="space-y-2.5">
          <p class="p5-enter-copy font-mono-code text-xs uppercase tracking-[0.22em] text-[#FFD400] font-bold flex items-center gap-2">
            <Sparkles class="w-3.5 h-3.5" aria-hidden="true" />
            <span>VELVET ROOM // SELECTED WORKS</span>
          </p>

          <h1 class="p5-enter-left font-display text-4xl sm:text-5xl md:text-7xl uppercase tracking-tight leading-none flex flex-wrap items-center gap-3">
            <P5CutoutText text="PROJECTS" :palette="['yellow', 'black', 'white', 'red', 'yellow', 'black', 'white', 'yellow']" />
          </h1>

          <p class="font-sans text-sm sm:text-base text-[#D6DDF0] max-w-2xl">
            Kumpulan aplikasi, eksperimen web, dan karya teknis yang pernah maupun sedang kukembangkan.
          </p>
        </div>

        <!-- Counter HUD -->
        <div
          v-if="!loading && !errorMsg"
          class="p5-enter-up self-start lg:self-end bg-[#09090B] border-2 border-[#FFD400] px-4 py-2.5 shadow-[5px_5px_0_#E60012] -skew-x-10"
        >
          <div class="skew-x-10 flex items-baseline gap-2">
            <span class="font-mono-code text-[11px] uppercase tracking-widest text-[#B8C4E0]">OPERATIONS</span>
            <span class="font-display text-3xl leading-none text-[#FFD400]">
              {{ String(filteredProjects.length).padStart(2, '0') }}
            </span>
            <span class="font-mono-code text-xs text-white/60">
              / {{ String(projects.length).padStart(2, '0') }}
            </span>
          </div>
        </div>
      </div>

      <!-- Filter + Search Bar -->
      <div class="p5-enter-up flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10" style="animation-delay: 80ms">
        <div class="flex flex-wrap items-center gap-2">
          <button
            v-for="tab in statusTabs"
            :key="tab.value"
            type="button"
            class="p5-velvet-pill"
            :class="{ 'is-active': selectedStatus === tab.value }"
            @mouseenter="playSfx('hover')"
            @click="selectStatus(tab.value)"
          >
            <span>{{ tab.label }}</span>
          </button>
        </div>

        <label class="relative w-full md:w-72">
          <span class="sr-only">Cari project</span>
          <Search class="w-4 h-4 text-[#FFD400] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari judul atau tech stack..."
            class="w-full pl-9 pr-3 py-2 bg-[#09090B]/90 border-2 border-white/35 text-sm font-sans text-white placeholder:text-white/45 focus:outline-none focus:border-[#FFD400]"
          />
        </label>
      </div>

      <!-- Loading Skeleton -->
      <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        <div v-for="n in 3" :key="n" class="border-2 border-white/15 bg-white/5 p-4 animate-pulse">
          <div class="aspect-[16/10] bg-white/10"></div>
          <div class="h-6 bg-white/10 mt-4 w-2/3"></div>
          <div class="h-4 bg-white/10 mt-2 w-full"></div>
          <div class="h-4 bg-white/10 mt-1.5 w-3/4"></div>
        </div>
      </div>

      <div v-else-if="errorMsg" class="border-4 border-[#E60012] bg-[#09090B] p-8 max-w-lg mx-auto text-center shadow-[8px_8px_0_#E60012]">
        <p class="font-display text-2xl text-[#E60012] uppercase">Gagal Memuat Projects</p>
        <p class="font-sans text-sm text-[#B8B8C2] mt-2">{{ errorMsg }}</p>
      </div>

      <div v-else-if="filteredProjects.length === 0" class="border-2 border-[#FFD400]/40 bg-[#09090B]/70 p-10 max-w-lg mx-auto text-center">
        <p class="font-display text-2xl uppercase text-[#FFD400]">Belum Ada Project</p>
        <p class="font-sans text-sm text-[#D6DDF0] mt-2">
          {{ projects.length === 0 ? 'Tambahkan project pertamamu lewat Admin Hideout → Projects.' : 'Tidak ada project yang cocok dengan filter atau pencarian.' }}
        </p>
      </div>

      <!-- Projects Grid -->
      <Transition name="p5-tab" mode="out-in">
        <div
          v-if="!loading && !errorMsg && filteredProjects.length > 0"
          :key="`${selectedStatus}-${searchQuery}`"
          class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 md:gap-8"
        >
          <article
            v-for="(project, index) in filteredProjects"
            :key="project.id"
            class="p5-op-card group flex flex-col bg-[#09090B] border-2 border-white/80 shadow-[8px_8px_0_#FFD400] hover:shadow-[10px_10px_0_#E60012] hover:border-[#FFD400] transition-[border-color,box-shadow] duration-200 overflow-hidden"
            :style="{
              '--op-delay': `${index * 70}ms`,
              transform: cardTilts[project.id] || '',
            }"
            @mouseenter="playSfx('hover')"
            @mousemove="handleTilt($event, project.id)"
            @mouseleave="resetTilt(project.id)"
          >
            <!-- Cover Screenshot -->
            <button
              type="button"
              class="relative aspect-[16/10] w-full bg-[#101c3d] overflow-hidden border-b-2 border-white/20 text-left focus-visible:outline-none"
              :aria-label="`Lihat detail ${project.title}`"
              @click="openDetails(project)"
            >
              <img
                :src="optimizeImageUrl(project.cover_image, 800) || 'https://placehold.co/960x600/0c1733/FFD400/png?text=PROJECT'"
                :alt="project.title"
                width="800"
                height="500"
                loading="lazy"
                class="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-[#09090B]/70 via-transparent to-transparent"></div>

              <!-- Featured ribbon -->
              <span
                v-if="project.featured"
                class="absolute top-2.5 left-2.5 bg-[#FFD400] text-[#09090B] border-2 border-[#09090B] px-2 py-0.5 font-mono-code text-[10px] font-bold uppercase shadow-[2px_2px_0_#09090B]"
              >
                ★ FEATURED
              </span>

              <!-- Status Stamp -->
              <span
                class="absolute bottom-2.5 right-2.5 border-2 border-[#09090B] px-2 py-0.5 font-mono-code text-[10px] font-bold uppercase transform -skew-x-6 shadow-[2px_2px_0_#09090B]"
                :class="statusBadgeClass(project.status)"
              >
                <span class="block skew-x-6">{{ project.status }}</span>
              </span>
            </button>

            <!-- Content -->
            <div class="flex-1 flex flex-col p-5 gap-4">
              <div class="space-y-1.5">
                <h2 class="font-display text-2xl uppercase tracking-tight text-white group-hover:text-[#FFD400] transition-colors leading-tight">
                  {{ project.title }}
                </h2>
                <p class="font-sans text-sm text-[#C7D0E8] line-clamp-3 leading-relaxed">
                  {{ project.summary }}
                </p>
              </div>

              <!-- Tech Stack -->
              <div v-if="project.tech_stack.length > 0" class="flex flex-wrap gap-1.5 mt-auto">
                <span
                  v-for="tech in project.tech_stack"
                  :key="tech"
                  class="bg-[#12224d] text-[#FFD400] border border-[#FFD400]/45 px-2 py-0.5 font-mono-code text-[10px] font-bold uppercase"
                >
                  {{ tech }}
                </span>
              </div>

              <!-- Actions -->
              <div class="pt-3 border-t border-white/15 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  class="px-3 py-1.5 bg-white text-[#09090B] border-2 border-white font-display text-xs uppercase tracking-wider hover:bg-[#FFD400] hover:border-[#FFD400] transition-colors"
                  @click="openDetails(project)"
                >
                  DETAILS
                </button>

                <template v-if="project.live_url">
                  <router-link
                    v-if="isInternalUrl(project.live_url)"
                    :to="project.live_url"
                    class="inline-flex items-center gap-1 px-3 py-1.5 bg-[#E60012] text-white border-2 border-[#E60012] font-display text-xs uppercase tracking-wider hover:bg-[#FFD400] hover:text-[#09090B] hover:border-[#FFD400] transition-colors"
                    @click="playSfx('confirm')"
                  >
                    <span>DEMO</span>
                    <ExternalLink class="w-3.5 h-3.5" aria-hidden="true" />
                  </router-link>
                  <a
                    v-else
                    :href="project.live_url"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-1 px-3 py-1.5 bg-[#E60012] text-white border-2 border-[#E60012] font-display text-xs uppercase tracking-wider hover:bg-[#FFD400] hover:text-[#09090B] hover:border-[#FFD400] transition-colors"
                  >
                    <span>LIVE</span>
                    <ExternalLink class="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </template>

                <a
                  v-if="project.repo_url"
                  :href="project.repo_url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-1 ml-auto px-2.5 py-1.5 bg-transparent text-white/85 border border-white/35 font-mono-code text-[11px] font-bold hover:border-[#FFD400] hover:text-[#FFD400] transition-colors"
                >
                  <Github class="w-3.5 h-3.5" aria-hidden="true" />
                  <span>CODE</span>
                </a>
              </div>
            </div>
          </article>
        </div>
      </Transition>
    </section>

    <!-- Project Detail Modal -->
    <Transition name="p5-tab">
      <div
        v-if="selectedProject"
        role="dialog"
        aria-modal="true"
        :aria-label="`Detail ${selectedProject.title}`"
        class="fixed inset-0 z-[900] bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
        @click.self="closeDetails"
      >
        <div class="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#09090B] border-4 border-[#FFD400] shadow-[10px_10px_0_#E60012] text-white">
          <button
            type="button"
            aria-label="Tutup detail project"
            class="absolute top-3 right-3 z-20 w-9 h-9 bg-[#E60012] text-white border-2 border-white flex items-center justify-center hover:bg-[#FFD400] hover:text-[#09090B] transition-colors"
            @click="closeDetails"
          >
            <X class="w-5 h-5" />
          </button>

          <div class="aspect-[16/9] w-full bg-[#101c3d] border-b-4 border-[#FFD400] overflow-hidden">
            <img
              :src="optimizeImageUrl(selectedProject.cover_image, 1200) || 'https://placehold.co/960x600/0c1733/FFD400/png?text=PROJECT'"
              :alt="selectedProject.title"
              class="w-full h-full object-cover"
            />
          </div>

          <div class="p-6 space-y-4">
            <div class="flex flex-wrap items-center gap-2">
              <span
                class="px-2.5 py-0.5 border border-[#09090B] font-mono-code text-[11px] font-bold uppercase"
                :class="statusBadgeClass(selectedProject.status)"
              >
                {{ selectedProject.status }}
              </span>
              <span
                v-if="selectedProject.featured"
                class="px-2.5 py-0.5 bg-[#FFD400] text-[#09090B] font-mono-code text-[11px] font-bold uppercase"
              >
                ★ FEATURED
              </span>
            </div>

            <h2 class="font-display text-3xl sm:text-4xl uppercase text-white leading-tight">
              {{ selectedProject.title }}
            </h2>

            <p class="font-sans text-sm sm:text-base text-[#D6DDF0] leading-relaxed whitespace-pre-line">
              {{ selectedProject.description || selectedProject.summary }}
            </p>

            <div v-if="selectedProject.tech_stack.length > 0" class="flex flex-wrap gap-2 pt-1">
              <span
                v-for="tech in selectedProject.tech_stack"
                :key="tech"
                class="bg-[#12224d] text-[#FFD400] border border-[#FFD400]/50 px-2.5 py-1 font-mono-code text-xs font-bold uppercase"
              >
                {{ tech }}
              </span>
            </div>

            <div class="pt-4 border-t border-white/15 flex flex-wrap gap-3">
              <template v-if="selectedProject.live_url">
                <router-link
                  v-if="isInternalUrl(selectedProject.live_url)"
                  :to="selectedProject.live_url"
                  class="inline-flex items-center gap-2 px-4 py-2 bg-[#E60012] text-white border-2 border-white font-display text-sm uppercase tracking-wider hover:bg-[#FFD400] hover:text-[#09090B] transition-colors"
                  @click="closeDetails"
                >
                  <span>BUKA LIVE</span>
                  <ExternalLink class="w-4 h-4" />
                </router-link>
                <a
                  v-else
                  :href="selectedProject.live_url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-2 px-4 py-2 bg-[#E60012] text-white border-2 border-white font-display text-sm uppercase tracking-wider hover:bg-[#FFD400] hover:text-[#09090B] transition-colors"
                >
                  <span>BUKA LIVE DEMO</span>
                  <ExternalLink class="w-4 h-4" />
                </a>
              </template>

              <a
                v-if="selectedProject.repo_url"
                :href="selectedProject.repo_url"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-2 px-4 py-2 bg-white text-[#09090B] border-2 border-white font-display text-sm uppercase tracking-wider hover:bg-[#FFD400] transition-colors"
              >
                <Github class="w-4 h-4" />
                <span>SOURCE CODE</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.p5-velvet-stripes {
  position: absolute;
  inset: -40%;
  width: 180%;
  height: 180%;
  background-image: repeating-linear-gradient(
    -45deg,
    transparent,
    transparent 52px,
    rgba(255, 212, 0, 0.045) 52px,
    rgba(255, 212, 0, 0.045) 98px
  );
  animation: p5-move-stripes 16s linear infinite;
  will-change: transform;
}

@keyframes p5-velvet-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.p5-velvet-star {
  animation: p5-velvet-spin 36s linear infinite;
}

.p5-velvet-star-reverse {
  animation: p5-velvet-spin 28s linear infinite reverse;
}

@keyframes p5-velvet-drift {
  0%, 100% { transform: rotate(-6deg) translate3d(0, 0, 0); }
  50% { transform: rotate(-6deg) translate3d(20px, 8px, 0); }
}

.p5-velvet-wm {
  animation: p5-velvet-drift 15s ease-in-out infinite;
}

.p5-velvet-pill {
  padding: 0.4rem 0.95rem;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #f7f4ef;
  background: #09090b;
  border: 2px solid rgba(255, 255, 255, 0.35);
  transform: skewX(-12deg);
  transition: transform 150ms var(--ease-p5-pop), background-color 150ms ease, color 150ms ease, border-color 150ms ease, box-shadow 150ms ease;
}

.p5-velvet-pill > span {
  display: block;
  transform: skewX(12deg);
}

.p5-velvet-pill:hover {
  border-color: #ffd400;
  color: #ffd400;
  transform: skewX(-12deg) translateY(-2px);
}

.p5-velvet-pill.is-active {
  background: #ffd400;
  color: #09090b;
  border-color: #09090b;
  box-shadow: 4px 4px 0 #e60012;
  transform: skewX(-12deg) translateY(-2px);
}

@keyframes p5-op-slam {
  0% {
    opacity: 0;
    transform: translate3d(0, 32px, 0) scale(0.95);
  }
  70% {
    opacity: 1;
    transform: translate3d(0, -4px, 0) scale(1.01);
  }
  100% {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
  }
}

.p5-op-card {
  animation: p5-op-slam 0.48s var(--ease-p5-pop) var(--op-delay, 0ms) both;
  transition: transform 160ms var(--ease-out), border-color 200ms ease, box-shadow 200ms ease;
  will-change: transform, opacity;
}

@media (prefers-reduced-motion: reduce) {
  .p5-velvet-stripes,
  .p5-velvet-star,
  .p5-velvet-star-reverse,
  .p5-velvet-wm,
  .p5-op-card {
    animation: none !important;
    opacity: 1 !important;
    transform: none !important;
  }
}
</style>
