# SIFOTO

Sistem Informasi Pemesanan Jasa Fotografi. Tugas kelompok mata kuliah Rekayasa Perangkat Lunak, S1 Teknologi Informasi, Universitas Telkom.

**Link aplikasi:** https://sifoto-drab.vercel.app

## Anggota

- Sellamita Yusnur
- Shofwa Leila Karima
- Adinda Ira Natasya

## Fitur per Role

| Role | Fitur |
| --- | --- |
| Customer | Registrasi, login, lihat paket, buat pesanan, unggah bukti bayar, lihat status, lihat hasil edit |
| Admin | Konfirmasi atau tolak pesanan, validasi pembayaran |
| Fotografer | Kirim ketersediaan jadwal, lihat detail pesanan, unggah foto mentah |
| Editor | Lihat foto mentah, unggah hasil edit beserta catatan |

## Teknologi

- React (Vite), React Router, Tailwind CSS v4
- Supabase (PostgreSQL, Auth, Storage, Row Level Security)
- Vercel untuk hosting

## Cara Menjalankan

1. Clone repository ini.
2. Jalankan `npm install`.
3. Buat file `.env.local` di folder utama:

```
VITE_SUPABASE_URL=isi_url_proyek_supabase
VITE_SUPABASE_ANON_KEY=isi_publishable_key
```

4. Jalankan `npm run dev`, lalu buka http://localhost:5173.

Aplikasi membutuhkan proyek Supabase yang sudah berisi tabel, policy, dan bucket SIFOTO.

## Akun

Pendaftaran lewat aplikasi otomatis menjadi customer. Role admin, fotografer, dan editor diatur oleh pengelola database.

## Keterbatasan

- Backup harian otomatis (NFR-08) belum tersedia karena memakai Supabase paket Free.
- Konfirmasi email dinonaktifkan untuk memudahkan pengujian.