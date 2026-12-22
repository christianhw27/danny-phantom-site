<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ShieldAlert, Lock, Loader2 } from 'lucide-vue-next';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useAuth } from '@/composables/useAuth';

const router = useRouter();
const route = useRoute();
const { signIn } = useAuth();

const email = ref('');
const password = ref('');
const loading = ref(false);
const errorMsg = ref('');

const handleLogin = async () => {
  errorMsg.value = '';
  loading.value = true;
  try {
    await signIn(email.value, password.value);
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/admin';
    router.replace(redirect);
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Login gagal.';
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="min-h-screen bg-[#111] flex items-center justify-center p-4 relative overflow-hidden">
    <div class="absolute inset-0 opacity-20 pointer-events-none" style="background-image: radial-gradient(#E60012 1.5px, transparent 1.5px); background-size: 22px 22px;"></div>
    <img src="https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914651/goblog/image/p5-mask.webp" class="absolute -bottom-16 -right-16 w-72 opacity-15 pointer-events-none rotate-12" alt="" />

    <div class="relative z-10 w-full max-w-md bg-white border-4 border-black p-6 md:p-8 shadow-[10px_10px_0px_0px_#E60012] transform -rotate-1">
      <div class="flex items-center gap-3 mb-6">
        <div class="bg-[#E60012] text-white p-2 border-2 border-black transform -skew-x-12">
          <Lock class="w-6 h-6 transform skew-x-12" />
        </div>
        <div>
          <h1 class="text-3xl font-black italic tracking-tight leading-none">
            ADMIN <span class="text-[#E60012]">HIDEOUT</span>
          </h1>
          <p class="text-xs font-bold uppercase tracking-widest text-gray-500">Phantom Thieves Console</p>
        </div>
      </div>

      <div
        v-if="!isSupabaseConfigured"
        class="mb-5 p-3 bg-amber-50 border-2 border-amber-600 text-amber-900 font-sans text-xs space-y-1"
      >
        <div class="flex items-center gap-1.5 font-bold">
          <ShieldAlert class="w-4 h-4 shrink-0" />
          <span>Supabase belum dikonfigurasi</span>
        </div>
        <p>
          Salin <code>.env.example</code> menjadi <code>.env</code>, lalu isi
          <code>VITE_SUPABASE_URL</code> dan <code>VITE_SUPABASE_ANON_KEY</code>.
        </p>
      </div>

      <div
        v-if="errorMsg"
        class="mb-4 p-3 bg-red-50 border-2 border-[#E60012] text-[#E60012] font-sans font-bold text-xs"
      >
        {{ errorMsg }}
      </div>

      <form class="space-y-4 font-sans" @submit.prevent="handleLogin">
        <div>
          <label class="block font-black italic bg-black text-white px-2 py-0.5 w-fit mb-1 transform -skew-x-12 text-xs">
            <span class="block transform skew-x-12">EMAIL</span>
          </label>
          <input
            v-model="email"
            type="email"
            required
            autocomplete="email"
            placeholder="admin@email.com"
            class="w-full bg-gray-100 border-2 border-black px-3 py-2.5 font-bold focus:bg-black focus:text-white outline-none"
          />
        </div>

        <div>
          <label class="block font-black italic bg-black text-white px-2 py-0.5 w-fit mb-1 transform -skew-x-12 text-xs">
            <span class="block transform skew-x-12">PASSWORD</span>
          </label>
          <input
            v-model="password"
            type="password"
            required
            autocomplete="current-password"
            placeholder="••••••••"
            class="w-full bg-gray-100 border-2 border-black px-3 py-2.5 font-bold focus:bg-black focus:text-white outline-none"
          />
        </div>

        <button
          type="submit"
          :disabled="loading || !isSupabaseConfigured"
          class="w-full bg-[#E60012] text-white font-black italic text-lg py-3 border-4 border-black shadow-[4px_4px_0px_0px_#000] hover:bg-black transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
        >
          <Loader2 v-if="loading" class="w-5 h-5 animate-spin" />
          <span>{{ loading ? 'VERIFYING...' : 'ENTER HIDEOUT' }}</span>
        </button>
      </form>

      <div class="mt-6 text-center">
        <router-link to="/" class="text-xs font-black italic text-gray-500 hover:text-[#E60012] underline">
          ❮ Kembali ke Blog
        </router-link>
      </div>
    </div>
  </div>
</template>
