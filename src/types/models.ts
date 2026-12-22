export interface Post {
  id: string;
  slug: string;
  title: string;
  description: string;
  content: string;
  author: string;
  category: string;
  tags: string[];
  cover_image: string | null;
  pub_date: string;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Gallery {
  id: string;
  slug: string;
  title: string;
  description: string;
  cover_image: string;
  stamp: string;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface GalleryItem {
  id: string;
  gallery_id: string;
  image_url: string;
  alt: string;
  caption: string;
  description: string;
  sort_order: number;
  created_at?: string;
}

export interface MemoryItem {
  id: string;
  image_url: string;
  caption: string;
  sort_order: number;
  created_at?: string;
}

export interface Ability {
  name: string;
  level: number;
}

export interface AboutProfile {
  id: number;
  codename: string;
  real_name: string;
  arcana: string;
  level: string;
  location: string;
  hero_image: string;
  abilities: Ability[];
  backstory: string;
  updated_at?: string;
}

export interface ContactMessage {
  id: string;
  codename: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface ScrollerImage {
  src: string;
  alt?: string;
  caption?: string;
}

export type ProjectStatus = 'COMPLETED' | 'IN PROGRESS' | 'ARCHIVED';

export interface Project {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  cover_image: string;
  tech_stack: string[];
  repo_url: string;
  live_url: string;
  status: ProjectStatus;
  featured: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export type ContentBlock =
  | { type: 'html'; html: string }
  | { type: 'scroller'; images: ScrollerImage[] };
