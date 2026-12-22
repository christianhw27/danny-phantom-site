# goBlog — Danny's Palace (Vue 3 + Vite + Supabase + Cloudinary)

> Live link: [bit.ly/dannyceha](https://bit.ly/dannyceha)

Blog pribadi bertema Persona 5 yang sudah dirombak penuh dari Astro + Keystatic ke **Vue 3 + Vite**, dengan **Supabase** (PostgreSQL + Auth + RLS) sebagai backend dan **Cloudinary** untuk upload/hosting gambar.

## Fitur

- **Halaman Publik**:
  - `/` — Beranda + slideshow *Confidants & Memories*
  - `/about` — Profil *Confidant* (data diri, star abilities, backstory Markdown)
  - `/blog` — Daftar *Mission Logs* dengan pencarian, filter kategori, dan pagination
  - `/blog/:slug` — Detail artikel Markdown (aman via DOMPurify) + blok `PhotoScroller`
  - `/category/:category` — Filter tulisan berdasarkan kategori
  - `/gallery` & `/gallery/:slug` — *Evidence Room* & kartu Polaroid bolak-balik
  - `/contact` — *Calling Card* (langsung masuk ke inbox Supabase + opsi buka Gmail)
- **Admin Hideout (`/admin`)**:
  - Dilindungi Supabase Auth + allowlist `public.admin_users`
  - CRUD **Mission Logs** (Markdown editor, live preview, upload cover & gambar inline, sisipkan `PhotoScroller`)
  - CRUD **Archives / Gallery** (folder & upload foto Polaroid satu-satu atau massal)
  - Kelola **Memories Slideshow** beranda
  - Edit profil **About / Confidant**
  - Baca / tandai / hapus pesan **Calling Card Inbox**

## Setup Lokal

1. Install dependencies:
   ```bash
   npm install
   ```

2. Salin `.env.example` menjadi `.env`:
   ```bash
   cp .env.example .env
   ```

3. Isi environment variables:
   - `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY` (dari Supabase Project Settings → API)
   - `VITE_CLOUDINARY_CLOUD_NAME` & `VITE_CLOUDINARY_UPLOAD_PRESET` (Unsigned upload preset dari Cloudinary Settings → Upload)
   - **Penting:** jangan pernah menaruh `CLOUDINARY_API_SECRET` di variable `VITE_*`.

4. Jalankan server dev:
   ```bash
   npm run dev
   ```

> Tanpa `.env`, halaman publik tetap bisa berjalan menggunakan data fallback lokal di `src/data/fallback.ts` sehingga tampilan bisa langsung dicek.

## Setup Supabase

1. Buat project baru di [Supabase](https://supabase.com).
2. Buka **SQL Editor**, lalu jalankan isi file [supabase/schema.sql](supabase/schema.sql).
3. *(Opsional)* Jalankan isi file [supabase/seed.sql](supabase/seed.sql) untuk mengisi data awal migrasi dari blog lama.
4. Buat akun admin di **Authentication → Users → Add user** (email + password).
5. Daftarkan user tersebut ke tabel `public.admin_users` lewat SQL Editor:
   ```sql
   insert into public.admin_users (user_id, email)
   select id, email from auth.users where email = 'email-kamu@domain.com'
   on conflict (user_id) do nothing;
   ```
6. **Rekomendasi keamanan:** matikan *Allow new users to sign up* di **Authentication → Providers → Email**.

## Setup Cloudinary

1. Buat akun di [Cloudinary](https://cloudinary.com).
2. Buka **Settings → Upload → Upload presets → Add upload preset**.
3. Ubah **Signing Mode** ke **Unsigned**, atur folder default (mis. `goblog`), lalu simpan.
4. Masukkan `Cloud Name` dan nama `Upload Preset` tersebut ke `.env`.

## Deploy ke Vercel

1. Tambahkan keempat variable `VITE_*` di **Vercel Project Settings → Environment Variables**.
2. Framework preset: **Vite** (`npm run build`, output `dist`).
3. File `vercel.json` sudah dikonfigurasi untuk SPA rewrite agar refresh di route seperti `/blog/...` dan `/admin` tidak 404.

## Catatan

- Endpoint RSS (`/rss.xml`) bawaan Astro tidak otomatis ada di SPA Vite; kalau dibutuhkan lagi bisa dibuat sebagai Vercel Serverless Function.
- Hapus gambar di `/admin` hanya menghapus referensi URL di Supabase (penghapusan file fisik di Cloudinary butuh backend signed request agar `API_SECRET` tetap aman).
