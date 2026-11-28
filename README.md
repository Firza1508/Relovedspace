# ReLovedSpace Web

Versi web ReLovedSpace (jual beli barang bekas kampus). Memakai **project Supabase yang sama**
dengan aplikasi Android, jadi akun, barang, foto, dan notifikasi tersinkron di keduanya.

Teknologi: Next.js 15 (App Router) · TypeScript · Supabase (`@supabase/ssr`)

## Instalasi dan konfigurasi lokal

```bash
npm install
npm run dev
```

Buat atau perbarui `.env.local` pada root project. Gunakan URL dan publishable key dari project Supabase yang sama dengan aplikasi Android:

```env
NEXT_PUBLIC_SUPABASE_URL=https://mgarborfxtzsersuifjl.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=isi_dengan_publishable_key
```

Jangan masukkan `service_role` key ke kode atau environment frontend. Buka `http://localhost:3000` setelah server siap.

## Build dan deploy ke Vercel

```bash
npx tsc --noEmit
npm run lint
npm run build
```

Import repository ke Vercel, lalu tambahkan hanya `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` pada Project Settings → Environment Variables untuk environment yang digunakan. Deploy dan catat domain Vercel untuk konfigurasi Supabase.

## Struktur

```
src/
├─ app/                  Halaman (routing)
│  ├─ page.tsx           Beranda: cari & filter kategori
│  ├─ produk/[id]/       Detail barang, WhatsApp, aksi pemilik
│  ├─ jual/              Pasang barang (upload foto)
│  ├─ profil/            Edit profil + barang saya
│  ├─ notifikasi/        Notifikasi realtime
│  ├─ login/  daftar/    Autentikasi
│  └─ layout.tsx, globals.css, not-found.tsx
├─ components/           Komponen UI per fitur (layout, auth, produk, profil, notifikasi, ui)
├─ services/             Akses data Supabase (produk, profile, notifikasi, storage, auth)
├─ lib/                  constants, format, validators, supabase/ (client, server, middleware)
├─ styles/               CSS terpisah: base, layout, produk, forms
├─ types/                Tipe data (Produk, Profile, Notifikasi)
└─ middleware.ts         Menyegarkan sesi & menjaga halaman privat
```

## Tabel & storage Supabase yang dipakai (sama dengan aplikasi)

| Nama | Dipakai untuk |
|---|---|
| `produk` | daftar barang (nama, harga, kategori, kondisi, foto_path, terjual, ...) |
| `profiles` | nama, whatsapp, prodi |
| `notifikasi` | notifikasi per pengguna (realtime) |
| bucket `produk-images` | foto barang, path `<user_id>/<uuid>.<ext>` |

## Pengaturan Supabase yang diperlukan

- **Authentication → URL Configuration**: set Site URL ke URL produksi, tambahkan `http://localhost:3000` dan domain Vercel ke Redirect URLs. Tambahkan URL callback yang sesuai jika domain memakai path redirect tersendiri.
- **Authentication → Providers → Email**: email confirmation perlu aktif sesuai kebijakan aplikasi. Registrasi web hanya menerima email `.ac.id` dan mengirim metadata `nama` serta `whatsapp`.
- **Storage**: bucket `produk-images` harus publik untuk membaca foto. Pertahankan format path `<user_id>/<uuid>.<ext>` dan kebijakan upload/hapus yang membatasi folder ke pengguna terautentikasi yang memiliki path tersebut.
- **RLS → `produk`**: aktifkan policy SELECT untuk role `anon` agar beranda dapat dibaca tanpa login. Policy insert/update/delete harus membatasi pemilik melalui `auth.uid() = user_id`.
- **RLS → `profiles` dan `notifikasi`**: batasi baca/tulis ke baris milik pengguna (`profiles.id` atau `notifikasi.user_id` sama dengan `auth.uid()`). Jangan mengandalkan filter aplikasi sebagai pengganti RLS.
- **Database → Publications**: pastikan tabel `notifikasi` menjadi anggota publication `supabase_realtime` agar pembaruan realtime diterima.
- Jangan mengganti nama tabel/kolom, bucket, kategori/kondisi, atau format metadata/path; aplikasi Android dan web berbagi kontrak data ini.
