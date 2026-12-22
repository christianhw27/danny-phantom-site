<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { Plus, Trash2, Loader2 } from 'lucide-vue-next';
import { createMemory, deleteMemory, fetchMemories } from '@/services/api';
import ImageUploader from '@/components/ImageUploader.vue';
import type { MemoryItem } from '@/types/models';

const emit = defineEmits<{
  (e: 'notify', msg: string, type?: 'success' | 'error'): void;
}>();

const memories = ref<MemoryItem[]>([]);
const loading = ref(true);
const saving = ref(false);
const imageUrl = ref('');
const caption = ref('');

const load = async () => {
  loading.value = true;
  try {
    memories.value = await fetchMemories();
  } catch (err) {
    emit('notify', err instanceof Error ? err.message : 'Gagal memuat memories.', 'error');
  } finally {
    loading.value = false;
  }
};

const handleAdd = async () => {
  if (!imageUrl.value.trim()) {
    emit('notify', 'Upload atau isi URL foto terlebih dahulu.', 'error');
    return;
  }
  saving.value = true;
  try {
    await createMemory({
      image_url: imageUrl.value.trim(),
      caption: caption.value.trim(),
      sort_order: memories.value.length + 1,
    });
    imageUrl.value = '';
    caption.value = '';
    emit('notify', 'Foto ditambahkan ke slideshow Beranda!');
    await load();
  } catch (err) {
    emit('notify', err instanceof Error ? err.message : 'Gagal menambah foto.', 'error');
  } finally {
    saving.value = false;
  }
};

const handleDelete = async (m: MemoryItem) => {
  if (m.id.startsWith('fallback-')) {
    emit('notify', 'Ini data fallback lokal; tambahkan foto ke Supabase dulu.', 'error');
    return;
  }
  if (!window.confirm('Hapus foto ini dari slideshow beranda?')) return;
  try {
    await deleteMemory(m.id);
    emit('notify', 'Foto dihapus.');
    await load();
  } catch (err) {
    emit('notify', err instanceof Error ? err.message : 'Gagal menghapus foto.', 'error');
  }
};

onMounted(load);
</script>

<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-2xl md:text-3xl font-black italic uppercase">
        MEMORIES <span class="text-[#E60012]">SLIDESHOW</span>
      </h2>
      <p class="font-sans text-xs text-gray-500">Foto yang diputar acak di 3 bingkai "Confidants & Memories" halaman utama.</p>
    </div>

    <div class="bg-white border-4 border-black p-5 shadow-[6px_6px_0px_0px_#000] space-y-4 font-sans">
      <ImageUploader v-model="imageUrl" folder="goblog/memories" label="FOTO MEMORY" />
      <div class="flex flex-col sm:flex-row gap-3">
        <input
          v-model="caption"
          type="text"
          placeholder="Caption (opsional)"
          class="flex-1 bg-gray-100 border-2 border-black px-3 py-2 text-sm font-bold outline-none focus:bg-white"
        />
        <button
          type="button"
          :disabled="saving"
          class="inline-flex items-center justify-center gap-2 bg-[#E60012] text-white font-optima font-black italic px-5 py-2 border-2 border-black shadow-[3px_3px_0px_0px_#000] hover:bg-black transition cursor-pointer disabled:opacity-60"
          @click="handleAdd"
        >
          <Loader2 v-if="saving" class="w-4 h-4 animate-spin" />
          <Plus v-else class="w-4 h-4" />
          <span>TAMBAH</span>
        </button>
      </div>
    </div>

    <div v-if="loading" class="text-center font-black italic py-10 animate-pulse">LOADING...</div>

    <div v-else class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
      <div
        v-for="m in memories"
        :key="m.id"
        class="bg-white border-2 border-black p-2 shadow-[4px_4px_0px_0px_#000] flex flex-col"
      >
        <img :src="m.image_url" :alt="m.caption" class="w-full h-36 object-cover border border-black" />
        <p class="font-bold text-xs mt-2 truncate">{{ m.caption || 'Memory' }}</p>
        <button
          type="button"
          class="mt-2 inline-flex items-center justify-center gap-1 border-2 border-black py-1 text-xs font-bold text-[#E60012] hover:bg-[#E60012] hover:text-white transition cursor-pointer"
          @click="handleDelete(m)"
        >
          <Trash2 class="w-3.5 h-3.5" />
          <span>Hapus</span>
        </button>
      </div>
    </div>
  </div>
</template>
