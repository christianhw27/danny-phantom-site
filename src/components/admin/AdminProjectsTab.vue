<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { Pencil, Plus, Trash2, X, ExternalLink, Github } from 'lucide-vue-next';
import ImageUploader from '@/components/ImageUploader.vue';
import {
  createProject,
  deleteProject,
  fetchProjects,
  updateProject,
} from '@/services/api';
import { optimizeImageUrl } from '@/lib/cloudinary';
import type { Project, ProjectStatus } from '@/types/models';

const slugify = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const emit = defineEmits<{
  (e: 'notify', text: string, type?: 'success' | 'error'): void;
}>();

const projects = ref<Project[]>([]);
const loading = ref(true);
const saving = ref(false);
const showForm = ref(false);
const editingId = ref<string | null>(null);

const form = reactive({
  title: '',
  slug: '',
  summary: '',
  description: '',
  cover_image: '',
  tech_stack_text: '',
  repo_url: '',
  live_url: '',
  status: 'COMPLETED' as ProjectStatus,
  featured: false,
  sort_order: 1,
});

const loadProjects = async () => {
  loading.value = true;
  try {
    projects.value = await fetchProjects();
  } catch (err) {
    emit('notify', err instanceof Error ? err.message : 'Gagal memuat projects.', 'error');
  } finally {
    loading.value = false;
  }
};

const openCreate = () => {
  editingId.value = null;
  form.title = '';
  form.slug = '';
  form.summary = '';
  form.description = '';
  form.cover_image = '';
  form.tech_stack_text = '';
  form.repo_url = '';
  form.live_url = '';
  form.status = 'COMPLETED';
  form.featured = false;
  form.sort_order = projects.value.length + 1;
  showForm.value = true;
};

const openEdit = (p: Project) => {
  editingId.value = p.id;
  form.title = p.title;
  form.slug = p.slug;
  form.summary = p.summary;
  form.description = p.description;
  form.cover_image = p.cover_image;
  form.tech_stack_text = p.tech_stack.join(', ');
  form.repo_url = p.repo_url;
  form.live_url = p.live_url;
  form.status = p.status;
  form.featured = p.featured;
  form.sort_order = p.sort_order;
  showForm.value = true;
};

const autoSlug = () => {
  if (!editingId.value && form.title) {
    form.slug = slugify(form.title);
  }
};

const handleSubmit = async () => {
  if (!form.title.trim()) {
    emit('notify', 'Judul project wajib diisi.', 'error');
    return;
  }
  saving.value = true;
  try {
    const payload = {
      title: form.title.trim(),
      slug: (form.slug.trim() || slugify(form.title)).toLowerCase(),
      summary: form.summary.trim(),
      description: form.description.trim(),
      cover_image: form.cover_image.trim(),
      tech_stack: form.tech_stack_text
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      repo_url: form.repo_url.trim(),
      live_url: form.live_url.trim(),
      status: form.status,
      featured: form.featured,
      sort_order: Number(form.sort_order) || 0,
    };

    if (editingId.value) {
      await updateProject(editingId.value, payload);
      emit('notify', 'Project berhasil diperbarui!');
    } else {
      await createProject(payload);
      emit('notify', 'Project baru berhasil ditambahkan!');
    }
    showForm.value = false;
    await loadProjects();
  } catch (err) {
    emit('notify', err instanceof Error ? err.message : 'Gagal menyimpan project.', 'error');
  } finally {
    saving.value = false;
  }
};

const handleDelete = async (p: Project) => {
  if (!window.confirm(`Hapus project "${p.title}"?`)) return;
  try {
    await deleteProject(p.id);
    emit('notify', 'Project dihapus.');
    await loadProjects();
  } catch (err) {
    emit('notify', err instanceof Error ? err.message : 'Gagal menghapus project.', 'error');
  }
};

onMounted(loadProjects);
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="font-black italic text-2xl uppercase">PROJECTS / PORTFOLIO</h2>
        <p class="font-sans text-xs text-gray-600">Kelola project yang tampil di halaman /projects dan Home.</p>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-2 bg-[#E60012] text-white px-4 py-2 border-2 border-black font-black italic text-sm shadow-[4px_4px_0_#000] hover:bg-black transition cursor-pointer"
        @click="openCreate"
      >
        <Plus class="w-4 h-4" />
        <span>TAMBAH PROJECT</span>
      </button>
    </div>

    <!-- Form Modal / Panel -->
    <div
      v-if="showForm"
      class="bg-white border-4 border-black p-5 shadow-[6px_6px_0_#000] space-y-4"
    >
      <div class="flex items-center justify-between border-b-2 border-black pb-2">
        <h3 class="font-black italic text-lg uppercase">
          {{ editingId ? 'EDIT PROJECT' : 'PROJECT BARU' }}
        </h3>
        <button type="button" class="p-1 hover:text-[#E60012] cursor-pointer" @click="showForm = false">
          <X class="w-5 h-5" />
        </button>
      </div>

      <form class="space-y-4 font-sans text-sm" @submit.prevent="handleSubmit">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label class="block">
            <span class="font-bold text-xs uppercase">Judul Project *</span>
            <input
              v-model="form.title"
              type="text"
              required
              class="mt-1 w-full border-2 border-black px-3 py-2"
              placeholder="Contoh: Sistem Kasir Laravel"
              @blur="autoSlug"
            />
          </label>
          <label class="block">
            <span class="font-bold text-xs uppercase">Slug URL</span>
            <input
              v-model="form.slug"
              type="text"
              class="mt-1 w-full border-2 border-black px-3 py-2 font-mono text-xs"
              placeholder="sistem-kasir-laravel"
            />
          </label>
        </div>

        <label class="block">
          <span class="font-bold text-xs uppercase">Ringkasan Singkat (Card)</span>
          <input
            v-model="form.summary"
            type="text"
            class="mt-1 w-full border-2 border-black px-3 py-2"
            placeholder="1–2 kalimat yang tampil di kartu project"
          />
        </label>

        <label class="block">
          <span class="font-bold text-xs uppercase">Deskripsi Lengkap (Modal Detail)</span>
          <textarea
            v-model="form.description"
            rows="4"
            class="mt-1 w-full border-2 border-black px-3 py-2"
            placeholder="Ceritakan fitur utama, tantangan, atau peranmu di project ini..."
          ></textarea>
        </label>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label class="block">
            <span class="font-bold text-xs uppercase">Status</span>
            <select v-model="form.status" class="mt-1 w-full border-2 border-black px-3 py-2 bg-white">
              <option value="COMPLETED">COMPLETED</option>
              <option value="IN PROGRESS">IN PROGRESS</option>
              <option value="ARCHIVED">ARCHIVED</option>
            </select>
          </label>
          <label class="block">
            <span class="font-bold text-xs uppercase">Urutan Tampil</span>
            <input v-model.number="form.sort_order" type="number" class="mt-1 w-full border-2 border-black px-3 py-2" />
          </label>
          <label class="flex items-center gap-2 pt-5 cursor-pointer select-none">
            <input v-model="form.featured" type="checkbox" class="w-4 h-4 accent-[#E60012]" />
            <span class="font-bold text-xs uppercase">Featured di Home ★</span>
          </label>
        </div>

        <label class="block">
          <span class="font-bold text-xs uppercase">Tech Stack (pisahkan koma)</span>
          <input
            v-model="form.tech_stack_text"
            type="text"
            class="mt-1 w-full border-2 border-black px-3 py-2"
            placeholder="Vue 3, Tailwind, Supabase, Cloudinary"
          />
        </label>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label class="block">
            <span class="font-bold text-xs uppercase">Live Demo URL</span>
            <input
              v-model="form.live_url"
              type="text"
              class="mt-1 w-full border-2 border-black px-3 py-2"
              placeholder="https://... atau /"
            />
          </label>
          <label class="block">
            <span class="font-bold text-xs uppercase">GitHub / Repo URL</span>
            <input
              v-model="form.repo_url"
              type="text"
              class="mt-1 w-full border-2 border-black px-3 py-2"
              placeholder="https://github.com/..."
            />
          </label>
        </div>

        <div>
          <span class="font-bold text-xs uppercase block mb-1">Cover Screenshot (otomatis dikompres → Cloudinary)</span>
          <ImageUploader
            v-model="form.cover_image"
            folder="goblog/projects"
            label="Upload Screenshot Project"
          />
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <button
            type="button"
            class="px-4 py-2 border-2 border-black font-bold hover:bg-gray-100 cursor-pointer"
            @click="showForm = false"
          >
            BATAL
          </button>
          <button
            type="submit"
            :disabled="saving"
            class="px-5 py-2 bg-[#E60012] text-white border-2 border-black font-black italic shadow-[3px_3px_0_#000] hover:bg-black transition disabled:opacity-50 cursor-pointer"
          >
            {{ saving ? 'MENYIMPAN...' : 'SIMPAN PROJECT' }}
          </button>
        </div>
      </form>
    </div>

    <!-- List -->
    <div v-if="loading" class="bg-white border-2 border-black p-8 text-center font-sans text-sm text-gray-600">
      Memuat daftar project...
    </div>

    <div v-else-if="projects.length === 0" class="bg-white border-2 border-black p-8 text-center font-sans text-sm text-gray-600">
      Belum ada project. Klik <strong>TAMBAH PROJECT</strong> untuk membuat yang pertama!
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div
        v-for="p in projects"
        :key="p.id"
        class="bg-white border-2 border-black shadow-[4px_4px_0_#000] overflow-hidden flex flex-col"
      >
        <div class="relative aspect-[16/9] bg-[#0b1633]">
          <img
            :src="optimizeImageUrl(p.cover_image, 600) || 'https://placehold.co/960x600/0c1733/FFD400/png?text=PROJECT'"
            :alt="p.title"
            class="w-full h-full object-cover"
          />
          <span
            class="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-bold uppercase border border-black"
            :class="p.status === 'COMPLETED' ? 'bg-[#FFD400] text-black' : p.status === 'IN PROGRESS' ? 'bg-[#E60012] text-white' : 'bg-gray-200 text-black'"
          >
            {{ p.status }}
          </span>
          <span
            v-if="p.featured"
            class="absolute top-2 right-2 bg-black text-[#FFD400] px-2 py-0.5 text-[10px] font-bold uppercase"
          >
            ★ FEATURED
          </span>
        </div>

        <div class="p-4 flex-1 flex flex-col gap-2">
          <h3 class="font-black italic text-lg uppercase">{{ p.title }}</h3>
          <p class="font-sans text-xs text-gray-600 line-clamp-2">{{ p.summary }}</p>
          <div class="flex flex-wrap gap-1 mt-1">
            <span
              v-for="t in p.tech_stack"
              :key="t"
              class="bg-gray-100 border border-black/30 px-1.5 py-0.5 text-[10px] font-mono"
            >
              {{ t }}
            </span>
          </div>

          <div class="mt-auto pt-3 border-t border-gray-200 flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 text-xs font-sans">
              <a v-if="p.live_url" :href="p.live_url" target="_blank" class="inline-flex items-center gap-1 text-[#E60012] font-bold hover:underline">
                <ExternalLink class="w-3.5 h-3.5" /> Live
              </a>
              <a v-if="p.repo_url" :href="p.repo_url" target="_blank" class="inline-flex items-center gap-1 text-black font-bold hover:underline">
                <Github class="w-3.5 h-3.5" /> Code
              </a>
            </div>
            <div class="flex items-center gap-1.5">
              <button
                type="button"
                class="p-1.5 border border-black hover:bg-[#FFD400] transition cursor-pointer"
                title="Edit"
                @click="openEdit(p)"
              >
                <Pencil class="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                class="p-1.5 border border-black hover:bg-[#E60012] hover:text-white transition cursor-pointer"
                title="Hapus"
                @click="handleDelete(p)"
              >
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
