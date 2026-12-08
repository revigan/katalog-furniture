# Panduan Setup PocketBase — Katalog Furniture

## Opsi A: Otomatis via Script (Direkomendasikan)
1. Pastikan PocketBase berjalan (misalnya di `http://127.0.0.1:8090`) dan Anda sudah membuat akun Superuser di `/_/`.
2. Jalankan perintah berikut di root project `katalog-furniture`:

```powershell
$env:PB_SUPERUSER_EMAIL="email_superuser_anda"
$env:PB_SUPERUSER_PASSWORD="password_superuser_anda"
node scripts/setup-pocketbase.mjs --seed
```

Script ini akan otomatis:
- Menambahkan field `name` dan `role` (`admin`) pada collection `users` serta mengatur API Rules-nya.
- Membuat collection `categories`, `products`, dan `settings` beserta relasi dan API Rules keamanan.
- Mendaftarkan akun admin di collection `users` (`role = "admin"`) untuk login ke `/admin/login`.
- Mengisi data awal (`--seed`) berupa pengaturan website, 6 kategori, dan 6 produk contoh.

## Opsi B: Import Manual via PocketBase Admin UI
1. Buka `http://127.0.0.1:8090/_/`.
2. Masuk ke **Settings -> Import collections**.
3. Upload atau tempel isi file `pocketbase/pb_schema.json`.
4. Edit collection `users` untuk menambahkan field `name` (text) dan `role` (select: `admin`), lalu buat user admin pada collection `users`.
