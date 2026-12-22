<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { Plus, Trash2, Edit3, FolderOpen, Save, X, ArrowLeft, Loader2, UploadCloud } from 'lucide-vue-next';
import {
  createGallery,
  createGalleryItem,
  deleteGallery,
  deleteGalleryItem,
  fetchGalleries,
  fetchGalleryItems,
  updateGallery,
} from '@/services/api';
import { isCloudinaryConfigured, uploadToCloudinary } from '@/lib/cloudinary';
import { slugify } from '@/lib/slugify';
import ImageUploader from '@/components/ImageUploader.vue';
import type { Gallery, GalleryItem } from '@/types/models';

const emit = defineEmits<{
  (e: 'notify', msg: string, type?: 'success' | 'error'): void;
}>();

const galleries = ref<Gallery[]>([]);
const loading = ref(true);
const showFolderForm = ref(false);
const editingFolderId = ref<string | null>(null);
const savingFolder = ref(false);

const folderForm = ref({
  title: '',
  slug: '',
  description: '',
  stamp: 'CONFIDENTIAL',
  sort_order: 1,
  cover_image: '',
});

// Selected folder items management
const activeGallery = ref<Gallery | null>(null);
const items = ref<GalleryItem[]>([]);
const itemsLoading = ref(false);
const addingItem = ref(false);
const bulkUploading = ref(false);
const bulkFileRef = ref<HTMLInputElement | null>(null);

const itemForm = ref({
  image_url: '',
  caption: '',
  alt: '',
  description: '',
});

const loadGalleries = async () => {
  loading.value = true;
  try {
    galleries.value = await fetchGalleries();
  } catch (err) {
    emit('notify', err instanceof Error ? err.message : 'Gagal memuat galeri.', 'error');
  } finally {
    loading.value = false;
  }
};

const openNewFolder = () => {
  editingFolderId.value = null;
  folderForm.value = {
    title: '',
    slug: '',
    description: '',
    stamp: 'CONFIDENTIAL',
    sort_order: galleries.value.length + 1,
    cover_image: '',
  };
  showFolderForm.value = true;
};

const openEditFolder = (g: Gallery) => {
  editingFolderId.value = g.id;
  folderForm.value = {
    title: g.title,
    slug: g.slug,
    description: g.description,
    stamp: g.stamp,
    sort_order: g.sort_order,
    cover_image: g.cover_image,
  };
  showFolderForm.value = true;
};

const handleSaveFolder = async () => {
  if (!folderForm.value.title.trim()) {
    emit('notify', 'Nama folder wajib diisi.', 'error');
    return;
  }
  const payload = {
    title: folderForm.value.title.trim(),
    slug: slugify(folderForm.value.slug || folderForm.value.title),
    description: folderForm.value.description.trim(),
    stamp: folderForm.value.stamp.trim() || 'CONFIDENTIAL',
    sort_order: Number(folderForm.value.sort_order) || 1,
    cover_image: folderForm.value.cover_image.trim(),
  };

  savingFolder.value = true;
  try {
    if (editingFolderId.value) {
      await updateGallery(editingFolderId.value, payload);
      emit('notify', 'Folder diperbarui!');
    } else {
      await createGallery(payload);
      emit('notify', 'Folder arsip baru dibuat!');
    }
    showFolderForm.value = false;
    await loadGalleries();
  } catch (err) {
    emit('notify', err instanceof Error ? err.message : 'Gagal menyimpan folder.', 'error');
  } finally {
    savingFolder.value = false;
  }
};

const handleDeleteFolder = async (g: Gallery) => {
  if (!window.confirm(`Hapus folder "${g.title}" beserta semua foto Polaroid di dalamnya?`)) return;
  try {
    await deleteGallery(g.id);
    emit('notify', 'Folder dihapus.');
    await loadGalleries();
  } catch (err) {
    emit('notify', err instanceof Error ? err.message : 'Gagal menghapus folder.', 'error');
  }
};

const openItems = async (g: Gallery) => {
  activeGallery.value = g;
  itemsLoading.value = true;
  try {
    items.value = await fetchGalleryItems(g.id);
  } catch (err) {
    emit('notify', err instanceof Error ? err.message : 'Gagal memuat foto.', 'error');
  } finally {
    itemsLoading.value = false;
  }
};

const handleAddItem = async () => {
  if (!activeGallery.value || !itemForm.value.image_url.trim()) {
    emit('notify', 'URL atau upload gambar terlebih dahulu.', 'error');
    return;
  }
  addingItem.value = true;
  try {
    await createGalleryItem({
      gallery_id: activeGallery.value.id,
      image_url: itemForm.value.image_url.trim(),
      caption: itemForm.value.caption.trim(),
      alt: itemForm.value.alt.trim() || itemForm.value.caption.trim(),
      description: itemForm.value.description.trim(),
      sort_order: items.value.length + 1,
    });
    itemForm.value = { image_url: '', caption: '', alt: '', description: '' };
    emit('notify', 'Foto Polaroid ditambahkan!');
    items.value = await fetchGalleryItems(activeGallery.value.id);
  } catch (err) {
    emit('notify', err instanceof Error ? err.message : 'Gagal menambah foto.', 'error');
  } finally {
    addingItem.value = false;
  }
};

const handleBulkUpload = async (event: Event) => {
  const input = event.target as HTMLInputElement;
  const files = Array.from(input.files ?? []);
  if (!activeGallery.value || files.length === 0) return;

  if (!isCloudinaryConfigured) {
    emit('notify', 'Cloudinary belum dikonfigurasi di .env.', 'error');
    input.value = '';
    return;
  }

  bulkUploading.value = true;
  try {
    let order = items.value.length;
    for (const file of files) {
      const res = await uploadToCloudinary(file, `goblog/gallery/${activeGallery.value.slug}`);
      order += 1;
      await createGalleryItem({
        gallery_id: activeGallery.value.id,
        image_url: res.secureUrl,
        caption: file.name.replace(/\.[^.]+$/, ''),
        alt: file.name,
        description: '',
        sort_order: order,
      });
    }
    emit('notify', `${files.length} foto berhasil diupload ke ${activeGallery.value.title}!`);
    items.value = await fetchGalleryItems(activeGallery.value.id);
  } catch (err) {
    emit('notify', err instanceof Error ? err.message : 'Upload massal gagal.', 'error');
  } finally {
    bulkUploading.value = false;
    input.value = '';
  }
};

const handleDeleteItem = async (item: GalleryItem) => {
  if (!activeGallery.value) return;
  if (!window.confirm(`Hapus foto "${item.caption || 'tanpa judul'}"?`)) return;
  try {
    await deleteGalleryItem(item.id);
    emit('notify', 'Foto dihapus.');
    items.value = await fetchGalleryItems(activeGallery.value.id);
  } catch (err) {
    emit('notify', err instanceof Error ? err.message : 'Gagal menghapus foto.', 'error');
  }
};

onMounted(loadGalleries);
</script>

<template>
  <!-- POLAROID ITEMS VIEW -->
  <div v-if="activeGallery" class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <button
          type="button"
          class="p-2 border-2 border-black bg-white hover:bg-black hover:text-white transition cursor-pointer"
          @click="activeGallery = null"
        >
          <ArrowLeft class="w-4 h-4" />
        </button>
        <div>
          <h2 class="text-2xl font-black italic uppercase">{{ activeGallery.title }}</h2>
          <p class="font-sans text-xs text-gray-500">Kelola foto Polaroid di folder ini.</p>
        </div>
      </div>

      <div>
        <input ref="bulkFileRef" type="file" accept="image/*" multiple class="hidden" @change="handleBulkUpload" />
        <button
          type="button"
          :disabled="bulkUploading"
          class="inline-flex items-center gap-2 bg-black text-white font-black italic text-xs px-4 py-2.5 border-2 border-black shadow-[3px_3px_0px_0px_#E60012] hover:bg-[#E60012] transition cursor-pointer disabled:opacity-60"
          @click="bulkFileRef?.click()"
        >
          <Loader2 v-if="bulkUploading" class="w-4 h-4 animate-spin" />
          <UploadCloud v-else class="w-4 h-4" />
          <span>{{ bulkUploading ? 'UPLOADING...' : 'UPLOAD BANYAK FOTO' }}</span>
        </button>
      </div>
    </div>

    <div class="bg-white border-4 border-black p-4 md:p-5 shadow-[6px_6px_0px_0px_#000] space-y-4 font-sans">
      <h3 class="font-optima font-black italic text-lg uppercase">Tambah Foto Polaroid</h3>
      <ImageUploader
        v-model="itemForm.image_url"
        :folder="`goblog/gallery/${activeGallery.slug}`"
        label="FOTO POLAROID"
      />
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        <input
          v-model="itemForm.caption"
          type="text"
          placeholder="Caption depan (singkat)"
          class="bg-gray-100 border-2 border-black px-3 py-2 text-sm font-bold outline-none focus:bg-white"
        />
        <input
          v-model="itemForm.description"
          type="text"
          placeholder="Cerita belakang Polaroid..."
          class="bg-gray-100 border-2 border-black px-3 py-2 text-sm outline-none focus:bg-white"
        />
      </div>
      <button
        type="button"
        :disabled="addingItem"
        class="inline-flex items-center gap-2 bg-[#E60012] text-white font-optima font-black italic px-5 py-2 border-2 border-black shadow-[3px_3px_0px_0px_#000] hover:bg-black transition cursor-pointer disabled:opacity-60"
        @click="handleAddItem"
      >
        <Loader2 v-if="addingItem" class="w-4 h-4 animate-spin" />
        <Plus v-else class="w-4 h-4" />
        <span>TAMBAH FOTO</span>
      </button>
    </div>

    <div v-if="itemsLoading" class="text-center font-black italic py-8 animate-pulse">LOADING PHOTOS...</div>

    <div v-else class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      <div
        v-for="item in items"
        :key="item.id"
        class="bg-white border-2 border-black p-2 shadow-[4px_4px_0px_0px_#000] flex flex-col"
      >
        <img :src="item.image_url" :alt="item.alt" class="w-full h-36 object-cover border border-black bg-black" />
        <p class="font-bold text-xs uppercase mt-2 line-clamp-1">{{ item.caption || 'Tanpa caption' }}</p>
        <p class="font-sans text-[11px] text-gray-500 line-clamp-2 flex-grow">{{ item.description }}</p>
        <button
          type="button"
          class="mt-2 inline-flex items-center justify-center gap-1 border-2 border-black py-1 text-xs font-bold text-[#E60012] hover:bg-[#E60012] hover:text-white transition cursor-pointer"
          @click="handleDeleteItem(item)"
        >
          <Trash2 class="w-3.5 h-3.5" />
          <span>Hapus</span>
        </button>
      </div>
    </div>
  </div>

  <!-- FOLDERS LIST VIEW -->
  <div v-else class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 class="text-2xl md:text-3xl font-black italic uppercase">
          ARCHIVES <span class="text-[#E60012]">(GALLERY)</span>
        </h2>
        <p class="font-sans text-xs text-gray-500">Buat folder kasus dan kelola foto Polaroid di dalamnya.</p>
      </div>
      <button
        v-if="!showFolderForm"
        type="button"
        class="inline-flex items-center gap-2 bg-[#E60012] text-white font-black italic px-5 py-2.5 border-2 border-black shadow-[4px_4px_0px_0px_#000] hover:bg-black transition cursor-pointer"
        @click="openNewFolder"
      >
        <Plus class="w-4 h-4" />
        <span>FOLDER BARU</span>
      </button>
    </div>

    <div v-if="showFolderForm" class="bg-white border-4 border-black p-5 shadow-[8px_8px_0px_0px_#000] space-y-4 font-sans">
      <div class="flex items-center justify-between border-b-2 border-black pb-2">
        <h3 class="font-optima font-black italic text-xl">{{ editingFolderId ? 'EDIT FOLDER' : 'FOLDER BARU' }}</h3>
        <button type="button" class="p-1 border-2 border-black cursor-pointer" @click="showFolderForm = false">
          <X class="w-4 h-4" />
        </button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input
          v-model="folderForm.title"
          type="text"
          placeholder="Nama Folder (cth: Target: Kuliah Era)"
          class="bg-gray-100 border-2 border-black px-3 py-2 font-bold text-sm outline-none focus:bg-white"
          @input="!editingFolderId && (folderForm.slug = slugify(folderForm.title))"
        />
        <input
          v-model="folderForm.slug"
          type="text"
          placeholder="slug-folder"
          class="bg-gray-100 border-2 border-black px-3 py-2 font-mono text-sm outline-none focus:bg-white"
        />
        <input
          v-model="folderForm.stamp"
          type="text"
          placeholder="Stempel (CONFIDENTIAL, EVIDENCE, dll)"
          class="bg-gray-100 border-2 border-black px-3 py-2 font-bold text-sm uppercase outline-none focus:bg-white"
        />
        <input
          v-model.number="folderForm.sort_order"
          type="number"
          placeholder="Urutan (1, 2, 3...)"
          class="bg-gray-100 border-2 border-black px-3 py-2 font-bold text-sm outline-none focus:bg-white"
        />
      </div>

      <textarea
        v-model="folderForm.description"
        rows="2"
        placeholder="Deskripsi singkat folder..."
        class="w-full bg-gray-100 border-2 border-black px-3 py-2 text-sm outline-none focus:bg-white"
      ></textarea>

      <ImageUploader v-model="folderForm.cover_image" folder="goblog/gallery-covers" label="COVER FOLDER" />

      <div class="flex justify-end gap-3">
        <button type="button" class="px-4 py-2 border-2 border-black font-bold text-sm cursor-pointer" @click="showFolderForm = false">Batal</button>
        <button
          type="button"
          :disabled="savingFolder"
          class="inline-flex items-center gap-2 bg-[#E60012] text-white font-optima font-black italic px-5 py-2 border-2 border-black shadow-[3px_3px_0px_0px_#000] hover:bg-black transition cursor-pointer disabled:opacity-60"
          @click="handleSaveFolder"
        >
          <Loader2 v-if="savingFolder" class="w-4 h-4 animate-spin" />
          <Save v-else class="w-4 h-4" />
          <span>SIMPAN</span>
        </button>
      </div>
    </div>

    <div v-if="loading" class="text-center font-black italic py-12 animate-pulse">LOADING GALLERIES...</div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div
        v-for="g in galleries"
        :key="g.id"
        class="bg-white border-2 border-black p-4 shadow-[4px_4px_0px_0px_#000] flex flex-col gap-3"
      >
        <div class="flex gap-3 items-start">
          <img
            :src="g.cover_image || 'https://placehold.co/120x90/111/fff?text=CASE'"
            alt=""
            class="w-24 h-18 object-cover border-2 border-black shrink-0"
          />
          <div class="min-w-0 flex-1">
            <span class="text-[10px] font-black uppercase bg-[#E60012] text-white px-2 py-0.5">{{ g.stamp }}</span>
            <h3 class="font-black italic uppercase text-lg leading-tight mt-1 truncate">{{ g.title }}</h3>
            <p class="font-mono text-xs text-gray-500">/gallery/{{ g.slug }}</p>
          </div>
        </div>

        <div class="flex flex-wrap gap-2 mt-auto pt-2 border-t border-dashed border-gray-300">
          <button
            type="button"
            class="flex-1 inline-flex items-center justify-center gap-1.5 bg-black text-white font-black italic text-xs px-3 py-2 hover:bg-[#E60012] transition cursor-pointer"
            @click="openItems(g)"
          >
            <FolderOpen class="w-4 h-4" />
            <span>KELOLA FOTO</span>
          </button>
          <button
            type="button"
            class="p-2 border-2 border-black hover:bg-[#E60012] hover:text-white transition cursor-pointer"
            @click="openEditFolder(g)"
          >
            <Edit3 class="w-4 h-4" />
          </button>
          <button
            type="button"
            class="p-2 border-2 border-black text-[#E60012] hover:bg-[#E60012] hover:text-white transition cursor-pointer"
            @click="handleDeleteFolder(g)"
          >
            <Trash2 class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
