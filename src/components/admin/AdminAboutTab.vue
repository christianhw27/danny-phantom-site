<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { Save, Plus, Trash2, Loader2 } from 'lucide-vue-next';
import { fetchAboutProfile, upsertAboutProfile } from '@/services/api';
import ImageUploader from '@/components/ImageUploader.vue';
import type { Ability } from '@/types/models';

const emit = defineEmits<{
  (e: 'notify', msg: string, type?: 'success' | 'error'): void;
}>();

const loading = ref(true);
const saving = ref(false);

const form = ref({
  codename: '',
  real_name: '',
  arcana: '',
  level: '',
  location: '',
  hero_image: '',
  abilities: [] as Ability[],
  backstory: '',
});

const load = async () => {
  loading.value = true;
  try {
    const p = await fetchAboutProfile();
    form.value = {
      codename: p.codename,
      real_name: p.real_name,
      arcana: p.arcana,
      level: p.level,
      location: p.location,
      hero_image: p.hero_image,
      abilities: (p.abilities || []).map((a) => ({ ...a })),
      backstory: p.backstory,
    };
  } catch (err) {
    emit('notify', err instanceof Error ? err.message : 'Gagal memuat profil.', 'error');
  } finally {
    loading.value = false;
  }
};

const addAbility = () => {
  form.value.abilities.push({ name: 'New Stat', level: 3 });
};

const removeAbility = (index: number) => {
  form.value.abilities.splice(index, 1);
};

const handleSave = async () => {
  saving.value = true;
  try {
    await upsertAboutProfile({
      id: 1,
      codename: form.value.codename.trim(),
      real_name: form.value.real_name.trim(),
      arcana: form.value.arcana.trim(),
      level: form.value.level.trim(),
      location: form.value.location.trim(),
      hero_image: form.value.hero_image.trim() || 'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914655/goblog/image/self1.webp',
      abilities: form.value.abilities
        .filter((a) => a.name.trim())
        .map((a) => ({ name: a.name.trim(), level: Math.min(5, Math.max(1, Number(a.level) || 1)) })),
      backstory: form.value.backstory,
    });
    emit('notify', 'Profil Confidant berhasil diperbarui!');
  } catch (err) {
    emit('notify', err instanceof Error ? err.message : 'Gagal menyimpan profil.', 'error');
  } finally {
    saving.value = false;
  }
};

onMounted(load);
</script>

<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-2xl md:text-3xl font-black italic uppercase">
        CONFIDANT <span class="text-[#E60012]">PROFILE</span>
      </h2>
      <p class="font-sans text-xs text-gray-500">Edit data diri, stats abilities, dan cerita di halaman About.</p>
    </div>

    <div v-if="loading" class="text-center font-black italic py-10 animate-pulse">LOADING...</div>

    <div v-else class="bg-white border-4 border-black p-5 shadow-[6px_6px_0px_0px_#000] space-y-5 font-sans">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block font-optima font-black italic text-xs uppercase mb-1">Codename</label>
          <input v-model="form.codename" type="text" class="w-full bg-gray-100 border-2 border-black px-3 py-2 font-bold text-sm" />
        </div>
        <div>
          <label class="block font-optima font-black italic text-xs uppercase mb-1">Real Name</label>
          <input v-model="form.real_name" type="text" class="w-full bg-gray-100 border-2 border-black px-3 py-2 font-bold text-sm" />
        </div>
        <div>
          <label class="block font-optima font-black italic text-xs uppercase mb-1">Arcana</label>
          <input v-model="form.arcana" type="text" class="w-full bg-gray-100 border-2 border-black px-3 py-2 font-bold text-sm" />
        </div>
        <div>
          <label class="block font-optima font-black italic text-xs uppercase mb-1">Level</label>
          <input v-model="form.level" type="text" class="w-full bg-gray-100 border-2 border-black px-3 py-2 font-bold text-sm" />
        </div>
        <div class="md:col-span-2">
          <label class="block font-optima font-black italic text-xs uppercase mb-1">Location</label>
          <input v-model="form.location" type="text" class="w-full bg-gray-100 border-2 border-black px-3 py-2 font-bold text-sm" />
        </div>
      </div>

      <ImageUploader v-model="form.hero_image" folder="goblog/about" label="HERO PHOTO" />

      <div class="space-y-2">
        <div class="flex items-center justify-between">
          <label class="block font-optima font-black italic bg-black text-white px-2 py-0.5 transform -skew-x-12 text-xs">
            <span class="block transform skew-x-12">ABILITIES (1-5)</span>
          </label>
          <button
            type="button"
            class="inline-flex items-center gap-1 text-xs font-bold border-2 border-black px-2 py-1 hover:bg-black hover:text-white cursor-pointer"
            @click="addAbility"
          >
            <Plus class="w-3.5 h-3.5" />
            Tambah Stat
          </button>
        </div>

        <div class="space-y-2">
          <div v-for="(ab, idx) in form.abilities" :key="idx" class="flex items-center gap-2">
            <input v-model="ab.name" type="text" class="flex-1 bg-gray-100 border-2 border-black px-3 py-1.5 text-sm font-bold" />
            <input
              v-model.number="ab.level"
              type="number"
              min="1"
              max="5"
              class="w-20 bg-gray-100 border-2 border-black px-2 py-1.5 text-sm font-bold text-center"
            />
            <button
              type="button"
              class="p-2 border-2 border-black text-[#E60012] hover:bg-[#E60012] hover:text-white cursor-pointer"
              @click="removeAbility(idx)"
            >
              <Trash2 class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div>
        <label class="block font-optima font-black italic bg-black text-white px-2 py-0.5 w-fit mb-1 transform -skew-x-12 text-xs">
          <span class="block transform skew-x-12">BACKSTORY (MARKDOWN)</span>
        </label>
        <textarea
          v-model="form.backstory"
          rows="10"
          class="w-full bg-gray-100 border-2 border-black p-3 font-mono text-sm leading-relaxed outline-none focus:bg-white"
        ></textarea>
      </div>

      <div class="flex justify-end">
        <button
          type="button"
          :disabled="saving"
          class="inline-flex items-center gap-2 bg-[#E60012] text-white font-optima font-black italic px-6 py-2.5 border-2 border-black shadow-[4px_4px_0px_0px_#000] hover:bg-black transition cursor-pointer disabled:opacity-60"
          @click="handleSave"
        >
          <Loader2 v-if="saving" class="w-4 h-4 animate-spin" />
          <Save v-else class="w-4 h-4" />
          <span>{{ saving ? 'MENYIMPAN...' : 'SIMPAN PROFIL' }}</span>
        </button>
      </div>
    </div>
  </div>
</template>
