create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  excerpt text,
  content text not null,
  author_name text not null,
  category text not null check (category in ('Artikel', 'Blog', 'Cerita', 'Catatan')),
  cover_image text not null,
  likes_count integer not null default 0,
  read_time integer not null default 3,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.stories (title, slug, excerpt, content, author_name, category, cover_image, read_time, created_at)
values
('Menulis Pelan-Pelan, Menemukan Diri Sendiri', 'menulis-pelan-pelan', 'Tentang halaman kosong, secangkir kopi, dan keberanian untuk memulai.', 'Ada hari ketika kata-kata terasa sulit ditemukan. Saya belajar memulai dengan satu kalimat sederhana, lalu membiarkan pikiran mengalir tanpa perlu buru-buru.', 'Nadia Prameswari', 'Artikel', 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=1600&q=85', 2, '2026-06-20T09:00:00Z'),
('Di Antara Rak Buku dan Waktu', 'di-antara-rak-buku', 'Sebuah pertemuan tak terduga di toko buku kecil di ujung kota.', 'Toko itu selalu berbau kertas tua. Sore itu, di antara rak yang sempit, seseorang bertanya tentang buku yang sedang kubaca.', 'Raka Mahendra', 'Cerita', 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1200&q=85', 3, '2026-06-19T09:00:00Z'),
('Ritual Pagi Sebelum Kota Terbangun', 'ritual-pagi', 'Menikmati pagi yang tenang lewat kebiasaan-kebiasaan kecil.', 'Sebelum suara kendaraan memenuhi jalan, aku membuka jendela dan menyeduh kopi. Pagi ini langit berwarna pucat, dan itu sudah cukup.', 'Alya Putri', 'Catatan', 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1200&q=85', 4, '2026-06-18T09:00:00Z'),
('Kopi, Hujan, dan Percakapan Lama', 'kopi-dan-hujan', 'Menemukan kembali cerita lama di meja pojok kedai langganan.', 'Hujan turun tepat ketika kami memesan kopi. Obrolan yang sempat terputus bertahun-tahun lalu akhirnya menemukan kelanjutannya.', 'Dimas Arjuna', 'Blog', 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=1200&q=85', 2, '2026-06-17T09:00:00Z'),
('Jalan Pulang Lewat Bukit', 'jalan-pulang', 'Perjalanan singkat yang mengubah cara memandang rumah.', 'Kami memilih jalan memutar melewati bukit. Di kejauhan, matahari turun perlahan dan lampu rumah mulai menyala.', 'Maya Larasati', 'Cerita', 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=1200&q=85', 3, '2026-06-16T09:00:00Z'),
('Menyimpan Hari dalam Jurnal', 'menyimpan-hari', 'Cara sederhana membangun kebiasaan mencatat setiap hari.', 'Mulailah dengan lima menit. Tulis satu hal yang kamu ingat, satu hal yang kamu rasakan, dan satu hal yang ingin kamu lakukan besok.', 'Intan Safira', 'Artikel', 'https://images.unsplash.com/photo-1517842645767-c639042777db?w=1200&q=85', 4, '2026-06-15T09:00:00Z')
on conflict (slug) do nothing;
