<script setup lang="ts">
import { ref } from 'vue';
import { UploadCloud, X, Loader2 } from 'lucide-vue-next';
import { isCloudinaryConfigured, uploadToCloudinary } from '@/lib/cloudinary';
import {
  COMPRESSION_PRESETS,
  formatBytes,
  type CompressionPresetKey,
} from '@/lib/imageCompression';

const props = withDefaults(
  defineProps<{
    modelValue?: string | null;
    folder?: string;
    label?: string;
    placeholder?: string;
  }>(),
  {
    modelValue: '',
    folder: 'goblog',
    label: 'GAMBAR',
    placeholder: 'https://res.cloudinary.com/... atau upload file di bawah',
  },
);

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'uploaded', url: string): void;
}>();

const uploading = ref(false);
const compressing = ref(false);
const progress = ref(0);
const errorMsg = ref('');
const sizeInfo = ref('');
const autoCompress = ref(true);
const preset = ref<CompressionPresetKey>('balanced');
const fileInputRef = ref<HTMLInputElement | null>(null);

const onFileChange = async (event: Event) => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;

  errorMsg.value = '';
  sizeInfo.value = '';
  uploading.value = true;
  compressing.value = autoCompress.value;
  progress.value = 0;

  try {
    const selectedPreset = COMPRESSION_PRESETS[preset.value];
    const result = await uploadToCloudinary(file, {
      folder: props.folder,
      compress: autoCompress.value,
      compressionOptions: {
        maxDimension: selectedPreset.maxDimension,
        quality: selectedPreset.quality,
        mimeType: 'image/webp',
      },
      onProgress: (pct) => {
        compressing.value = false;
        progress.value = pct;
      },
    });

    if (result.compression && !result.compression.skipped) {
      sizeInfo.value = `Terkompres: ${formatBytes(result.compression.originalSize)} → ${formatBytes(result.compression.compressedSize)} (hemat ${result.compression.savedPercent}%)`;
    } else {
      sizeInfo.value = `Terupload: ${formatBytes(result.bytes)}`;
    }

    emit('update:modelValue', result.secureUrl);
    emit('uploaded', result.secureUrl);
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Upload gagal.';
  } finally {
    uploading.value = false;
    compressing.value = false;
    input.value = '';
  }
};

const clearImage = () => {
  sizeInfo.value = '';
  emit('update:modelValue', '');
};
</script>

<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <label class="block font-black italic bg-black text-white px-2 py-0.5 w-fit transform -skew-x-12 text-xs">
        <span class="block transform skew-x-12">{{ label }}</span>
      </label>

      <div class="flex flex-wrap items-center gap-2 text-xs font-sans">
        <label class="inline-flex items-center gap-1.5 font-bold cursor-pointer select-none">
          <input
            v-model="autoCompress"
            type="checkbox"
            class="accent-[#E60012] w-3.5 h-3.5"
          />
          <span>Kompres otomatis</span>
        </label>

        <select
          v-if="autoCompress"
          v-model="preset"
          class="bg-white border-2 border-black px-2 py-0.5 text-[11px] font-bold outline-none cursor-pointer"
        >
          <option v-for="(opt, key) in COMPRESSION_PRESETS" :key="key" :value="key">
            {{ opt.label }}
          </option>
        </select>
      </div>
    </div>

    <div class="flex flex-col sm:flex-row gap-2">
      <input
        :value="modelValue ?? ''"
        type="text"
        :placeholder="placeholder"
        class="flex-1 bg-gray-100 border-2 border-black px-3 py-2 text-sm font-sans font-medium focus:bg-white outline-none"
        @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      />

      <input
        ref="fileInputRef"
        type="file"
        accept="image/*"
        class="hidden"
        @change="onFileChange"
      />

      <button
        type="button"
        :disabled="uploading"
        class="inline-flex items-center justify-center gap-2 bg-[#E60012] text-white font-black italic text-xs px-4 py-2 border-2 border-black shadow-[3px_3px_0px_0px_#000] hover:bg-black transition disabled:opacity-60 cursor-pointer shrink-0"
        @click="fileInputRef?.click()"
      >
        <Loader2 v-if="uploading" class="w-4 h-4 animate-spin" />
        <UploadCloud v-else class="w-4 h-4" />
        <span>{{ uploading ? (compressing ? 'KOMPRES...' : `${progress}%`) : 'UPLOAD' }}</span>
      </button>
    </div>

    <div v-if="uploading" class="w-full h-2 bg-gray-200 border border-black overflow-hidden">
      <div class="h-full bg-[#E60012] transition-all duration-150" :style="{ width: `${progress}%` }"></div>
    </div>

    <p v-if="!isCloudinaryConfigured" class="text-xs font-sans text-amber-700 font-semibold">
      Cloudinary belum diset di `.env` — kamu masih bisa menempel URL gambar manual.
    </p>

    <p v-if="sizeInfo" class="text-xs font-sans text-emerald-700 font-bold">
      {{ sizeInfo }}
    </p>

    <p v-if="errorMsg" class="text-xs font-sans text-[#E60012] font-bold">
      {{ errorMsg }}
    </p>

    <div v-if="modelValue" class="relative inline-block border-2 border-black bg-black p-1">
      <img :src="modelValue" alt="Preview" class="h-28 w-auto max-w-full object-cover" />
      <button
        type="button"
        aria-label="Hapus preview"
        class="absolute -top-2 -right-2 bg-[#E60012] text-white border border-black rounded-full p-0.5 cursor-pointer hover:bg-black"
        @click="clearImage"
      >
        <X class="w-3.5 h-3.5" />
      </button>
    </div>
  </div>
</template>
