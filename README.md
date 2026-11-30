<div align="center">
  <img src="https://samzypedia.my.id/asset/uploads/1000266693.png" alt="Juztify App Logo" width="275" />
  <h1>🎙️ JuztPodcast — Static JSON API & CDN</h1>
  <p>
    <strong>Repositori Pusat Kurasi Metadata Podcast & Series Terstruktur oleh Juztify App Indonesia</strong>
  </p>

  <p>
    <img src="https://img.shields.io/badge/CDN-jsDelivr-e84d3d?logo=jsdelivr&logoColor=white" alt="jsDelivr CDN" />
    <img src="https://img.shields.io/badge/API-JSON-000000?logo=json&logoColor=white" alt="JSON API" />
    <img src="https://img.shields.io/badge/CI-GitHub%20Actions-2088FF?logo=githubactions&logoColor=white" alt="GitHub Actions" />
    <img src="https://img.shields.io/badge/License-Non--Commercial-orange" alt="Non-Commercial License" />
  </p>
</div>

---

## 📖 Tentang Repositori Ini

**JuztPodcast** adalah penyimpanan berbasis *Git-as-a-CMS* yang dikelola oleh **Juztify App Indonesia** (`samzypedia`). Repositori ini berfungsi sebagai **Static JSON API** berkecepatan tinggi yang disajikan melalui jaringan global multi-CDN **jsDelivr** untuk kebutuhan pemutaran podcast di dalam ekosistem **Juztify App** maupun proyek komunitas non-komersial.

### ✨ Keunggulan Arsitektur
- **⚡ Super Ringan & Cepat:** Seluruh data disimpan dalam format JSON murni tanpa membebani server dengan file media mentah, memastikan waktu muat (*load time*) dalam hitungan milidetik.
- **🌍 Dukungan Multi-Bahasa (Server Localization):** Pemisahan server bahasa secara modular melalui direktori root (`podcast@main`, `podcast@en`, `podcast@ar`, dll.).
- **📂 Struktur Hirarki Modular:** Dikelompokkan berdasarkan **Bahasa → Kategori → Series → Episode** sehingga aplikasi hanya mengunduh data yang benar-benar dibutuhkan (*lazy loading*).
- **🤖 Indeks Otomatis (CI/CD):** Dilengkapi workflow **GitHub Actions** yang otomatis menyusun daftar kategori, daftar series, dan *master home index* setiap kali episode baru ditambahkan.

---

## 🗂️ Struktur Direktori

```text
juztpodcast/
├── .github/workflows/
│   └── auto-index.yml                 # Robot otomatis penyusun indeks katalog
├── scripts/
│   └── generate-index.js              # Skrip Node.js generator master & kategori
├── podcast@main/                      # Server Bahasa Utama (Indonesia)
│   ├── index.json                     # [Auto] Master Index (Beranda & Pencarian Global)
│   └── kategori/
│       ├── index.json                 # [Auto] Daftar seluruh kategori tersedia
│       └── religi/
│           ├── index.json             # [Auto] Daftar seluruh series dalam kategori Religi
│           └── series/
│               └── kisah-nabi-dan-rasul/
│                   └── index.json     # Data detail 25 episode lengkap
├── podcast@en/                        # Server Bahasa Inggris (Opsional / Ekspansi)
├── podcast@ar/                        # Server Bahasa Arab (Opsional / Ekspansi)
├── LICENSE                            # Lisensi Penggunaan Non-Komersial
└── README.md                          # Dokumentasi Repositori
```

---

## 🚀 Endpoint CDN Resmi (jsDelivr)

Gunakan base URL **jsDelivr** berikut untuk konsumsi aplikasi *(jangan gunakan `://githubusercontent.com` untuk production)*:

```text
https://jsdelivr.net
```

### 📌 Daftar Endpoint Utama (`podcast@main` — Indonesia)

| Level Data | Kegunaan | URL Endpoint CDN |
| :--- | :--- | :--- |
| **1. Master Home** | Memuat server bahasa, statistik, kategori, semua series & indeks pencarian | `.../podcast@main/index.json` |
| **2. Daftar Kategori** | Menampilkan menu seluruh kategori podcast yang tersedia | `.../podcast@main/kategori/index.json` |
| **3. Daftar Series** | Menampilkan semua series di dalam kategori tertentu (contoh: `religi`) | `.../podcast@main/kategori/religi/index.json` |
| **4. Detail Episode** | Memuat seluruh daftar episode dalam satu series (contoh: `kisah-nabi-dan-rasul`) | `.../podcast@main/kategori/religi/series/kisah-nabi-dan-rasul/index.json` |

---

## 💻 Contoh Penggunaan (JavaScript / Fetch API)

```javascript
const SERVER_LANG = 'main'; // Pilihan: 'main' (Indonesia), 'en' (English), 'ar' (Arab)
const BASE_URL = `https://jsdelivr.net/podcast@${SERVER_LANG}`;

async function loadPodcastSeries() {
  try {
    const response = await fetch(`${BASE_URL}/kategori/religi/series/kisah-nabi-dan-rasul/index.json`);
    const episodes = await response.json();

    console.log(`Berhasil memuat ${episodes.length} episode!`);
    console.log('Episode 1:', episodes[0].title);
  } catch (error) {
    console.error('Gagal memuat data podcast:', error);
  }
}

loadPodcastSeries();
```

---

## 🧬 Skema Objek Episode (`index.json`)

Setiap episode di dalam file detail series mengikuti struktur standar berikut:

```json
{
  "id": "yt_197367657891",
  "title": "Kisah Nabi Adam AS || Dari Penciptaan Hingga Wafat, Awal Sejarah Manusia.",
  "desc": "Deskripsi lengkap kisah dan ringkasan episode...",
  "thumbnail": "https://ytimg.com",
  "source": {
    "platform": "youtube",
    "video_id": "suzwvHamEus",
    "url": "https://youtube.com",
    "watch_url": "http://youtube.com",
    "original_author": "Umat Muslim"
  },
  "uploaded_by": {
    "username": "kisahrasul_id"
  },
  "meta": {
    "ai": "true",
    "series_id": "kisah_25_nabi_dan_rasul",
    "episode": 1,
    "category": "Religi",
    "tags": ["kisah_nabi", "nabi_adam"],
    "views": 0,
    "shares": 0,
    "status": "published",
    "time_up": "2026-12-01T00:00:00+07:00"
  }
}
```

---

## ⚖️ Lisensi & Ketentuan Penggunaan (Wajib Dibaca)

Repositori ini dilindungi oleh **Juztify App Indonesia Non-Commercial Public Data License (v1.1)** (lihat file [`LICENSE`](./LICENSE)).

Siapa pun diperbolehkan mengakses dan menggunakan data JSON ini di lintas platform (**Android, iOS, Web, Desktop**) **HANYA JIKA** mematuhi seluruh ketentuan berikut:

1. **🚫 Khusus Non-Komersial:** Dilarang keras menggunakan data ini pada aplikasi atau situs yang menghasilkan pendapatan (iklan/AdMob, langganan berbayar, atau penjualan aplikasi). Hak komersialisasi sepenuhnya eksklusif milik **Juztify App Indonesia**.
2. **✍️ Wajib Kredit Pemilik:** Wajib mencantumkan nama sumber secara jelas dengan tulisan: **`Juztify App Indonesia`**.
3. **🖼️ Wajib Menampilkan Logo:** Wajib menampilkan logo resmi Juztify App dari tautan berikut tanpa mengubah bentuknya:
   `[https://samzypedia.my.id](https://samzypedia.my.id/asset/uploads/1000266693.png)`
4. **⚠️ Larangan Klaim Afiliasi:** Dilarang keras menggunakan kata-kata *"Bekerja sama dengan"*, *"Terhubung dengan"*, *"Berizin oleh Juztify"*, atau pernyataan serupa yang menyiratkan dukungan/kerja sama resmi.

> **Pelanggaran atas ketentuan di atas akan membatalkan izin penggunaan secara otomatis dan dapat ditindaklanjuti melalui pelaporan DMCA Takedown.**

---

<div align="center">
  <p>Dikelola dengan ❤️ oleh <strong>Juztify App Indonesia</strong> (<a href="https://github.com">@samzypedia</a>)</p>
</div>
