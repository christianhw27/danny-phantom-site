import type { AboutProfile, Gallery, GalleryItem, MemoryItem, Post, Project } from '@/types/models';

export const fallbackAbout: AboutProfile = {
  id: 1,
  codename: 'Cehaa',
  real_name: 'Danny Christian Hermawan',
  arcana: 'The Fool',
  level: '21 (Student)',
  location: 'Ngawi, Indonesia',
  hero_image: 'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914655/goblog/image/self1.webp',
  abilities: [
    { name: 'Knowledge', level: 4 },
    { name: 'Guts', level: 3 },
    { name: 'Charm', level: 4 },
    { name: 'Kindness', level: 5 },
    { name: 'Proficiency', level: 3 },
  ],
  backstory: `# Salam Kenal !
Halo, aku Danny Christian. Pemuda asal Ngawi yang kebetulan suka main _game_ dan nonton buat ngisi waktu. Sedang menikmati hidup dengan cara makan dan pacaran.
Menerima ucapan dan kado pada tanggal 27 Agustus.

Kecil dan dibesarkan di kota Ngawi, sebuah kota kecil yang ada di ujung timur jawa timur.

Aku mengambil jurusan Informatika di **Universitas Negeri Surabaya**, kampusnya memang bukan yang aku inginkan tapi jurusannya sudah menjadi keinginanku dari lama.

kenapa?

Blog ini adalah salah satu alasan kenapa aku pingin masuk jurusan informatika, aku pingin bisa buat aplikasi yang bisa aku sesuaikan semauku sendiri, jadi bukan tamplate gitu. Dan doakan bisa lulus tepat waktu, AMINNN.

Suka banget main game tapi bukan game mobile yang kompetitif, melainkan game _PC_ yang punya cerita dan dunia bagus. Salah satunya __Persona__ yang jadi ide dasar pembuatan blog ini. Bagiku game kompetitif itu gak bisa dibikin nyantai karena orientasinya adalah Kemenangan, _Victory_, _Winner_. Sedangkan game-game seperti _RDR2_, Seri _Assassin's Creed_, atau Seri _Final Fantasy_, Fokusnya adalah cerita dan eksplorasi serta reward setiap misi. tidak ada kalah atau menang, tapi TAMAT.

Aku juga suka nonton, terutama series atau film detektif dan terutamanya lagi __Sherlock Holmes__. Jujur seneng banget kalo ada series atau film lain yang mengusung tema misteri dengan karakter detektif jenius. Aku juga suka Anime, dulu pernah yang namanya nonton anime dari pagi ke pagi, tapi itu waktu sekolah. Kalau ditanya animee favoritku apa, mungkin __Violet Evergarden__, sebuah anime yang isinya bawang semua dari awal sampai akhir.

Silahkan berkeliling blog ini, baca-baca apa kek, atau nyari inspirasi, atau kirimin aku email gitu. Tapi jangan macem macem karena blog ini diawasi oleh CCTV.`,
};

export const fallbackMemories: MemoryItem[] = [
  'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914642/goblog/image/memories/1712200054182.webp',
  'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914643/goblog/image/memories/IMG-20260106-WA0053.webp',
  'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914644/goblog/image/memories/IMG-20260125-WA0043.webp',
  'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914644/goblog/image/memories/IMG-20260126-WA0058.webp',
  'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914644/goblog/image/memories/IMG_0019_20251231_110426.webp',
  'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914644/goblog/image/memories/IMG_20230904_20384786.jpg',
  'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914645/goblog/image/memories/IMG_20251214_181018544_HDR.webp',
  'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914646/goblog/image/memories/Polish_20250226_082820436.webp',
  'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914647/goblog/image/memories/Polish_20250718_170448116.webp',
  'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914648/goblog/image/memories/Polish_20250916_031728773.webp',
  'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914647/goblog/image/memories/Polish_20251119_220607136.webp',
  'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914649/goblog/image/memories/VID01924.webp',
].map((image_url, idx) => ({
  id: `fallback-mem-${idx}`,
  image_url,
  caption: `LOG_${idx + 1}`,
  sort_order: idx + 1,
}));

export const fallbackPosts: Post[] = [
  {
    id: 'fallback-post-3',
    slug: 'sebelum-kuliah-2',
    title: 'Lika-Liku Sebelum Kuliah #2',
    pub_date: '2026-02-20',
    description: 'Perjalanan sebelum SNBT',
    author: 'Danny Christian',
    cover_image: 'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914660/goblog/images/blog/sebelumkuliah2/cover.webp',
    tags: ['Pengalaman', 'cerita', 'awal'],
    category: 'Pengalaman',
    is_published: true,
    content: `Mengetahui peluangku untuk masuk PTN semakin kecil, aku mulai berpikir untuk masuk PTS aja, dan PTS yang langsung terbesit dipikiranku saat itu adalah Telkom University.
gak tanggung-tanggung aku langsung daftar tiga kali, 2 kali _JPA (Jalur Prestasi Akademik)_ pakai rapor dan 1 kali jalur beasiswa pakai tes.

Yang pakai rapor kan cuma isi biodata, setor nilai, dan bayar biaya pendaftaran, btw biaya pendaftarannya lumayan bjir, mana ini 3 kali. Nah yang jalur tes sendiri aku cukup pesimis bisa untuk mengerjakan dengan baik karena aturannya banyak banget, jadi aku minta tolong Bima untuk bantuin aku ngerjain ini, oiya Bima saat itu udah lolos SNBP dan diterima di Sains Data UNESA.

\`\`\`scroller
[
  { "src": "https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914658/goblog/images/blog/sebelumkuliah2/contekan.webp", "alt": "nyontek bjir", "caption": "jadi gini posisi laptopnya, yang depan buat ngerjain, yang ada webcamnya ini buat nyontek" },
  { "src": "https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914659/goblog/images/blog/sebelumkuliah2/seleksi1.webp", "alt": "seleksi 1", "caption": "Pilihan jalur rapot yang pertama" },
  { "src": "https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914660/goblog/images/blog/sebelumkuliah2/seleksi3.webp", "alt": "seleksi 3", "caption": "ini yang kedua" },
  { "src": "https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914660/goblog/images/blog/sebelumkuliah2/seleksi2.webp", "alt": "seleksi 2", "caption": "terus ini yang tes" }
]
\`\`\`

Tibalah saatnya, hari yang menentukan takdirku, 13 Juni 2024, pengumuman SNBT.

\`\`\`scroller
[
  { "src": "https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914658/goblog/images/blog/sebelumkuliah2/hasil.webp", "alt": "asoy", "caption": "Meskipun pilihan 3 tapi saya bersyukurrr" },
  { "src": "https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914658/goblog/images/blog/sebelumkuliah2/konfirmasi.webp", "alt": "konfirmasi", "caption": "langsung konfirmasi, follow IG prodi dll." }
]
\`\`\`

Bulan depannya, aku ke Surabaya buat nyari kos, mungkin akan aku ceritakan tentang lika-liku mencari kos di cerita pengalaman berikutnya.`,
  },
  {
    id: 'fallback-post-2',
    slug: 'sebelum-kuliah-1',
    title: 'Lika-Liku Sebelum Kuliah #1',
    pub_date: '2026-02-19',
    description: 'Perjalanan Sebelum SNBP',
    author: 'Danny Christian',
    cover_image: 'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914654/goblog/images/blog/sebelumkuliah1/sebelumkuliah-3.webp',
    tags: ['Pengalaman', 'cerita', 'awal'],
    category: 'Pengalaman',
    is_published: true,
    content: `Kuliah adalah keputusan besar yang pertama kalinya aku ambil di hidupku, banyak sekali lika likunya sebelum akhirnya aku ditempatkan di Universitas dan Jurusan ku saat ini.

Waktu kelas 12 SMA, aku bukan orang yang sudah memiliki pandangan jauh tentang _“Masa Depan”_, bahkan metode pendaftaran PTN seperti SNBP dan SNBT aku baru tahu di kelas 12.

\`\`\`scroller
[
  { "src": "https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914657/goblog/images/blog/sebelumkuliah1/sebelumkuliah-4.webp", "alt": "with bima", "caption": "Foto bareng bima pakai almet impian" },
  { "src": "https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914654/goblog/images/blog/sebelumkuliah1/sebelumkuliah-2.webp", "alt": "rasionalisasi nilai", "caption": "Rasionalisasi nilai rapor untuk SNBP" }
]
\`\`\`

Saat Pengumuman tiba, jam 3 sore kalau aku ga salah inget, posisiku ada dirumah. Yap aku dapat __MERAH__.

\`\`\`scroller
[
  { "src": "https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914654/goblog/images/blog/sebelumkuliah1/sebelumkuliah-1.webp", "alt": "red", "caption": "warna merah warna cinta" },
  { "src": "https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914656/goblog/images/blog/sebelumkuliah1/sebelumkuliah-5.webp", "alt": "red", "caption": "ancen SNBP asu" }
]
\`\`\``,
  },
  {
    id: 'fallback-post-1',
    slug: 'hello-world',
    title: 'Tes-tes satu dua tiga dicoba...',
    pub_date: '2026-02-18',
    description: 'Mencoba menjadi developer sekaligus penulis.',
    author: 'Danny Christian',
    cover_image: 'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914657/goblog/images/blog/pertama/pertama.webp',
    tags: ['koding', 'cerita', 'awal'],
    category: 'Random Talks',
    is_published: true,
    content: `# Akhirnya Punya Blog Sendiri!
tidak banyak yang mau aku sampaikan disni, karena latar belakangku udah aku jelaskan di bagian About, makanya baca kalo belum.

Blog ini dibuat seharian penuh dari pagi tanggal 17 februari hingga 18 februari pagi dan akan terus dikembangkan. Yang terpenting blog ini berjalan dengan baik dan lancar.

Kedepannya mungkin aku bakal menulis tentang hal hal yang pernah atau sedang aku alami, tentang game atau film, atau hal-hal ga jelas lainnya.

Kalau ada saran, pendapat, atau _"bang, bagi source code blognya"_ atau _"bang , blognya ngebugg"_ , bisa send a Calling Card atau DM instagram saya yah kawan-kawan.`,
  },
];

export const fallbackGalleries: Gallery[] = [
  {
    id: 'fallback-gallery-1',
    slug: 'high-school',
    title: 'Target: High School Era',
    description:
      'Daftar subjek yang terlibat selama operasi di masa putih abu-abu. Bukti-bukti di bawah ini bersifat sangat rahasia!',
    cover_image: 'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914663/goblog/images/gallery/SMA/cover.webp',
    stamp: 'CONFIDENTIAL',
    sort_order: 1,
  },
];

export const fallbackGalleryItems: Record<string, GalleryItem[]> = {
  'fallback-gallery-1': [
    { src: 'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914674/goblog/images/gallery/SMA/start.webp', alt: 'awal', caption: 'Foto bareng sekelas pertama', description: 'first time ketemu temen-temen baru tapi semuanya pada offcam njir' },
    { src: 'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914664/goblog/images/gallery/SMA/goks.webp', alt: 'bimset', caption: 'jadi ceritanya abis dapet jaket kelas baru', description: 'foto sama bima, mengharapkkan deskripsi apa anda?' },
    { src: 'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914661/goblog/images/gallery/SMA/bali1.jpg', alt: 'foto di bali', caption: 'Nak Baliiii', description: 'Jujur iki panas rek, terik banget' },
    { src: 'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914661/goblog/images/gallery/SMA/bedak.webp', alt: 'foto bedak', caption: 'Yang kalah di bedak i', description: 'Kalah kabeh, jir lah, bedak kabeh' },
    { src: 'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914663/goblog/images/gallery/SMA/boys.webp', alt: 'Lanangan', caption: 'Lanangan kelas', description: 'abis foto buku tahunan sekolah, terus foto sendiri' },
    { src: 'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914662/goblog/images/gallery/SMA/boat.webp', alt: 'foto cover', caption: 'Bedugul Bali', description: 'The real membeli sebuah kenangan' },
    { src: 'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914664/goblog/images/gallery/SMA/end.webp', alt: 'foto akhir', caption: 'Foto bareng terakhir', description: 'Graduation' },
    { src: 'https://res.cloudinary.com/uqnmczjm/image/upload/f_auto,q_auto/v1797914667/goblog/images/gallery/SMA/jamus.jpg', alt: 'foto jamus', caption: 'Trip sekelas ke Jamus', description: 'Sebelum njungkel nakk teh teh' },
  ].map((item, idx) => ({
    id: `fallback-gitem-${idx}`,
    gallery_id: 'fallback-gallery-1',
    image_url: item.src,
    alt: item.alt,
    caption: item.caption,
    description: item.description,
    sort_order: idx + 1,
  })),
};

export const fallbackProjects: Project[] = [
  {
    id: 'fallback-project-1',
    slug: 'dannys-palace',
    title: "Danny's Palace (goBlog)",
    summary:
      'Blog pribadi & ruang arsip bertema Persona 5 yang dibangun dari nol dengan Vue 3, Vite, Supabase, dan Cloudinary.',
    description:
      'Website personal sekaligus eksperimen art-style & motion terinspirasi Persona 5. Dilengkapi halaman Admin Hideout, kompresi gambar client-side sebelum upload ke Cloudinary, sistem transisi acak shuffle-bag, reading mode editorial, dan papan investigasi polaroid interaktif.',
    cover_image: 'https://placehold.co/960x600/0c1733/FFD400/png?text=DANNY%27S+PALACE',
    tech_stack: ['Vue 3', 'TypeScript', 'Tailwind v4', 'Supabase', 'Cloudinary'],
    repo_url: '',
    live_url: '/',
    status: 'IN PROGRESS',
    featured: true,
    sort_order: 1,
  },
];
