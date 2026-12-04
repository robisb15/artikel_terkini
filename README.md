# Aplikasi Artikel

Proyek ini adalah monorepo dengan dua aplikasi: backend API Laravel di `laravel/` dan frontend Next.js di `nextjs/`. Next.js memuat artikel publik dan meneruskan operasi autentikasi serta pengelolaan artikel ke API Laravel.

## Prasyarat

- PHP 8.5, Composer, dan ekstensi PDO PostgreSQL untuk Laravel.
- Node.js 24 dan npm untuk Next.js.
- PostgreSQL 17 atau lebih baru untuk menjalankan Laravel tanpa Docker.
- Docker Engine dengan Docker Compose plugin, bila ingin menjalankan keduanya dalam container.

## Menjalankan tanpa Docker

### 1. Backend Laravel

```bash
cd laravel
composer install
cp .env.example .env
php artisan key:generate
```

Atur koneksi PostgreSQL di `laravel/.env` (`DB_CONNECTION=pgsql`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, dan `DB_PASSWORD`) agar sesuai dengan server PostgreSQL Anda. Setelah database tersedia, jalankan migrasi dan seeder demo:

```bash
php artisan migrate
php artisan db:seed --class=DemoPostSeeder
php artisan serve --host=0.0.0.0 --port=8000
```

API tersedia di `http://127.0.0.1:8000/api`. Seeder demo menambahkan akun `demo@example.com` dengan kata sandi `password123` dan artikel contoh. Akun ini hanya untuk pengembangan lokal.

### 2. Frontend Next.js

Di terminal lain:

```bash
cd nextjs
npm ci
```

Buat `nextjs/.env.local` dengan isi berikut (file lokal ini diabaikan Git):

```dotenv
LARAVEL_API_URL=http://127.0.0.1:8000/api
```

`LARAVEL_API_URL` mengarahkan permintaan server Next.js ke Laravel. Jalankan frontend:

```bash
npm run dev
```

Buka `http://localhost:3000`. Untuk menjalankan sebagai build produksi, gunakan `npm run build` lalu `npm run start`.

## Menjalankan dengan Docker Compose

Dari direktori utama proyek, salin `.env.example` menjadi `.env`:

```bash
cp .env.example .env
```

Isi `APP_KEY` pada `.env` dengan kunci Laravel. Anda dapat membuat nilainya memakai PHP CLI:

```bash
php -r "echo 'base64:'.base64_encode(random_bytes(32)).PHP_EOL;"
```

Salin hasil perintah ke `APP_KEY` di `.env`, lalu bangun dan jalankan stack:

```bash
docker compose up --build
```

Compose menjalankan PostgreSQL 17, lalu migrasi Laravel dan `DemoPostSeeder` secara otomatis saat backend mulai. Seeder aman dijalankan berulang kali. Frontend tersedia di `http://localhost:3000`, API di `http://localhost:8000/api`. Port dapat diubah melalui `NEXTJS_PORT`, `LARAVEL_PORT`, dan `POSTGRES_PORT` di `.env`. Ubah `DB_PASSWORD` dari nilai contoh sebelum digunakan.

Seeder demo menambahkan akun `demo@example.com` dengan kata sandi `password123` serta artikel contoh. Untuk menjalankan ulang seeder secara manual:

```bash
docker compose exec laravel php artisan db:seed --class=DemoPostSeeder
```

Data PostgreSQL Docker disimpan pada named volume `postgres-data`, sehingga tetap ada setelah container dihentikan. `docker compose down -v` menghapus volume tersebut beserta datanya.

## Struktur dan keputusan teknis

- `laravel/` dan `nextjs/` memiliki dependency serta konfigurasi masing-masing; jalankan perintah package manager dari direktori aplikasi yang sesuai.
- Laravel menyediakan REST API dan autentikasi token dengan Laravel Sanctum. Next.js menyimpan token di cookie dan menggunakan route handler `/api/*` sebagai perantara untuk operasi yang memerlukan autentikasi.
- Variabel `LARAVEL_API_URL` digunakan pada sisi server Next.js. Di luar Docker nilainya menunjuk ke `127.0.0.1:8000`; di Compose nilainya diarahkan ke hostname layanan backend pada jaringan internal.
- Laravel memakai PostgreSQL. Di Compose, Laravel menunggu healthcheck PostgreSQL sebelum menjalankan migrasi dan seeder.
- Compose mengatur session/cache ke file dan queue ke mode sinkron, sesuai kebutuhan stack demo ini.
- Seeder artikel `DemoPostSeeder` memakai `firstOrCreate` dan `updateOrCreate`, sehingga dapat dijalankan lagi saat container backend dimulai.
- Kedua Dockerfile berada di direktori aplikasinya, sementara build context Compose menggunakan direktori utama agar file dependency yang sesuai dapat disalin.

## Pemeriksaan singkat

- Backend: `cd laravel && php artisan test`
- Frontend: `cd nextjs && npm run lint`
