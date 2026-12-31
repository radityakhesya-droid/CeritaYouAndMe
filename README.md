# CeritaYouAndMe

Ruang baca dan tulis berbasis React, Vite, TypeScript, Tailwind CSS, GSAP, Lenis, dan Framer Motion.

## Menjalankan lokal

1. Jalankan `npm install`.
2. Jalankan `npm run dev`.
3. Tanpa konfigurasi Supabase, cerita disimpan di browser melalui localStorage.

## Database

Skema dan enam cerita contoh tersedia di `supabase/schema.sql`. Salin `.env.example` menjadi `.env.local` dan isi URL proyek serta anon key Supabase. Jalankan migrasi pada proyek yang dituju sebelum memakai mode database.

Integrasi ini belum menyediakan autentikasi atau kepemilikan cerita. Jangan gunakan mode CRUD bersama untuk data produksi sebelum akses pengguna dan kebijakan database ditetapkan oleh pengelola proyek.

## Build dan Vercel

Jalankan `npm run build` untuk menghasilkan `dist`. Vercel dapat menggunakan preset Vite dengan output `dist`. Setel kedua variabel Vite pada proyek sebelum membangun. Rewrite pada `vercel.json` mendukung URL halaman baca dan tulis.

Foto berasal dari Unsplash melalui URL gambar. Preferensi bookmark dan like disimpan pada browser.
