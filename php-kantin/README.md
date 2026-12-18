# Kantin Abil (Versi PHP, HTML, CSS & JS)

Aplikasi web kantin kampus sederhana menggunakan PHP 8+, HTML5, CSS3, dan JavaScript murni.

## Struktur Berkas

- `index.php` — Halaman utama mahasiswa (katalog menu, filter, keranjang, checkout, lacak pesanan).
- `admin.php` — Panel pengelola kantin dengan login sesi (ubah status pesanan, tambah/hapus menu).
- `api.php` — Endpoint JSON untuk mengambil menu, membuat pesanan, dan melacak kode pesanan.
- `config.php` — Pengaturan penyimpanan (`json` atau `mysql`), sesi, dan perlindungan CSRF.
- `database.sql` — Skema tabel MySQL beserta data menu awal.
- `style.css` — Gaya tampilan responsif tanpa framework eksternal.
- `script.js` — Interaksi keranjang (`localStorage`), pencarian, filter, dan panggilan `fetch`.

## Cara Menjalankan (Langsung Jalan dengan JSON)

1. Ekstrak seluruh berkas ke folder server lokal:
   - **XAMPP**: `C:\xampp\htdocs\kantin-selasar`
   - **Laragon**: `C:\laragon\www\kantin-selasar`
   - **PHP Built-in Server**: jalankan `php -S localhost:8000` di dalam folder ini.
2. Buka `http://localhost/kantin-selasar` (atau `http://localhost:8000`).
3. Untuk masuk sebagai pengelola, buka `admin.php`. Pada kunjungan pertama, buat username dan kata sandi admin Anda (kata sandi disimpan aman dalam bentuk hash di `data/admin.json`).

## Opsional: Beralih ke MySQL

1. Buka phpMyAdmin dan impor berkas `database.sql`.
2. Buka `config.php`, ubah `STORAGE_MODE` dari `'json'` menjadi `'mysql'`.
3. Sesuaikan `DB_HOST`, `DB_NAME`, `DB_USER`, dan `DB_PASS` (atau atur melalui environment variable `KANTIN_DB_*`).
