import { ref, computed } from 'vue';
import type { Session, User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

const session = ref<Session | null>(null);
const initialized = ref(false);
const isAdmin = ref(false);
let initPromise: Promise<void> | null = null;

async function checkAdminStatus(user: User | null): Promise<boolean> {
  if (!user || !supabase) return false;
  const { data, error } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle();
  if (error) return false;
  return Boolean(data);
}

export function initAuth(): Promise<void> {
  if (initialized.value) return Promise.resolve();
  if (initPromise) return initPromise;

  initPromise = (async () => {
    if (!isSupabaseConfigured || !supabase) {
      initialized.value = true;
      return;
    }

    const { data } = await supabase.auth.getSession();
    session.value = data.session;
    isAdmin.value = await checkAdminStatus(data.session?.user ?? null);

    supabase.auth.onAuthStateChange(async (_event, newSession) => {
      session.value = newSession;
      isAdmin.value = await checkAdminStatus(newSession?.user ?? null);
    });

    initialized.value = true;
  })();

  return initPromise;
}

export function useAuth() {
  const user = computed(() => session.value?.user ?? null);
  const isAuthenticated = computed(() => Boolean(session.value?.user));

  async function signIn(email: string, password: string) {
    if (!supabase) {
      throw new Error(
        'Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di .env terlebih dahulu.',
      );
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw error;
    session.value = data.session;
    const adminOk = await checkAdminStatus(data.user);
    isAdmin.value = adminOk;
    if (!adminOk) {
      await supabase.auth.signOut();
      session.value = null;
      throw new Error(
        'Akun ini berhasil login, tetapi belum terdaftar di tabel public.admin_users Supabase.',
      );
    }
    return data;
  }

  async function signOut() {
    if (!supabase) return;
    await supabase.auth.signOut();
    session.value = null;
    isAdmin.value = false;
  }

  return {
    session,
    user,
    isAuthenticated,
    isAdmin,
    initialized,
    initAuth,
    signIn,
    signOut,
  };
}
