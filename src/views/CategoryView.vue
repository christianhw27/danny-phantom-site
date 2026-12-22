<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { fetchPosts } from '@/services/api';
import { optimizeImageUrl } from '@/lib/cloudinary';
import type { Post } from '@/types/models';

const route = useRoute();
const allPosts = ref<Post[]>([]);
const loading = ref(true);

const category = computed(() => decodeURIComponent(String(route.params.category ?? '')));
const filteredPosts = computed(() =>
  allPosts.value.filter(
    (p) => (p.category || '').toLowerCase() === category.value.toLowerCase(),
  ),
);

async function load() {
  loading.value = true;
  try {
    allPosts.value = await fetchPosts(false);
    document.title = `Kategori: ${category.value}`;
  } finally {
    loading.value = false;
  }
}

watch(() => route.params.category, load, { immediate: true });
</script>

<template>
  <section class="max-w-6xl mx-auto px-6 py-12 min-h-screen">
    <router-link to="/blog" class="inline-block mb-8 group">
      <div class="bg-black text-white px-5 py-2 font-black italic transform -skew-x-12 group-hover:bg-[#E60012] transition shadow-[4px_4px_0px_0px_#888]">
        <span class="block transform skew-x-12">❮ ALL LOGS</span>
      </div>
    </router-link>

    <div class="text-center mb-16">
      <p class="text-gray-500 italic mb-2">Menampilkan tulisan dalam kategori:</p>
      <h1 class="text-4xl md:text-5xl font-black italic text-[#E60012] uppercase tracking-widest border-b-4 border-black inline-block pb-2">
        {{ category }}
      </h1>
    </div>

    <div v-if="loading" class="text-center font-black italic text-xl animate-pulse py-16">
      LOADING...
    </div>

    <div v-else-if="filteredPosts.length === 0" class="text-center font-bold text-gray-600 py-16">
      Belum ada tulisan di kategori ini.
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-12">
      <article v-for="post in filteredPosts" :key="post.id" class="group flex flex-col text-center items-center">
        <router-link :to="`/blog/${post.slug}`" class="w-full overflow-hidden mb-4 border-4 border-black shadow-[6px_6px_0px_0px_#000] bg-white">
          <img
            :src="optimizeImageUrl(post.cover_image, 800) || 'https://placehold.co/600x400/000000/FFFFFF/png?text=MISSION+LOG'"
            :alt="post.title"
            class="w-full aspect-[4/3] object-cover transition duration-500 group-hover:scale-105 filter grayscale group-hover:grayscale-0"
          />
        </router-link>
        <router-link :to="`/blog/${post.slug}`" class="block">
          <h2 class="text-xl font-black italic text-gray-900 group-hover:text-[#E60012] transition uppercase">
            {{ post.title }}
          </h2>
        </router-link>
      </article>
    </div>
  </section>
</template>
