<?php

namespace Database\Seeders;

use App\Models\Post;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DemoPostSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Buat atau ambil 1 user demo
        $user = User::firstOrCreate(
            ['email' => 'demo@example.com'],
            [
                'name' => 'Demo Writer',
                'password' => Hash::make('password123'),
            ]
        );

        // 2. Daftar 15 artikel singkat bertema berita terkini
        $articles = [
            [
                'title' => 'Adopsi AI Generatif di Sektor Layanan Publik Meningkat Pesat',
                'content' => 'Sejumlah instansi daerah mulai memanfaatkan asisten AI untuk mempercepat pelayanan informasi warga dan pengolahan dokumen administrasi secara otomatis.',
            ],
            [
                'title' => 'Pengembangan Pusat Data Ramah Lingkungan Jadi Fokus Baru Industri Tech',
                'content' => 'Perusahaan teknologi global berlomba membangun infrastruktur server berbasis energi terbarukan guna menekan konsumsi listrik dan emisi karbon.',
            ],
            [
                'title' => 'Tren Keamanan Siber: Autentikasi Tanpa Password Mulai Diterapkan Luas',
                'content' => 'Penggunaan passkey dan verifikasi biometrik semakin menggantikan kata sandi konvensional untuk mengurangi risiko pencurian kredensial pengguna.',
            ],
            [
                'title' => 'Ekonomi Digital Asia Tenggara Diproyeksikan Tumbuh Stabil Tahun Ini',
                'content' => 'Sektor pembayaran digital, logistik pintar, dan perdagangan lintas batas menjadi pendorong utama pertumbuhan ekonomi berbasis teknologi di kawasan.',
            ],
            [
                'title' => 'Model Bahasa Lokal Berukuran Ringan Semakin Populer di Perangkat Edge',
                'content' => 'Kemajuan optimasi kuantisasi memungkinkan model AI berjalan langsung di laptop maupun server lokal tanpa ketergantungan penuh pada komputasi awan.',
            ],
            [
                'title' => 'Perluasan Jaringan Serat Optik Dorong Pemerataan Internet di Daerah',
                'content' => 'Pembangunan tulang punggung konektivitas digital terus dipercepat untuk mendukung pelaku UMKM dan sekolah di wilayah luar pusat kota.',
            ],
            [
                'title' => 'Inovasi Baterai Penyimpanan Energi Skala Besar Masuk Tahap Uji Komersial',
                'content' => 'Teknologi baterai generasi baru diklaim mampu menyimpan pasokan listrik tenaga surya lebih lama dengan biaya perawatan yang lebih efisien.',
            ],
            [
                'title' => 'Otomasi Alur Kerja Menjadi Prioritas Startup Rintisan di Tengah Efisiensi',
                'content' => 'Tim pengembang berskala kecil kini mengandalkan integrasi webhook dan orkestrasi otomatis untuk menjaga produktivitas tanpa membengkakkan biaya operasional.',
            ],
            [
                'title' => 'Regulasi Perlindungan Data Pribadi Perketat Standar Penyimpanan Informasi',
                'content' => 'Pelaku usaha digital diwajibkan menerapkan enkripsi berlapis serta audit akses berkala guna menjaga keamanan data pelanggan.',
            ],
            [
                'title' => 'Ekosistem Open Source Makin Dominan dalam Infrastruktur Aplikasi Modern',
                'content' => 'Berbagai organisasi memilih perangkat lunak sumber terbuka karena fleksibilitas kustomisasi, transparansi kode, dan dukungan komunitas yang aktif.',
            ],
            [
                'title' => 'Transportasi Listrik Perkotaan Mulai Terintegrasi dengan Sistem Pembayaran Satu Pintu',
                'content' => 'Penumpang kini dapat berpindah moda transportasi umum menggunakan satu kartu maupun dompet digital dengan tarif terintegrasi.',
            ],
            [
                'title' => 'Permintaan Talenta Cloud dan DevOps Tetap Tinggi di Pasar Kerja IT',
                'content' => 'Keahlian pengelolaan kontainer, otomatisasi deployment, dan pemantauan keandalan sistem menjadi kompetensi utama yang dicari perusahaan.',
            ],
            [
                'title' => 'Teknologi Pertanian Presisi Bantu Petani Pantau Cuaca dan Kelembapan Tanah',
                'content' => 'Sensor IoT berbiaya rendah mulai dimanfaatkan kelompok tani untuk menentukan jadwal irigasi serta pemupukan secara lebih akurat.',
            ],
            [
                'title' => 'Industri Konten Kreatif Beralih ke Produksi Multi-Platform Berbasis Data',
                'content' => 'Kreator digital memanfaatkan analitik audiens real-time untuk menyesuaikan format video pendek dan artikel interaktif.',
            ],
            [
                'title' => 'Standar API Terbuka Permudah Integrasi Antarlayanan Perbankan dan Fintech',
                'content' => 'Implementasi spesifikasi open API mempercepat proses verifikasi transaksi serta memperluas akses layanan keuangan bagi pelaku usaha kecil.',
            ],
        ];

        foreach ($articles as $index => $item) {
            $num = $index + 1;
            $slug = Str::slug($item['title']) . '-news-' . $num;

            Post::updateOrCreate(
                ['slug' => $slug],
                [
                    'user_id' => $user->id,
                    'title' => $item['title'],
                    'content' => $item['content'],
                ]
            );
        }
    }
}
