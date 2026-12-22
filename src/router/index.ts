import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import { initAuth, useAuth } from '@/composables/useAuth';
import { isSupabaseConfigured } from '@/lib/supabase';

import HomeView from '@/views/HomeView.vue';
import AboutView from '@/views/AboutView.vue';
import BlogView from '@/views/BlogView.vue';
import BlogDetailView from '@/views/BlogDetailView.vue';
import CategoryView from '@/views/CategoryView.vue';
import GalleryView from '@/views/GalleryView.vue';
import GalleryDetailView from '@/views/GalleryDetailView.vue';
import ProjectsView from '@/views/ProjectsView.vue';
import ContactView from '@/views/ContactView.vue';
import AdminLoginView from '@/views/AdminLoginView.vue';
import AdminView from '@/views/AdminView.vue';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
    meta: { title: "Danny's Palace" },
  },
  {
    path: '/about',
    name: 'about',
    component: AboutView,
    meta: { title: 'Confidant - Danny Christian' },
  },
  {
    path: '/blog',
    name: 'blog',
    component: BlogView,
    meta: { title: 'Mission Logs' },
  },
  {
    path: '/blog/:slug',
    name: 'blog-detail',
    component: BlogDetailView,
    meta: { title: 'Mission Log' },
  },
  {
    path: '/category/:category',
    name: 'category',
    component: CategoryView,
    meta: { title: 'Kategori' },
  },
  {
    path: '/gallery',
    name: 'gallery',
    component: GalleryView,
    meta: { title: 'Evidence Room - Archives' },
  },
  {
    path: '/gallery/:slug',
    name: 'gallery-detail',
    component: GalleryDetailView,
    meta: { title: 'Investigation Board' },
  },
  {
    path: '/projects',
    name: 'projects',
    component: ProjectsView,
    meta: { title: "Projects - Danny's Palace" },
  },
  {
    path: '/contact',
    name: 'contact',
    component: ContactView,
    meta: { title: 'Send Calling Card' },
  },
  {
    path: '/admin/login',
    name: 'admin-login',
    component: AdminLoginView,
    meta: { title: 'Admin Login - Hideout' },
  },
  {
    path: '/admin',
    name: 'admin',
    component: AdminView,
    meta: { title: 'Admin Hideout', requiresAuth: true },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(_to, _from, savedPosition) {
    if (savedPosition) return savedPosition;
    return { top: 0 };
  },
});

router.beforeEach(async (to) => {
  if (to.meta.requiresAuth) {
    if (!isSupabaseConfigured) {
      return { name: 'admin-login' };
    }
    await initAuth();
    const { isAuthenticated, isAdmin } = useAuth();
    if (!isAuthenticated.value || !isAdmin.value) {
      return { name: 'admin-login', query: { redirect: to.fullPath } };
    }
  }

  if (to.name === 'admin-login' && isSupabaseConfigured) {
    await initAuth();
    const { isAuthenticated, isAdmin } = useAuth();
    if (isAuthenticated.value && isAdmin.value) {
      return { name: 'admin' };
    }
  }

  return true;
});

router.afterEach((to) => {
  const title = to.meta.title as string | undefined;
  if (title) {
    document.title = title;
  }
});

export default router;
