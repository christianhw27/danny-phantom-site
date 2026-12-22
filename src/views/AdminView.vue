<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  FileText,
  Images,
  Sparkles,
  UserCircle,
  Mail,
  LogOut,
  ExternalLink,
  FolderKanban,
} from 'lucide-vue-next';
import { useAuth } from '@/composables/useAuth';
import { fetchContactMessages } from '@/services/api';
import AdminPostsTab from '@/components/admin/AdminPostsTab.vue';
import AdminGalleriesTab from '@/components/admin/AdminGalleriesTab.vue';
import AdminMemoriesTab from '@/components/admin/AdminMemoriesTab.vue';
import AdminAboutTab from '@/components/admin/AdminAboutTab.vue';
import AdminInboxTab from '@/components/admin/AdminInboxTab.vue';
import AdminProjectsTab from '@/components/admin/AdminProjectsTab.vue';

type TabKey = 'posts' | 'projects' | 'galleries' | 'memories' | 'about' | 'inbox';

const router = useRouter();
const { user, signOut } = useAuth();

const activeTab = ref<TabKey>('posts');
const unreadCount = ref(0);
const toast = ref<{ text: string; type: 'success' | 'error' } | null>(null);
let toastTimer: number | null = null;

const notify = (text: string, type: 'success' | 'error' = 'success') => {
  toast.value = { text, type };
  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.value = null;
  }, 3500);
};

const handleLogout = async () => {
  await signOut();
  router.replace('/');
};

onMounted(async () => {
  try {
    const msgs = await fetchContactMessages();
    unreadCount.value = msgs.filter((m) => !m.is_read).length;
  } catch {
    unreadCount.value = 0;
  }
});

const tabs: { key: TabKey; label: string; icon: unknown }[] = [
  { key: 'posts', label: 'Mission Logs', icon: FileText },
  { key: 'projects', label: 'Projects', icon: FolderKanban },
  { key: 'galleries', label: 'Archives', icon: Images },
  { key: 'memories', label: 'Memories', icon: Sparkles },
  { key: 'about', label: 'About', icon: UserCircle },
  { key: 'inbox', label: 'Inbox', icon: Mail },
];
</script>

<template>
  <div class="min-h-screen bg-[#f3f3f3] flex flex-col">
    <!-- Top Header -->
    <header class="bg-black text-white border-b-4 border-[#E60012] sticky top-0 z-40">
      <div class="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
        <div class="flex items-center gap-3 min-w-0">
          <div class="bg-[#E60012] px-3 py-1 transform -skew-x-12 border-2 border-white shrink-0">
            <span class="block transform skew-x-12 font-black italic text-sm md:text-lg tracking-tight">HIDEOUT</span>
          </div>
          <span class="hidden sm:inline font-sans text-xs text-gray-400 truncate">{{ user?.email }}</span>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <router-link
            to="/"
            class="inline-flex items-center gap-1.5 bg-white text-black px-3 py-1.5 text-xs font-black italic border-2 border-white hover:bg-[#E60012] hover:text-white transition"
          >
            <ExternalLink class="w-3.5 h-3.5" />
            <span class="hidden sm:inline">LIHAT BLOG</span>
          </router-link>
          <button
            type="button"
            class="inline-flex items-center gap-1.5 bg-[#E60012] text-white px-3 py-1.5 text-xs font-black italic border-2 border-white hover:bg-white hover:text-black transition cursor-pointer"
            @click="handleLogout"
          >
            <LogOut class="w-3.5 h-3.5" />
            <span class="hidden sm:inline">LOGOUT</span>
          </button>
        </div>
      </div>
    </header>

    <!-- Main Layout -->
    <div class="flex-1 max-w-7xl w-full mx-auto px-4 md:px-6 py-6 flex flex-col md:flex-row gap-6">
      <!-- Navigation Tabs -->
      <aside class="md:w-56 shrink-0">
        <nav class="flex md:flex-col gap-2 overflow-x-auto pb-2 md:pb-0">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            type="button"
            class="flex items-center justify-between gap-2 px-4 py-2.5 border-2 border-black font-black italic text-sm uppercase whitespace-nowrap transition cursor-pointer shrink-0"
            :class="
              activeTab === tab.key
                ? 'bg-[#E60012] text-white shadow-[4px_4px_0px_0px_#000]'
                : 'bg-white text-black hover:bg-black hover:text-white'
            "
            @click="activeTab = tab.key"
          >
            <span class="flex items-center gap-2">
              <component :is="tab.icon" class="w-4 h-4" />
              <span>{{ tab.label }}</span>
            </span>
            <span
              v-if="tab.key === 'inbox' && unreadCount > 0"
              class="bg-black text-white text-[10px] px-1.5 py-0.5 rounded-full font-sans"
            >
              {{ unreadCount }}
            </span>
          </button>
        </nav>
      </aside>

      <!-- Tab Content -->
      <section class="flex-1 min-w-0">
        <Transition name="p5-tab" mode="out-in">
          <AdminPostsTab v-if="activeTab === 'posts'" key="posts" @notify="notify" />
          <AdminProjectsTab v-else-if="activeTab === 'projects'" key="projects" @notify="notify" />
          <AdminGalleriesTab v-else-if="activeTab === 'galleries'" key="galleries" @notify="notify" />
          <AdminMemoriesTab v-else-if="activeTab === 'memories'" key="memories" @notify="notify" />
          <AdminAboutTab v-else-if="activeTab === 'about'" key="about" @notify="notify" />
          <AdminInboxTab
            v-else-if="activeTab === 'inbox'"
            key="inbox"
            @notify="notify"
            @unread-change="(c) => (unreadCount = c)"
          />
        </Transition>
      </section>
    </div>

    <!-- Toast Notification -->
    <Transition name="p5-toast">
      <div
        v-if="toast"
        class="fixed bottom-5 right-5 z-50 px-5 py-3 border-4 border-black shadow-[6px_6px_0px_0px_#000] font-sans font-bold text-sm"
        :class="toast.type === 'success' ? 'bg-black text-white' : 'bg-[#E60012] text-white'"
      >
        {{ toast.text }}
      </div>
    </Transition>
  </div>
</template>
