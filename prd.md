# PRD — Product Requirements Document

## 1. Overview
Aplikasi ini adalah platform etalase pribadi (berbentuk menyerupai *e-commerce*) yang dirancang untuk para *affiliate marketer*. Masalah utama yang ingin diselesaikan adalah tampilan link affiliate yang seringkali tidak menarik dan kurang meyakinkan ketika dibagikan. Solusinya adalah sebuah aplikasi yang dapat menyulap link affiliate mentah menjadi *landing page* profesional secara otomatis. Pengguna cukup menempelkan link (atau mengunggah CSV), dan sistem akan membuatkan ruang pamer produk yang menarik dengan tombol *Call to Action* (CTA) yang mengarahkan pengunjung ke *marketplace* asal.

Aplikasi ini fokus pada kecepatan pembuatan halaman, kustomisasi penuh, dan pelacakan analitik tanpa memerlukan sistem login yang rumit untuk pengunjung.

## 2. Requirements
- **Otomatisasi Data Produk:** Sistem harus mampu menarik informasi dasar (nama produk, gambar, harga) dari link Shopee, Tokopedia, dan TikTok Shop secara otomatis.
- **Fleksibilitas Input:** Harus menyediakan fitur *fallback* (input manual) jika sistem gagal menarik data dari link, serta mendukung unggahan masal (*bulk upload*) via file CSV.
- **Tampilan Kelas Profesional:** *Landing page* akhir harus terlihat elegan, modern, dan meniru struktur halaman produk *e-commerce* besar, lengkap dengan kapabilitas "Full Custom" untuk penyesuaian visual.
- **Analitik Sedarhana:** Mampu melacak dan menghitung jumlah klik pada setiap tombol CTA *affiliate*.
- **Aksesibilitas Tanpa Batas:** Pengunjung dapat melihat halaman produk dan melakukan klik tanpa perlu mendaftar atau login (Tanpa Login), beroperasi melalui tautan khusus berbasis subdomain.

## 3. Core Features
- **Smart Link Parser:** Fitur unggulan di mana pengguna cukup "Paste Link", lalu sistem akan mengekstrak metadata dari platform didukung (Shopee, Tokopedia, TikTok Shop).
- **Manual & CSV Entry:** Formulir manual untuk memasukkan Nama Produk, Deskripsi, Foto, dan Video URL. Serta fitur *Upload* CSV untuk membuat ratusan *landing page* sekaligus.
- **Custom Builder (E-commerce Look):** Editor visual yang memungkinkan pengguna mengatur tata letak *landing page* secara bebas (*Full Custom*) namun dengan *template* dasar yang dioptimalkan untuk konversi penjualan.
- **Subdomain Routing & Generation:** Setiap produk yang dimasukkan akan menghasilkan URL pendek berformat subdomain (contoh: `produk-keren.domainkamu.com` atau `domainkamu.com/p/produk-keren`).
- **Click Tracker Dashboard:** Dasbor sederhana untuk melihat statistik performa setiap produk (jumlah kunjungan halaman dan total klik menuju link *affiliate*).

## 4. User Flow
**Alur Pemilik/Admin (Membuat Halaman):**
1. Membuka aplikasi dan menempelkan link *affiliate* (atau upload CSV).
2. Sistem memproses link (memuat gambar, detail produk, dll).
3. (Opsional) Melakukan kustomisasi tampilan, teks, atau mengganti gambar/video.
4. Menyimpan data, sistem memberikan link *landing page* final (Subdomain/URL unik).

**Alur Pengunjung (Melihat Halaman):**
1. Mengklik link *landing page* yang dibagikan oleh pemilik di media sosial.
2. Membuka halaman produk yang terlihat profesional seperti *e-commerce*.
3. Membaca deskripsi dan melihat gambar/video produk.
4. Menekan tombol CTA "Beli Sekarang".
5. Sistem menghitung +1 klik di analitik dan langsung mengarahkan pengunjung ke Shopee/Tokopedia/TikTok Shop.

## 5. Architecture
Aplikasi ini menggunakan arsitektur modern berbasis *serverless*. *Frontend* (Next.js) akan bertugas sebagai antarmuka pembuat (Admin) dan juga *renderer* halaman dinamis (Pengunjung). Node.js digunakan di sisi *backend* (baik sebagai *Serverless Function* atau REST API terpisah) khusus untuk melakukan *scraping* data dari *marketplace*, karena proses ini membutuhkan eksekusi di sisi server untuk menghindari masalah blokir CORS (Cross-Origin Resource Sharing). Semua data disimpan dan dikelola melalui Supabase.

```mermaid
sequenceDiagram
    participant V as Visitor/Admin
    participant F as Frontend (Next.js)
    participant B as Backend API (Node.js)
    participant DB as Database (Supabase)
    participant M as Marketplace (Shopee/Tokped)

    %% Flow Admin Menambahkan Produk
    V->>F: Paste Link Affiliate
    F->>B: Request Scraping URL
    B->>M: Fetch halaman produk
    M-->>B: Return metadata (Gambar, Judul)
    B-->>F: Data JSON Produk
    V->>F: Kustomisasi & Simpan
    F->>DB: Insert Data Produk
    DB-->>F: Success & URL Generated

    %% Flow Visitor Mengunjungi Page
    V->>F: Buka URL Custom
    F->>DB: Fetch Produk berdasar URL/Slug
    DB-->>F: Data Landing Page
    F-->>V: Render Halaman ala E-Commerce
    
    %% Flow Visitor Klik Beli
    V->>F: Klik CTA Beli
    F->>DB: Catat +1 Klik Analytics
    F->>V: Redirect ke Link Affiliate Asli
```

## 6. Database Schema
Untuk mendukung fungsionalitas di atas, kita membutuhkan struktur basis data relasional yang efisien. Supabase (PostgreSQL) sangat cocok untuk skema ini.

**Tabel Utama:**
1. **`products`**: Menyimpan semua detail *landing page* produk dan link aslinya.
   - `id` (UUID, Primary Key)
   - `slug` (String/Varchar, Unik) -> Untuk URL Subdomain/Path (cth: `tas-kulit-premium`).
   - `name` (String/Varchar) -> Nama produk yang akan ditampilkan.
   - `description` (Text) -> Penjelasan produk.
   - `media_urls` (JSONB) -> Kumpulan link foto dan video produk.
   - `affiliate_url` (String/Varchar) -> Link tujuan akhir yang disematkan komisi.
   - `theme_config` (JSONB) -> Menyimpan preferensi desain (*Full Custom* warna, font, dll).
   - `created_at` (Timestamp)
2. **`click_analytics`**: Menyimpan setiap kejadian klik untuk kebutuhan pelaporan.
   - `id` (UUID, Primary Key)
   - `product_id` (UUID, Foreign Key) -> Merujuk ke tabel `products`.
   - `clicked_at` (Timestamp) -> Waktu pengunjung menekan tombol.
   - `source_platform` (String/Varchar) -> Melacak dari platform mana pengunjung datang (jika tersedia).

```mermaid
erDiagram
    PRODUCTS {
        uuid id PK
        string slug UK
        string name
        text description
        jsonb media_urls
        string affiliate_url
        jsonb theme_config
        timestamp created_at
    }

    CLICK_ANALYTICS {
        uuid id PK
        uuid product_id FK
        string source_platform
        timestamp clicked_at
    }

    PRODUCTS ||--o{ CLICK_ANALYTICS : "has many"
```

## 7. Tech Stack
Berikut adalah teknologi yang direkomendasikan dan diselaraskan dengan input:

- **Frontend Builder & Viewer:** **Next.js** (React) dengan kombinasi **Tailwind CSS** dan **shadcn/ui** untuk mempercepat pembuatan antarmuka mode *E-commerce* dan *Custom Builder*.
- **Backend / Web Scraper:** **Node.js** (via Express atau Vercel Serverless Functions). Digunakan secara spesifik menggunakan *library* pendukung seperti `cheerio` atau `puppeteer-core` untuk mem-*parsing* link Tokopedia, Shopee, dan TikTok Shop jika *metadata/Open Graph* tidak memadai.
- **Database Backend-as-a-Service:** **Supabase** (PostgreSQL) untuk penyimpanan data yang cepat, handal, dan mudah dihubungkan dengan Next.js.
- **Deployment & Hosting:** **Vercel** untuk auto-scaling *Frontend* maupun integrasi *Serverless Backend* Node.js, sangat optimal untuk Next.js. Eksekusi cepat sangat penting agar *redirect landing page* berjalan instan.