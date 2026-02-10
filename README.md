# MuslimKita - Aplikasi Web Islami Modern

MuslimKita adalah aplikasi web *all-in-one* untuk kebutuhan harian umat Muslim. Aplikasi ini dibangun dengan desain modern (Glassmorphism), animasi yang halus, dan fitur lengkap mulai dari jadwal sholat hingga Al-Qur'an digital.

## ✨ Fitur Utama

1.  **Jadwal Sholat & Imsakiyah**: Real-time berdasarkan lokasi (API Aladhan), lengkap dengan hitung mundur waktu sholat berikutnya.
2.  **Al-Qur'an Digital**: Baca Al-Qur'an per surah dengan terjemahan Bahasa Indonesia, transliterasi (latin), dan audio (API Quran.com). Dilengkapi fitur pencarian.
3.  **Kalkulator Zakat**:
    *   **Zakat Maal**: Otomatis mengambil harga emas terbaru (Live API) untuk menghitung nisab.
    *   **Zakat Fitrah**: Konversi otomatis beras ke Rupiah.
4.  **Kalender Hijriah**: Konversi tanggal Masehi ke Hijriah.
5.  **Arah Kiblat**: Kompas penunjuk arah kiblat (menggunakan sensor perangkat).
6.  **UI/UX Premium**:
    *   Dark Mode & Light Mode otomatis.
    *   Animasi kursor interaktif.
    *   Loading screen elegan.
    *   Font mewah (*Outfit* & *Playfair Display*).

## 🛠️ Teknologi yang Digunakan

-   **HTML5**: Struktur semantik.
-   **Tailwind CSS (CDN)**: Styling cepat dan responsif.
-   **Vanilla JavaScript (ES6+)**: Logika aplikasi tanpa framework berat (React/Vue).
-   **Font Awesome**: Ikon vektor.
-   **Google Fonts**: Tipografi (*Outfit, Playfair Display, Amiri*).

## 📂 Struktur Folder & Panduan Modifikasi

Berikut adalah peta untuk membantu Anda menemukan kode yang perlu diubah:

| File | Deskripsi & Fungsi |
| :--- | :--- |
| **`index.html`** | **Halaman Utama**. Tempat mengatur layout dasar, navigasi bawah, *loading screen*, dan konfigurasi warna Tailwind (`tailwind.config`). |
| **`css/style.css`** | **Styling Tambahan**. Edit file ini untuk mengubah animasi kursor, efek *glassmorphism*, scrollbar, atau font override. |
| **`js/main.js`** | **Logika Inti**. Mengatur perpindahan halaman (Router), logika Dark Mode, dan animasi kursor mouse. |
| **`js/sholat.js`** | **Fitur Sholat**. Mengatur API jadwal sholat, logika *countdown* waktu sholat, dan pencarian masjid terdekat. |
| **`js/quran.js`** | **Fitur Al-Qur'an**. Mengatur API daftar surah, pencarian surah, dan tampilan detail ayat (Arab/Latin/Arti). |
| **`js/zakat.js`** | **Fitur Zakat**. Mengatur logika hitungan zakat dan API harga emas (*Logam Mulia*). |
| **`js/hijri.js`** | **Fitur Kalender**. Mengatur konversi tanggal Masehi ke Hijriah. |
| **`js/kiblat.js`** | **Fitur Kiblat**. Mengakses sensor kompas pada HP/Laptop. |

### 💡 Tips Modifikasi Cepat

1.  **Mengubah Warna Tema**:
    Buka `index.html`, cari bagian `<script>tailwind.config = ...`. Ubah kode warna pada bagian `colors: { primary: '...', secondary: '...' }`.

2.  **Mengubah Font**:
    Buka `index.html` untuk link Google Fonts, lalu sesuaikan nama font di `tailwind.config` (bagian `fontFamily`) dan di `css/style.css`.

3.  **Mengganti Kota Default Jadwal Sholat**:
    Buka `js/sholat.js`, cari URL `fetch` dan ubah parameter `city=Jakarta` menjadi kota yang diinginkan.

## 🚀 Cara Menjalankan (Untuk Developer)

Karena proyek ini menggunakan **Tailwind CSS via CDN** dan **Vanilla JS**, Anda tidak perlu menginstall Node.js atau menjalankan `npm install`.

### Cara 1: Menggunakan VS Code Live Server (Disarankan)
1.  Clone repository ini:
    ```bash
    git clone https://github.com/username-anda/muslim-kita.git
    ```
2.  Buka folder proyek di **Visual Studio Code**.
3.  Install ekstensi **Live Server** (oleh Ritwick Dey).      
4.  Klik kanan pada `index.html` lalu pilih **"Open with Live Server"**.
5.  Aplikasi akan terbuka di browser otomatis.

### Cara 2: Membuka Langsung
1.  Cukup klik dua kali file `index.html`.
    *Catatan: Beberapa fitur API mungkin terblokir oleh kebijakan browser (CORS) jika dibuka langsung tanpa server lokal.*

## 🔗 API Reference

Aplikasi ini menggunakan API publik gratis:
-   **Jadwal Sholat & Hijriah**: Aladhan API
-   **Al-Qur'an**: Quran.com API v4
-   **Harga Emas**: Logam Mulia API (Unofficial)

## 🤝 Kontribusi

Jika Anda ingin berkontribusi:
1.  Fork repository ini.
2.  Buat branch fitur baru (`git checkout -b fitur-baru`).
3.  Commit perubahan Anda (`git commit -m 'Menambahkan fitur X'`).
4.  Push ke branch (`git push origin fitur-baru`).
5.  Buat Pull Request.

---

Dibuat dengan Kyyus untuk kemudahan ibadah.
