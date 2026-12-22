-- =====================================================================
-- Optional Seed Data: Migrated from original Astro Markdown/MDX content
-- Run AFTER schema.sql in Supabase SQL Editor.
-- Tip: Re-upload images to Cloudinary later via /admin and replace URLs!
-- =====================================================================

-- 1. About Profile
insert into public.about_profile (
  id, codename, real_name, arcana, level, location, hero_image, abilities, backstory
) values (
  1,
  'Cehaa',
  'Danny Christian Hermawan',
  'The Fool',
  '21 (Student)',
  'Ngawi, Indonesia',
  'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914655/goblog/image/self1.webp',
  '[
    {"name": "Knowledge", "level": 4},
    {"name": "Guts", "level": 3},
    {"name": "Charm", "level": 4},
    {"name": "Kindness", "level": 5},
    {"name": "Proficiency", "level": 3}
  ]'::jsonb,
  $md$# Salam Kenal !
Halo, aku Danny Christian. Pemuda asal Ngawi yang kebetulan suka main _game_ dan nonton buat ngisi waktu. Sedang menikmati hidup dengan cara makan dan pacaran.
Menerima ucapan dan kado pada tanggal 27 Agustus.

Kecil dan dibesarkan di kota Ngawi, sebuah kota kecil yang ada di ujung timur jawa timur.

Aku mengambil jurusan Informatika di **Universitas Negeri Surabaya**, kampusnya memang bukan yang aku inginkan tapi jurusannya sudah menjadi keinginanku dari lama.

kenapa?

Blog ini adalah salah satu alasan kenapa aku pingin masuk jurusan informatika, aku pingin bisa buat aplikasi yang bisa aku sesuaikan semauku sendiri, jadi bukan tamplate gitu. Dan doakan bisa lulus tepat waktu, AMINNN.

Suka banget main game tapi bukan game mobile yang kompetitif, melainkan game _PC_ yang punya cerita dan dunia bagus. Salah satunya __Persona__ yang jadi ide dasar pembuatan blog ini. Bagiku game kompetitif itu gak bisa dibikin nyantai karena orientasinya adalah Kemenangan, _Victory_, _Winner_. Sedangkan game-game seperti _RDR2_, Seri _Assassin's Creed_, atau Seri _Final Fantasy_, Fokusnya adalah cerita dan eksplorasi serta reward setiap misi. tidak ada kalah atau menang, tapi TAMAT.

Aku juga suka nonton, terutama series atau film detektif dan terutamanya lagi __Sherlock Holmes__. Jujur seneng banget kalo ada series atau film lain yang mengusung tema misteri dengan karakter detektif jenius. Aku juga suka Anime, dulu pernah yang namanya nonton anime dari pagi ke pagi, tapi itu waktu sekolah. Kalau ditanya animee favoritku apa, mungkin __Violet Evergarden__, sebuah anime yang isinya bawang semua dari awal sampai akhir.

Silahkan berkeliling blog ini, baca-baca apa kek, atau nyari inspirasi, atau kirimin aku email gitu. Tapi jangan macem macem karena blog ini diawasi oleh CCTV.$md$
)
on conflict (id) do nothing;

-- 2. Blog Posts
insert into public.posts (
  slug, title, description, content, author, category, tags, cover_image, pub_date, is_published
) values
(
  'hello-world',
  'Tes-tes satu dua tiga dicoba...',
  'Mencoba menjadi developer sekaligus penulis.',
  $md$# Akhirnya Punya Blog Sendiri!
tidak banyak yang mau aku sampaikan disni, karena latar belakangku udah aku jelaskan di bagian About, makanya baca kalo belum.

Blog ini dibuat seharian penuh dari pagi tanggal 17 februari hingga 18 februari pagi dan akan terus dikembangkan. Tentu saja saya tidak sendiri, ada gemini pro yang membantu saya xixixxi...ekhm tapi tidak 100% pake ai, 70% mungkin hihihi. Yang terpenting blog ini berjalan dengan baik dan lancar.

Kedepannya mungkin aku bakal menulis tentang hal hal yang pernah atau sedang aku alami, tentang game atau film, atau hal-hal ga jelas lainnya. mohon maaf kalau penulisan atau pemilihan kata ngawur karena INI BLOG SAYA SUKA-SUKA SAYA LAHH...kedepannya akan lebih banyak omongan ngawur lagi kok.

Kalau ada saran, pendapat, atau _"bang, bagi source code blognya"_ atau _"bang , blognya ngebugg"_ , bisa send a Calling Card atau DM instagram saya yah kawan-kawan.$md$,
  'Danny Christian',
  'Random Talks',
  array['koding', 'cerita', 'awal'],
  'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914657/goblog/images/blog/pertama/pertama.webp',
  '2026-02-18',
  true
),
(
  'sebelum-kuliah-1',
  'Lika-Liku Sebelum Kuliah #1',
  'Perjalanan Sebelum SNBP',
  $md$Kuliah adalah keputusan besar yang pertama kalinya aku ambil di hidupku, banyak sekali lika likunya sebelum akhirnya aku ditempatkan di Universitas dan Jurusan ku saat ini.

Waktu kelas 12 SMA, aku bukan orang yang sudah memiliki pandangan jauh tentang _"Masa Depan"_, bahkan metode pendaftaran PTN seperti SNBP dan SNBT aku baru tahu di kelas 12.

Hingga suatu hari, waktu aku datang ke SD untuk sekedar berkunjung dan berkumpul dengan teman teman lama, guru SD ku saat itu, Pak Heri, tiba-tiba menanyakan terkait jurusan apa yang mau aku ambil.

_"Dan, kamu mau ambil jurusan apa? mamah mu loh sampe bilang ke aku, suruh nanyain kamu maunya kuliah dimana-ambil apa"_

Bulan Januari aku baru mulai riset-riset, dibantu temanku sebangku, Bima. Pilihanku saat itu adalah Informatika dan Sistem Informasi, UPNVJT.

```scroller
[
  { "src": "https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914657/goblog/images/blog/sebelumkuliah1/sebelumkuliah-4.webp", "alt": "with bima", "caption": "Foto bareng bima pakai almet impian" },
  { "src": "https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914654/goblog/images/blog/sebelumkuliah1/sebelumkuliah-2.webp", "alt": "rasionalisasi nilai", "caption": "Rasionalisasi nilai rapor untuk SNBP" }
]
```

Saat Pengumuman tiba, jam 3 sore, posisiku ada dirumah. Waktu membuka hasil pengumuman: Yap aku dapat __MERAH__.

```scroller
[
  { "src": "https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914654/goblog/images/blog/sebelumkuliah1/sebelumkuliah-1.webp", "alt": "red", "caption": "warna merah warna cinta" },
  { "src": "https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914656/goblog/images/blog/sebelumkuliah1/sebelumkuliah-5.webp", "alt": "red", "caption": "ancen SNBP asu" }
]
```$md$,
  'Danny Christian',
  'Pengalaman',
  array['Pengalaman', 'cerita', 'awal'],
  'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914654/goblog/images/blog/sebelumkuliah1/sebelumkuliah-3.webp',
  '2026-02-19',
  true
),
(
  'sebelum-kuliah-2',
  'Lika-Liku Sebelum Kuliah #2',
  'Perjalanan sebelum SNBT',
  $md$Mengetahui peluangku untuk masuk PTN semakin kecil, aku mulai berpikir untuk masuk PTS aja, dan PTS yang langsung terbesit dipikiranku saat itu adalah Telkom University.

Gak tanggung-tanggung aku langsung daftar tiga kali, 2 kali _JPA (Jalur Prestasi Akademik)_ pakai rapor dan 1 kali jalur beasiswa pakai tes.

```scroller
[
  { "src": "https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914658/goblog/images/blog/sebelumkuliah2/contekan.webp", "alt": "nyontek bjir", "caption": "jadi gini posisi laptopnya, yang depan buat ngerjain, yang ada webcamnya ini buat nyontek" },
  { "src": "https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914659/goblog/images/blog/sebelumkuliah2/seleksi1.webp", "alt": "seleksi 1", "caption": "Pilihan jalur rapot yang pertama" },
  { "src": "https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914660/goblog/images/blog/sebelumkuliah2/seleksi3.webp", "alt": "seleksi 3", "caption": "ini yang kedua" },
  { "src": "https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914660/goblog/images/blog/sebelumkuliah2/seleksi2.webp", "alt": "seleksi 2", "caption": "terus ini yang tes" }
]
```

Tibalah saatnya, hari yang menentukan takdirku, 13 Juni 2024, pengumuman SNBT. Diterima di D4 Manajemen Informatika UNESA!

```scroller
[
  { "src": "https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914658/goblog/images/blog/sebelumkuliah2/hasil.webp", "alt": "asoy", "caption": "Meskipun pilihan 3 tapi saya bersyukurrr" },
  { "src": "https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914658/goblog/images/blog/sebelumkuliah2/konfirmasi.webp", "alt": "konfirmasi", "caption": "langsung konfirmasi, follow IG prodi dll." }
]
```

Bulan depannya, aku ke Surabaya buat nyari kos, mungkin akan aku ceritakan di pengalaman berikutnya.

```scroller
[
  { "src": "https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914659/goblog/images/blog/sebelumkuliah2/pertama1.webp", "alt": "unesa", "caption": "First time ndelok Unesa Liwet" },
  { "src": "https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914659/goblog/images/blog/sebelumkuliah2/pertama2.webp", "alt": "ktt", "caption": "First time jugak sih ndelok ktt" },
  { "src": "https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914656/goblog/images/blog/sebelumkuliah2/asoy.webp", "alt": "asoy", "caption": "SNBT sangat asoy, fakyu SNBP" }
]
```$md$,
  'Danny Christian',
  'Pengalaman',
  array['Pengalaman', 'cerita', 'awal'],
  'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914660/goblog/images/blog/sebelumkuliah2/cover.webp',
  '2026-02-20',
  true
)
on conflict (slug) do nothing;

-- 3. Gallery + sample Polaroid items
with g as (
  insert into public.galleries (slug, title, description, cover_image, stamp, sort_order)
  values (
    'high-school',
    'Target: High School Era',
    'Daftar subjek yang terlibat selama operasi di masa putih abu-abu. Bukti-bukti di bawah ini bersifat sangat rahasia!',
    'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914663/goblog/images/gallery/SMA/cover.webp',
    'CONFIDENTIAL',
    1
  )
  on conflict (slug) do update set title = excluded.title
  returning id
)
insert into public.gallery_items (gallery_id, image_url, alt, caption, description, sort_order)
select g.id, v.image_url, v.alt, v.caption, v.description, v.sort_order
from g
cross join (values
  ('https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914674/goblog/images/gallery/SMA/start.webp', 'awal', 'Foto bareng sekelas pertama', 'first time ketemu temen-temen baru tapi semuanya pada offcam njir', 1),
  ('https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914664/goblog/images/gallery/SMA/goks.webp', 'bimset', 'jadi ceritanya abis dapet jaket kelas baru', 'foto sama bima, mengharapkkan deskripsi apa anda?', 2),
  ('https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914661/goblog/images/gallery/SMA/bali1.jpg', 'foto di bali', 'Nak Baliiii', 'Jujur iki panas rek, terik banget', 3),
  ('https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914661/goblog/images/gallery/SMA/bedak.webp', 'foto bedak', 'Yang kalah di bedak i', 'Kalah kabeh, jir lah, bedak kabeh', 4),
  ('https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914663/goblog/images/gallery/SMA/boys.webp', 'Lanangan', 'Lanangan kelas', 'abis foto buku tahunan sekolah, terus foto sendiri', 5),
  ('https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914662/goblog/images/gallery/SMA/boat.webp', 'foto cover', 'Bedugul Bali', 'The real membeli sebuah kenangan', 6),
  ('https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914664/goblog/images/gallery/SMA/end.webp', 'foto akhir', 'Foto bareng terakhir', 'Graduation', 7),
  ('https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914667/goblog/images/gallery/SMA/jamus.jpg', 'foto jamus', 'Trip sekelas ke Jamus', 'Sebelum njungkel nakk teh teh', 8)
) as v(image_url, alt, caption, description, sort_order)
where not exists (select 1 from public.gallery_items where gallery_id = g.id);

-- 4. Home Memories Slideshow
insert into public.memories (image_url, caption, sort_order)
select v.image_url, v.caption, v.sort_order
from (values
  ('https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914642/goblog/image/memories/1712200054182.webp', 'Memory 1', 1),
  ('https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914643/goblog/image/memories/IMG-20260106-WA0053.webp', 'Memory 2', 2),
  ('https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914644/goblog/image/memories/IMG-20260125-WA0043.webp', 'Memory 3', 3),
  ('https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914644/goblog/image/memories/IMG-20260126-WA0058.webp', 'Memory 4', 4),
  ('https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914644/goblog/image/memories/IMG_0019_20251231_110426.webp', 'Memory 5', 5),
  ('https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914644/goblog/image/memories/IMG_20230904_20384786.jpg', 'Memory 6', 6),
  ('https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914645/goblog/image/memories/IMG_20251214_181018544_HDR.webp', 'Memory 7', 7),
  ('https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914646/goblog/image/memories/Polish_20250226_082820436.webp', 'Memory 8', 8),
  ('https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914647/goblog/image/memories/Polish_20250718_170448116.webp', 'Memory 9', 9),
  ('https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914648/goblog/image/memories/Polish_20250916_031728773.webp', 'Memory 10', 10),
  ('https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914647/goblog/image/memories/Polish_20251119_220607136.webp', 'Memory 11', 11),
  ('https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914649/goblog/image/memories/VID01924.webp', 'Memory 12', 12)
) as v(image_url, caption, sort_order)
where not exists (select 1 from public.memories);
