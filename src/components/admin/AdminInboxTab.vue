<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { Trash2, MailOpen, Mail } from 'lucide-vue-next';
import { deleteContactMessage, fetchContactMessages, toggleMessageRead } from '@/services/api';
import { formatDateId } from '@/lib/markdown';
import type { ContactMessage } from '@/types/models';

const emit = defineEmits<{
  (e: 'notify', msg: string, type?: 'success' | 'error'): void;
  (e: 'unread-change', count: number): void;
}>();

const messages = ref<ContactMessage[]>([]);
const loading = ref(true);

const syncUnread = () => {
  emit(
    'unread-change',
    messages.value.filter((m) => !m.is_read).length,
  );
};

const load = async () => {
  loading.value = true;
  try {
    messages.value = await fetchContactMessages();
    syncUnread();
  } catch (err) {
    emit('notify', err instanceof Error ? err.message : 'Gagal memuat inbox.', 'error');
  } finally {
    loading.value = false;
  }
};

const toggleRead = async (msg: ContactMessage) => {
  try {
    await toggleMessageRead(msg.id, !msg.is_read);
    msg.is_read = !msg.is_read;
    syncUnread();
  } catch (err) {
    emit('notify', err instanceof Error ? err.message : 'Gagal mengubah status pesan.', 'error');
  }
};

const handleDelete = async (msg: ContactMessage) => {
  if (!window.confirm(`Hapus Calling Card dari "${msg.codename}"?`)) return;
  try {
    await deleteContactMessage(msg.id);
    messages.value = messages.value.filter((m) => m.id !== msg.id);
    syncUnread();
    emit('notify', 'Pesan dihapus.');
  } catch (err) {
    emit('notify', err instanceof Error ? err.message : 'Gagal menghapus pesan.', 'error');
  }
};

onMounted(load);
</script>

<template>
  <div class="space-y-6">
    <div>
      <h2 class="text-2xl md:text-3xl font-black italic uppercase">
        CALLING CARD <span class="text-[#E60012]">INBOX</span>
      </h2>
      <p class="font-sans text-xs text-gray-500">Pesan yang masuk dari form halaman Calling Card.</p>
    </div>

    <div v-if="loading" class="text-center font-black italic py-10 animate-pulse">LOADING INBOX...</div>

    <div v-else-if="messages.length === 0" class="bg-white border-4 border-black p-10 text-center font-sans">
      <p class="font-bold text-gray-600">Belum ada Calling Card yang masuk.</p>
    </div>

    <div v-else class="space-y-4">
      <div
        v-for="msg in messages"
        :key="msg.id"
        class="border-2 border-black p-4 shadow-[4px_4px_0px_0px_#000] space-y-2 transition"
        :class="msg.is_read ? 'bg-gray-50 opacity-80' : 'bg-white'"
      >
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-gray-300 pb-2">
          <div class="flex items-center gap-2 flex-wrap">
            <span
              class="text-[10px] font-black uppercase px-2 py-0.5 border border-black"
              :class="msg.is_read ? 'bg-gray-200' : 'bg-[#E60012] text-white'"
            >
              {{ msg.is_read ? 'READ' : 'NEW' }}
            </span>
            <span class="font-black italic uppercase">{{ msg.codename }}</span>
            <span class="text-xs text-gray-500 font-sans">{{ formatDateId(msg.created_at, 'long') }}</span>
          </div>

          <div class="flex items-center gap-2">
            <button
              type="button"
              :title="msg.is_read ? 'Tandai belum dibaca' : 'Tandai sudah dibaca'"
              class="p-1.5 border-2 border-black hover:bg-black hover:text-white transition cursor-pointer"
              @click="toggleRead(msg)"
            >
              <Mail v-if="msg.is_read" class="w-4 h-4" />
              <MailOpen v-else class="w-4 h-4" />
            </button>
            <button
              type="button"
              title="Hapus"
              class="p-1.5 border-2 border-black text-[#E60012] hover:bg-[#E60012] hover:text-white transition cursor-pointer"
              @click="handleDelete(msg)"
            >
              <Trash2 class="w-4 h-4" />
            </button>
          </div>
        </div>

        <h3 class="font-black text-base">{{ msg.subject }}</h3>
        <p class="font-sans text-sm text-gray-700 whitespace-pre-wrap">{{ msg.message }}</p>
      </div>
    </div>
  </div>
</template>
