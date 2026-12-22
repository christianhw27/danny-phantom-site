import { supabase, requireSupabase, isSupabaseConfigured } from '@/lib/supabase';
import {
  fallbackAbout,
  fallbackGalleries,
  fallbackGalleryItems,
  fallbackMemories,
  fallbackPosts,
  fallbackProjects,
} from '@/data/fallback';
import type {
  AboutProfile,
  ContactMessage,
  Gallery,
  GalleryItem,
  MemoryItem,
  Post,
  Project,
} from '@/types/models';

// =====================================================================
// POSTS (MISSION LOGS)
// =====================================================================
export async function fetchPosts(includeDrafts = false): Promise<Post[]> {
  if (!isSupabaseConfigured || !supabase) {
    return includeDrafts ? fallbackPosts : fallbackPosts.filter((p) => p.is_published);
  }

  let query = supabase
    .from('posts')
    .select('*')
    .order('pub_date', { ascending: false })
    .order('created_at', { ascending: false });

  if (!includeDrafts) {
    query = query.eq('is_published', true);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Post[];
}

export async function fetchPostBySlug(slug: string): Promise<Post | null> {
  if (!isSupabaseConfigured || !supabase) {
    return fallbackPosts.find((p) => p.slug === slug) ?? null;
  }

  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (error) throw error;
  return (data as Post | null) ?? null;
}

export async function createPost(payload: Omit<Post, 'id' | 'created_at' | 'updated_at'>): Promise<Post> {
  const client = requireSupabase();
  const { data, error } = await client.from('posts').insert(payload).select().single();
  if (error) throw error;
  return data as Post;
}

export async function updatePost(id: string, payload: Partial<Omit<Post, 'id' | 'created_at' | 'updated_at'>>): Promise<Post> {
  const client = requireSupabase();
  const { data, error } = await client.from('posts').update(payload).eq('id', id).select().single();
  if (error) throw error;
  return data as Post;
}

export async function deletePost(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('posts').delete().eq('id', id);
  if (error) throw error;
}

// =====================================================================
// GALLERIES (EVIDENCE ROOM)
// =====================================================================
export async function fetchGalleries(): Promise<Gallery[]> {
  if (!isSupabaseConfigured || !supabase) {
    return [...fallbackGalleries].sort((a, b) => a.sort_order - b.sort_order);
  }

  const { data, error } = await supabase
    .from('galleries')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as Gallery[];
}

export async function fetchGalleryBySlug(
  slug: string,
): Promise<{ gallery: Gallery; items: GalleryItem[] } | null> {
  if (!isSupabaseConfigured || !supabase) {
    const gallery = fallbackGalleries.find((g) => g.slug === slug);
    if (!gallery) return null;
    return { gallery, items: fallbackGalleryItems[gallery.id] ?? [] };
  }

  const { data: gallery, error } = await supabase
    .from('galleries')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (error) throw error;
  if (!gallery) return null;

  const { data: items, error: itemsError } = await supabase
    .from('gallery_items')
    .select('*')
    .eq('gallery_id', gallery.id)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (itemsError) throw itemsError;
  return { gallery: gallery as Gallery, items: (items ?? []) as GalleryItem[] };
}

export async function createGallery(
  payload: Omit<Gallery, 'id' | 'created_at' | 'updated_at'>,
): Promise<Gallery> {
  const client = requireSupabase();
  const { data, error } = await client.from('galleries').insert(payload).select().single();
  if (error) throw error;
  return data as Gallery;
}

export async function updateGallery(
  id: string,
  payload: Partial<Omit<Gallery, 'id' | 'created_at' | 'updated_at'>>,
): Promise<Gallery> {
  const client = requireSupabase();
  const { data, error } = await client.from('galleries').update(payload).eq('id', id).select().single();
  if (error) throw error;
  return data as Gallery;
}

export async function deleteGallery(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('galleries').delete().eq('id', id);
  if (error) throw error;
}

// =====================================================================
// GALLERY ITEMS (POLAROIDS)
// =====================================================================
export async function fetchGalleryItems(galleryId: string): Promise<GalleryItem[]> {
  if (!isSupabaseConfigured || !supabase) {
    return fallbackGalleryItems[galleryId] ?? [];
  }

  const { data, error } = await supabase
    .from('gallery_items')
    .select('*')
    .eq('gallery_id', galleryId)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) throw error;
  return (data ?? []) as GalleryItem[];
}

export async function createGalleryItem(
  payload: Omit<GalleryItem, 'id' | 'created_at'>,
): Promise<GalleryItem> {
  const client = requireSupabase();
  const { data, error } = await client.from('gallery_items').insert(payload).select().single();
  if (error) throw error;
  return data as GalleryItem;
}

export async function updateGalleryItem(
  id: string,
  payload: Partial<Omit<GalleryItem, 'id' | 'created_at'>>,
): Promise<GalleryItem> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('gallery_items')
    .update(payload)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as GalleryItem;
}

export async function deleteGalleryItem(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('gallery_items').delete().eq('id', id);
  if (error) throw error;
}

// =====================================================================
// MEMORIES (HOME SLIDESHOW)
// =====================================================================
export async function fetchMemories(): Promise<MemoryItem[]> {
  if (!isSupabaseConfigured || !supabase) {
    return fallbackMemories;
  }

  const { data, error } = await supabase
    .from('memories')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) throw error;
  const rows = (data ?? []) as MemoryItem[];
  return rows.length > 0 ? rows : fallbackMemories;
}

export async function createMemory(payload: Omit<MemoryItem, 'id' | 'created_at'>): Promise<MemoryItem> {
  const client = requireSupabase();
  const { data, error } = await client.from('memories').insert(payload).select().single();
  if (error) throw error;
  return data as MemoryItem;
}

export async function deleteMemory(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('memories').delete().eq('id', id);
  if (error) throw error;
}

// =====================================================================
// ABOUT PROFILE
// =====================================================================
export async function fetchAboutProfile(): Promise<AboutProfile> {
  if (!isSupabaseConfigured || !supabase) {
    return fallbackAbout;
  }

  const { data, error } = await supabase
    .from('about_profile')
    .select('*')
    .eq('id', 1)
    .maybeSingle();

  if (error) throw error;
  return (data as AboutProfile | null) ?? fallbackAbout;
}

export async function upsertAboutProfile(payload: Omit<AboutProfile, 'updated_at'>): Promise<AboutProfile> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('about_profile')
    .upsert({ ...payload, id: 1 })
    .select()
    .single();
  if (error) throw error;
  return data as AboutProfile;
}

// =====================================================================
// CONTACT MESSAGES (CALLING CARD INBOX)
// =====================================================================
export async function sendCallingCard(payload: {
  codename: string;
  subject: string;
  message: string;
}): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('contact_messages').insert({
    codename: payload.codename.trim(),
    subject: payload.subject.trim(),
    message: payload.message.trim(),
  });
  if (error) throw error;
}

export async function fetchContactMessages(): Promise<ContactMessage[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as ContactMessage[];
}

export async function toggleMessageRead(id: string, isRead: boolean): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('contact_messages').update({ is_read: isRead }).eq('id', id);
  if (error) throw error;
}

export async function deleteContactMessage(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('contact_messages').delete().eq('id', id);
  if (error) throw error;
}

// =====================================================================
// PROJECTS (PORTFOLIO / VELVET ROOM)
// =====================================================================
export async function fetchProjects(): Promise<Project[]> {
  if (!isSupabaseConfigured || !supabase) {
    return [...fallbackProjects].sort((a, b) => a.sort_order - b.sort_order);
  }

  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as Project[];
}

export async function createProject(
  payload: Omit<Project, 'id' | 'created_at' | 'updated_at'>,
): Promise<Project> {
  const client = requireSupabase();
  const { data, error } = await client.from('projects').insert(payload).select().single();
  if (error) throw error;
  return data as Project;
}

export async function updateProject(
  id: string,
  payload: Partial<Omit<Project, 'id' | 'created_at' | 'updated_at'>>,
): Promise<Project> {
  const client = requireSupabase();
  const { data, error } = await client.from('projects').update(payload).eq('id', id).select().single();
  if (error) throw error;
  return data as Project;
}

export async function deleteProject(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('projects').delete().eq('id', id);
  if (error) throw error;
}
