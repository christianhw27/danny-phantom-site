<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { Plus, Trash2, Edit3, Eye, EyeOff, ImagePlus, Images, Save, X, Loader2 } from 'lucide-vue-next';
import { createPost, deletePost, fetchPosts, updatePost } from '@/services/api';
import { isCloudinaryConfigured, uploadToCloudinary } from '@/lib/cloudinary';
import { formatDateId, parsePostContent } from '@/lib/markdown';
import { slugify } from '@/lib/slugify';
import ImageUploader from '@/components/ImageUploader.vue';
import PhotoScroller from '@/components/PhotoScroller.vue';
import type { Post } from '@/types/models';

const emit = defineEmits<{
  (e: 'notify', msg: string, type?: 'success' | 'error'): void;
}>();

const posts = ref<Post[]>([]);
const loading = ref(true);
const saving = ref(false);
const editingId = ref<string | null>(null);
const showForm = ref(false);
const previewMode = ref(false);
const inlineUploading = ref(false);
const inlineFileRef = ref<HTMLInputElement | null>(null);
const scrollerFileRef = ref<HTMLInputElement | null>(null);

const today = () => new Date().toISOString().slice(0, 10);

const form = ref({
  title: '',
  slug: '',
  author: 'Danny Christian',
  category: 'Random Talks',
  tagsInput: '',
  pub_date: today(),
  description: '',
  cover_image: '',
  content: '',
  is_published: true,
});

const previewBlocks = computed(() => parsePostContent(form.value.content));

const loadPosts = async () => {
  loading.value = true;
  try {
    posts.value = await fetchPosts(true);
  } catch (err) {
    emit('notify', err instanceof Error ? err.message : 'Gagal memuat tulisan.', 'error');
  } finally {
    loading.value = false;
  }
};

const openCreate = () => {
  editingId.value = null;
  form.value = {
    title: '',
    slug: '',
    author: 'Danny Christian',
    category: 'Random Talks',
    tagsInput: '',
    pub_date: today(),
    description: '',
    cover_image: '',
    content: '',
    is_published: true,
  };
  previewMode.value = false;
  showForm.value = true;
};

const openEdit = (post: Post) => {
  editingId.value = post.id;
  form.value = {
    title: post.title,
    slug: post.slug,
    author: post.author || 'Danny Christian',
    category: post.category || 'Random Talks',
    tagsInput: (post.tags || []).join(', '),
    pub_date: post.pub_date || today(),
    description: post.description || '',
    cover_image: post.cover_image || '',
    content: post.content || '',
    is_published: post.is_published,
  };
  previewMode.value = false;
  showForm.value = true;
};

const autoSlug = () => {
  if (!editingId.value && form.value.title) {
    form.value.slug = slugify(form.value.title);
  }
};

const handleSave = async () => {
  if (!form.value.title.trim()) {
    emit('notify', 'Judul tulisan wajib diisi.', 'error');
    return;
  }

  const finalSlug = slugify(form.value.slug || form.value.title);
  if (!finalSlug) {
    emit('notify', 'Slug tidak valid.', 'error');
    return;
  }

  const payload = {
    title: form.value.title.trim(),
    slug: finalSlug,
    author: form.value.author.trim() || 'Danny Christian',
    category: form.value.category.trim() || 'Random Talks',
    tags: form.value.tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean),
    pub_date: form.value.pub_date || today(),
    description: form.value.description.trim(),
    cover_image: form.value.cover_image.trim() || null,
    content: form.value.content,
    is_published: form.value.is_published,
  };

  saving.value = true;
  try {
    if (editingId.value) {
      await updatePost(editingId.value, payload);
      emit('notify', 'Mission Log berhasil diperbarui!');
    } else {
      await createPost(payload);
      emit('notify', 'Mission Log baru berhasil dibuat!');
    }
    showForm.value = false;
    await loadPosts();
  } catch (err) {
    emit('notify', err instanceof Error ? err.message : 'Gagal menyimpan tulisan.', 'error');
  } finally {
    saving.value = false;
  }
};

const handleDelete = async (post: Post) => {
  if (!window.confirm(`Hapus tulisan "${post.title}"?`)) return;
  try {
    await deletePost(post.id);
    emit('notify', 'Tulisan dihapus.');
    await loadPosts();
  } catch (err) {
    emit('notify', err instanceof Error ? err.message : 'Gagal menghapus tulisan.', 'error');
  }
};

const togglePublish = async (post: Post) => {
  try {
    await updatePost(post.id, { is_published: !post.is_published });
    emit('notify', post.is_published ? 'Diubah ke Draft.' : 'Tulisan dipublikasikan!');
    await loadPosts();
  } catch (err) {
    emit('notify', err instanceof Error ? err.message : 'Gagal mengubah status.', 'error');
  }
};

const insertInlineImage = async (event: Event) => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  if (!isCloudinaryConfigured) {
    emit('notify', 'Cloudinary belum dikonfigurasi di .env.', 'error');
    input.value = '';
    return;
  }

  inlineUploading.value = true;
  try {
    const res = await uploadToCloudinary(file, 'goblog/posts');
    const snippet = `\n![deskripsi gambar](${res.secureUrl})\n`;
    form.value.content += snippet;
    emit('notify', 'Gambar berhasil diupload & disisipkan ke Markdown!');
  } catch (err) {
    emit('notify', err instanceof Error ? err.message : 'Gagal upload gambar.', 'error');
  } finally {
    inlineUploading.value = false;
    input.value = '';
  }
};

const insertScrollerTemplate = async (event: Event) => {
  const input = event.target as HTMLInputElement;
  const files = Array.from(input.files ?? []);
  if (files.length === 0) {
    const template = `\n\`\`\`scroller\n[\n  { "src": "https://res.cloudinary.com/...", "alt": "foto", "caption": "Tulis caption di sini" }\n]\n\`\`\`\n`;
    form.value.content += template;
    return;
  }

  if (!isCloudinaryConfigured) {
    emit('notify', 'Cloudinary belum dikonfigurasi di .env.', 'error');
    input.value = '';
    return;
  }

  inlineUploading.value = true;
  try {
    const uploaded: { src: string; alt: string; caption: string }[] = [];
    for (const file of files) {
      const res = await uploadToCloudinary(file, 'goblog/posts');
      uploaded.push({ src: res.secureUrl, alt: file.name, caption: '' });
    }
    const block = `\n\`\`\`scroller\n${JSON.stringify(uploaded, null, 2)}\n\`\`\`\n`;
    form.value.content += block;
    emit('notify', `${uploaded.length} foto diupload ke PhotoScroller!`);
  } catch (err) {
    emit('notify', err instanceof Error ? err.message : 'Gagal upload foto scroller.', 'error');
  } finally {
    inlineUploading.value = false;
    input.value = '';
  }
};

onMounted(loadPosts);
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 class="text-2xl md:text-3xl font-black italic uppercase">
          MISSION <span class="text-[#E60012]">LOGS</span>
        </h2>
        <p class="font-sans text-xs text-gray-500">Tambah, edit, publikasikan, atau hapus artikel blog.</p>
      </div>

      <button
        v-if="!showForm"
        type="button"
        class="inline-flex items-center gap-2 bg-[#E60012] text-white font-black italic px-5 py-2.5 border-2 border-black shadow-[4px_4px_0px_0px_#000] hover:bg-black transition cursor-pointer"
        @click="openCreate"
      >
        <Plus class="w-4 h-4" />
        <span>TULIS BARU</span>
      </button>
    </div>

    <!-- EDITOR FORM -->
    <div v-if="showForm" class="bg-white border-4 border-black p-4 md:p-6 shadow-[8px_8px_0px_0px_#000] space-y-5 font-sans">
      <div class="flex items-center justify-between border-b-2 border-black pb-3">
        <h3 class="font-optima text-xl font-black italic uppercase">
          {{ editingId ? 'EDIT MISSION LOG' : 'MISSION LOG BARU' }}
        </h3>
        <button
          type="button"
          class="p-1.5 border-2 border-black hover:bg-[#E60012] hover:text-white transition cursor-pointer"
          @click="showForm = false"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block font-optima font-black italic bg-black text-white px-2 py-0.5 w-fit mb-1 transform -skew-x-12 text-xs">
            <span class="block transform skew-x-12">JUDUL</span>
          </label>
          <input
            v-model="form.title"
            type="text"
            placeholder="Judul tulisan..."
            class="w-full bg-gray-100 border-2 border-black px-3 py-2 font-bold outline-none focus:bg-white"
            @input="autoSlug"
          />
        </div>

        <div>
          <label class="block font-optima font-black italic bg-black text-white px-2 py-0.5 w-fit mb-1 transform -skew-x-12 text-xs">
            <span class="block transform skew-x-12">SLUG (URL)</span>
          </label>
          <input
            v-model="form.slug"
            type="text"
            placeholder="judul-tulisan"
            class="w-full bg-gray-100 border-2 border-black px-3 py-2 font-mono text-sm outline-none focus:bg-white"
          />
        </div>

        <div>
          <label class="block font-optima font-black italic bg-black text-white px-2 py-0.5 w-fit mb-1 transform -skew-x-12 text-xs">
            <span class="block transform skew-x-12">KATEGORI</span>
          </label>
          <input
            v-model="form.category"
            type="text"
            placeholder="Pengalaman, Random Talks, Tech..."
            class="w-full bg-gray-100 border-2 border-black px-3 py-2 text-sm font-bold outline-none focus:bg-white"
          />
        </div>

        <div>
          <label class="block font-optima font-black italic bg-black text-white px-2 py-0.5 w-fit mb-1 transform -skew-x-12 text-xs">
            <span class="block transform skew-x-12">TANGGAL PUBLIKASI</span>
          </label>
          <input
            v-model="form.pub_date"
            type="date"
            class="w-full bg-gray-100 border-2 border-black px-3 py-2 text-sm font-bold outline-none focus:bg-white"
          />
        </div>

        <div>
          <label class="block font-optima font-black italic bg-black text-white px-2 py-0.5 w-fit mb-1 transform -skew-x-12 text-xs">
            <span class="block transform skew-x-12">PENULIS</span>
          </label>
          <input
            v-model="form.author"
            type="text"
            class="w-full bg-gray-100 border-2 border-black px-3 py-2 text-sm font-bold outline-none focus:bg-white"
          />
        </div>

        <div>
          <label class="block font-optima font-black italic bg-black text-white px-2 py-0.5 w-fit mb-1 transform -skew-x-12 text-xs">
            <span class="block transform skew-x-12">TAGS (PISAHKAN KOMA)</span>
          </label>
          <input
            v-model="form.tagsInput"
            type="text"
            placeholder="cerita, koding, game"
            class="w-full bg-gray-100 border-2 border-black px-3 py-2 text-sm outline-none focus:bg-white"
          />
        </div>
      </div>

      <div>
        <label class="block font-optima font-black italic bg-black text-white px-2 py-0.5 w-fit mb-1 transform -skew-x-12 text-xs">
          <span class="block transform skew-x-12">DESKRIPSI SINGKAT</span>
        </label>
        <input
          v-model="form.description"
          type="text"
          placeholder="Ringkasan yang tampil di kartu blog..."
          class="w-full bg-gray-100 border-2 border-black px-3 py-2 text-sm outline-none focus:bg-white"
        />
      </div>

      <ImageUploader v-model="form.cover_image" folder="goblog/covers" label="COVER IMAGE" />

      <div class="space-y-2">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <label class="block font-optima font-black italic bg-black text-white px-2 py-0.5 w-fit transform -skew-x-12 text-xs">
            <span class="block transform skew-x-12">ISI KONTEN (MARKDOWN)</span>
          </label>

          <div class="flex flex-wrap gap-2">
            <input ref="inlineFileRef" type="file" accept="image/*" class="hidden" @change="insertInlineImage" />
            <input ref="scrollerFileRef" type="file" accept="image/*" multiple class="hidden" @change="insertScrollerTemplate" />

            <button
              type="button"
              :disabled="inlineUploading"
              class="inline-flex items-center gap-1 bg-white border-2 border-black px-2.5 py-1 text-xs font-bold hover:bg-black hover:text-white transition cursor-pointer"
              @click="inlineFileRef?.click()"
            >
              <Loader2 v-if="inlineUploading" class="w-3.5 h-3.5 animate-spin" />
              <ImagePlus v-else class="w-3.5 h-3.5" />
              <span>Sisipkan Gambar</span>
            </button>

            <button
              type="button"
              :disabled="inlineUploading"
              class="inline-flex items-center gap-1 bg-white border-2 border-black px-2.5 py-1 text-xs font-bold hover:bg-black hover:text-white transition cursor-pointer"
              @click="scrollerFileRef?.click()"
            >
              <Images class="w-3.5 h-3.5" />
              <span>Sisipkan Scroller</span>
            </button>

            <button
              type="button"
              class="inline-flex items-center gap-1 bg-black text-white border-2 border-black px-2.5 py-1 text-xs font-bold hover:bg-[#E60012] transition cursor-pointer"
              @click="previewMode = !previewMode"
            >
              <Eye class="w-3.5 h-3.5" />
              <span>{{ previewMode ? 'Mode Edit' : 'Preview' }}</span>
            </button>
          </div>
        </div>

        <textarea
          v-if="!previewMode"
          v-model="form.content"
          rows="14"
          placeholder="Tulis ceritamu di sini pakai Markdown..."
          class="w-full bg-gray-100 border-2 border-black p-3 font-mono text-sm leading-relaxed outline-none focus:bg-white"
        ></textarea>

        <div v-else class="border-2 border-black bg-white p-5 min-h-[300px] space-y-4">
          <p v-if="previewBlocks.length === 0" class="text-gray-400 italic text-sm">Belum ada konten untuk dipreview.</p>
          <template v-for="(block, idx) in previewBlocks" :key="idx">
            <div v-if="block.type === 'html'" class="prose max-w-none font-optima" v-html="block.html"></div>
            <PhotoScroller v-else-if="block.type === 'scroller'" :images="block.images" />
          </template>
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-4 pt-3 border-t-2 border-black">
        <label class="inline-flex items-center gap-2 font-bold text-sm cursor-pointer">
          <input v-model="form.is_published" type="checkbox" class="w-4 h-4 accent-[#E60012]" />
          <span>Langsung Publish (uncheck untuk Draft)</span>
        </label>

        <div class="flex gap-3">
          <button
            type="button"
            class="px-4 py-2 border-2 border-black font-bold text-sm hover:bg-gray-100 cursor-pointer"
            @click="showForm = false"
          >
            Batal
          </button>
          <button
            type="button"
            :disabled="saving"
            class="inline-flex items-center gap-2 bg-[#E60012] text-white font-optima font-black italic px-6 py-2 border-2 border-black shadow-[4px_4px_0px_0px_#000] hover:bg-black transition disabled:opacity-60 cursor-pointer"
            @click="handleSave"
          >
            <Loader2 v-if="saving" class="w-4 h-4 animate-spin" />
            <Save v-else class="w-4 h-4" />
            <span>{{ saving ? 'MENYIMPAN...' : 'SIMPAN' }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- POSTS LIST -->
    <div v-if="loading" class="text-center font-black italic py-12 animate-pulse">LOADING POSTS...</div>

    <div v-else-if="posts.length === 0" class="bg-white border-4 border-black p-10 text-center font-sans">
      <p class="font-bold text-gray-600">Belum ada Mission Log di Supabase. Klik "Tulis Baru" untuk mulai!</p>
    </div>

    <div v-else class="space-y-3">
      <div
        v-for="post in posts"
        :key="post.id"
        class="bg-white border-2 border-black p-4 shadow-[4px_4px_0px_0px_#000] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div class="flex items-start gap-3 min-w-0">
          <img
            :src="post.cover_image || 'https://placehold.co/120x80/000/fff?text=LOG'"
            alt=""
            class="w-20 h-14 object-cover border-2 border-black shrink-0 bg-black"
          />
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2 mb-1">
              <span
                class="text-[10px] font-black uppercase px-2 py-0.5 border border-black"
                :class="post.is_published ? 'bg-green-200 text-green-900' : 'bg-gray-200 text-gray-700'"
              >
                {{ post.is_published ? 'PUBLISHED' : 'DRAFT' }}
              </span>
              <span class="text-xs font-bold text-[#E60012] uppercase">{{ post.category }}</span>
              <span class="text-xs text-gray-500 font-sans">{{ formatDateId(post.pub_date, 'short') }}</span>
            </div>
            <h3 class="font-black uppercase text-base truncate">{{ post.title }}</h3>
            <p class="text-xs font-mono text-gray-500 truncate">/blog/{{ post.slug }}</p>
          </div>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            :title="post.is_published ? 'Jadikan Draft' : 'Publish'"
            class="p-2 border-2 border-black hover:bg-black hover:text-white transition cursor-pointer"
            @click="togglePublish(post)"
          >
            <EyeOff v-if="post.is_published" class="w-4 h-4" />
            <Eye v-else class="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Edit"
            class="p-2 border-2 border-black hover:bg-[#E60012] hover:text-white transition cursor-pointer"
            @click="openEdit(post)"
          >
            <Edit3 class="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Hapus"
            class="p-2 border-2 border-black text-[#E60012] hover:bg-[#E60012] hover:text-white transition cursor-pointer"
            @click="handleDelete(post)"
          >
            <Trash2 class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
