# PRD — Website Company Profile PT TriArch Megah Indonesia

| Item | Keterangan |
|---|---|
| Versi dokumen | 1.0 (Final draft untuk implementasi) |
| Tanggal | 24 Desember 2026 |
| Produk | Website company profile multi-halaman + Simulasi Estimasi + Chatbot |
| Pemilik produk | PT TriArch Megah Indonesia |
| Acuan visual | `design_system.md` (root repo) — satu-satunya sumber kebenaran visual |
| Repo | `triarchmegah/triarch-megah-website` (branch `main`) |
| Hosting | Vercel (sudah berjalan) — **tanpa push/deploy tanpa instruksi pemilik** |

---

## 1. Ringkasan Eksekutif

Website lama berupa satu landing page statis (±430 KB) + satu halaman portofolio terpisah dengan gaya berbeda. Website tersebut memuat artefak generator kode, CSS ganda, tautan mati, dan kalkulator RAB yang sudah rusak.

Proyek ini membangun ulang website menjadi **company profile multi-halaman** dengan **Astro + Tailwind CSS** yang modular, menggunakan **`design_system.md`** sebagai acuan visual, dan menambahkan dua fitur utama:

1. **Simulasi Estimasi Proyek** — 4 mode kalkulator (Kapasitas AC, Estimasi RAB, Instalasi HVAC, Maintenance Retainer) yang hasilnya dapat **diunduh sebagai gambar PNG** dan **dibagikan sebagai tautan simulasi**.
2. **Chatbot Asisten Virtual** — berbasis aturan (rule-based), sepenuhnya di sisi klien, tanpa LLM/API berbayar, yang menggali kebutuhan pengunjung lalu meneruskan percakapan ke WhatsApp.

Semua kanal lead berujung ke **WhatsApp 082321257972**. Tidak ada backend, database, email, maupun layanan pihak ketiga berbayar.

---

## 2. Latar Belakang & Masalah

**Kondisi saat ini (hasil audit repo):**

- `Website File/index.html` (430 KB, 1.712 baris): landing page 12 seksi dengan Tailwind Play CDN + CSS kompilasi inline 318 KB (dobel), FontAwesome CDN.
- `Website File/portofolio-gedung.html` (30 KB): halaman portofolio terpisah, inline CSS, header berbeda, struktur HTML tidak valid (`<head>` di dalam body), proyek 02 & 03 duplikat.
- Artefak yang tertinggal: modal "Source Code File - index.html (Ready for Netlify)" + Copy Code, iframe `chrome-extension://…audio-devices.html`, widget audio recorder/volume booster di akhir `<body>`.
- JavaScript mati: `calculateEstimate()` (RAB) dipanggil saat load tetapi elemen form-nya (`#est-service`, `#est-size`, `#out-price`, dll.) sudah tidak ada → TypeError di console. Menu "Kalkulator RAB Proyek" mengarah ke `#estimator` (kalkulator BTU).
- Typo konten: "Experties", "DUCTIING", "Sytem", "Moder", "Perushaan", "Kawaranga".
- Tidak ada meta description/OG, JSON-LD, sitemap, robots.txt.
- Kontak hanya WhatsApp; tidak ada email, form, alamat lengkap, chatbot.
- Aset ±17 MB, banyak pasangan `.jpeg`–`.webp` duplikat; gambar legalitas (SK, NPWP, NIB) dipublikasikan utuh.

**Peluang:** kalkulator HVAC yang ada cukup diminati (dipakai sebagai alat bantu konsultasi), tetapi belum ada versi yang mencakup lini layanan lain, belum bisa dibagikan/diunduh, dan belum ada asisten yang memandu pengunjung menuju WhatsApp.

---

## 3. Tujuan, Sasaran & Non-Tujuan

### 3.1 Tujuan Produk

1. Menyajikan profil perusahaan yang kredibel, modern, dan konsisten secara visual mengikuti `design_system.md`.
2. Meningkatkan jumlah lead berkualitas melalui WhatsApp dengan memberikan **estimasi awal yang transparan** (rentang, asumsi, disclaimer) dan jalur diskusi yang mudah.
3. Menjadikan halaman Simulasi sebagai **alat konten yang mudah dibagikan** (link + gambar PNG) sehingga menjadi kanal akuisisi organik.
4. Menyediakan asisten virtual yang menjawab pertanyaan umum berdasarkan informasi faktual perusahaan dan menggali kebutuhan pengunjung.

### 3.2 Indikator Keberhasilan (diukur via Vercel Web Analytics)

| Metrik | Target awal |
|---|---|
| Interaksi dengan halaman Simulasi (simulasi dijalankan) | ≥ 25% kunjungan ke `/simulasi` |
| Klik CTA WhatsApp dari halaman Simulasi / hasil simulasi | ≥ 15% sesi simulasi |
| Simulasi dibagikan (salin link / WA / Web Share) atau diunduh PNG | ≥ 10% sesi simulasi |
| Percakapan chatbot yang berakhir membuka WhatsApp | ≥ 20% percakapan yang memilih topik "Jadwal survei/konsultasi" |
| Core Web Vitals (mobile) | LCP < 2,5 dtk, CLS < 0,1, INP < 200 ms |
| Lighthouse mobile | Performance ≥ 90, Accessibility ≥ 95, SEO ≥ 95 |

*(Pengukuran detail event mengikuti kemampuan paket Vercel; minimal page view per halaman.)*

### 3.3 Non-Tujuan (Di Luar Lingkup v1)

- Versi bahasa Inggris / pemilih bahasa (`ID | EN` di DS tidak diimplementasikan).
- Blog/artikel, karier, portal klien, pembayaran online.
- Backend, database, CMS, login, penyimpanan data pengunjung.
- Form yang mengirim email/Netlify Forms — semua form berujung ke WhatsApp.
- Google Business Profile, Google Analytics 4, Meta Pixel.
- Kalkulator Simulasi Hemat Energi (masuk fase 2).
- Menampilkan gambar dokumen legalitas (SK, NPWP, NIB).

---

## 4. Pengguna & Persona

| Persona | Kebutuhan utama | Titik masuk |
|---|---|---|
| **Pemilik/pengelola gedung komersial & industri** (manajer fasilitas, facility engineer) | Memperkirakan kebutuhan kapasitas AC, biaya instalasi/retrofit, dan kontrak maintenance | Beranda → Simulasi → WA |
| **Calon klien konstruksi/renovasi** (pemilik lahan, pengembang kecil, perusahaan) | Estimasi kasar biaya bangun/renovasi + kredibilitas legalitas & portofolio | Beranda → RAB → Portofolio → WA |
| **Vendor/perekrut/rekanan teknis** | Memeriksa profil, founder, klien, portofolio dan pengalaman | Tentang Kami → Portofolio |
| **Pengunjung dari link simulasi yang dibagikan** | Membuka hasil simulasi teman/kolega, mengubah angka, menghubungi kontak | `/simulasi?…` → WA |

---

## 5. Prinsip Produk & Batasan Tetap

1. **Design system sebagai satu-satunya acuan visual** — `design_system.md` tidak diubah; komponen yang belum ada diatur di Lampiran E (Ekstensi Komponen DS) menggunakan token DS.
2. **Static-first** — Astro output statis (`output: 'static'`), tanpa server, tanpa database, tanpa secret. Semua fitur berjalan di browser.
3. **Tanpa biaya operasional tambahan** — tidak ada API LLM, tidak ada layanan pihak ketiga berbayar.
4. **Semua lead ke WhatsApp `6282321257972`** — tidak ada email/form eksternal.
5. **Kejujuran data** — tidak mengarang klaim, testimoni, nomor legalitas, alamat, jam kerja, atau nama klien. Kalimat "Rekam jejak founder" dipertahankan untuk proyek portofolio.
6. **Alur git** — semua pekerjaan lokal; **commit boleh, push/deploy ke Vercel hanya atas instruksi pemilik**. Tidak boleh memicu deploy otomatis.
7. **Data pribadi minimal** — tidak menyimpan data pengunjung; parameter URL simulasi tidak memuat nama/nomor telepon.
8. **Aksesibilitas WCAG 2.1 AA** dan `prefers-reduced-motion`.
9. **Bahasa Indonesia** di seluruh antarmuka dan konten.

---

## 6. Arsitektur Informasi & Peta Halaman

### 6.1 Daftar Route

| Route | Halaman | Ringkasan isi |
|---|---|---|
| `/` | Beranda | Hero, profil singkat + KPI, layanan, portofolio unggulan, PRISMA ringkas, klien & brand, teaser Simulasi, CTA |
| `/tentang-kami` | Tentang Kami | Profil, visi & misi, PRISMA, keunggulan, legalitas (teks), founder, klien & brand |
| `/layanan` | Layanan | 4 sektor layanan + ruang lingkup rinci, CTA simulasi & WA |
| `/portofolio` | Portofolio | Intro + filter kategori + daftar proyek + Galeri Dokumentasi Lain + CTA |
| `/portofolio/[slug]` | Detail proyek | Breadcrumb, judul, lokasi, kategori, ruang lingkup, galeri, proyek terkait, CTA |
| `/simulasi` | Simulasi | 4 mode kalkulator (tab), kartu hasil, unduh PNG, bagikan, CTA WA |
| `/kontak` | Kontak | Info kontak yang ada + form ringan → WhatsApp |
| `/404` | Tidak ditemukan | Pesan singkat + tautan kembali |
| `/sitemap-index.xml`, `/robots.txt` | SEO | Dibuat otomatis |

Redirect permanen (Vercel, 308/301): `/portofolio-gedung.html` → `/portofolio`, `/index.html` → `/`.

### 6.2 Navigasi Global

- **Header adaptif (sesuai DS 3.1):** transparan di atas hero gelap saat halaman di posisi atas; berubah menjadi latar putih `rgba(255,255,255,0.85)` + `backdrop-filter: blur(16px)` + hairline bawah saat di-scroll. Logo beralih versi terang → gelap (lihat 7.4).
- **Menu utama:** Beranda, Tentang Kami, Layanan, Portofolio, Simulasi, Kontak. "Layanan" punya dropdown/mega-menu sederhana berisi 4 sektor (tautan ke `/layanan/<sektor>`). Tidak ada pemilih bahasa.
- **CTA header:** tombol "Konsultasi WhatsApp" (gaya tombol primer DS).
- **Mobile:** tombol menu → drawer full-height dengan fokus terkurung, tombol Esc/close, urutan tautan sama + CTA WA.
- **Footer gelap (`--surface-dark`):** logo, deskripsi singkat, navigasi, tautan layanan, kontak (Bekasi, Jawa Barat, Indonesia; WhatsApp 082321257972), copyright `© <tahun> PT TriArch Megah Indonesia`.
- **Floating:** tombol peluncur chatbot di kanan bawah pada semua halaman (lihat 9.2). Tidak ada bubble WA melayang terpisah agar tidak tumpang tindih; CTA WA tersedia di header, section CTA, halaman kontak, hasil simulasi, dan chatbot.

### 6.3 Isi Tiap Halaman

#### Beranda (`/`)
| Urutan | Seksi | Isi & perilaku |
|---|---|---|
| 1 | Hero editorial | 100svh, slideshow 3 foto existing (mis. `background-hero.webp`, `25.webp`, `23.webp`) ber-overlay gradien gelap DS, judul display, subjudul, 2 CTA: "Konsultasi Proyek" (WA) + "Simulasi Estimasi" (`/simulasi`). Indikator slide `01 / 03`, scroll prompt. |
| 2 | Profil singkat + KPI | Kutipan profil perusahaan + 3 KPI counter (animasi DS): `50+` Perusahaan Dilayani, `5` Top-Tier Company, `15+` Trusted Partner (angka existing, tanpa klaim baru). Tautan "Tentang Kami". |
| 3 | Layanan | 4 kartu sektor bernomor (01–04) → `/layanan/<sektor>`, ikon garis, deskripsi 1 kalimat. |
| 4 | Portofolio unggulan | Daftar bernomor bergaya DS 3.4 (hover melebar + preview gambar) berisi 5 proyek terdokumentasi → detail. Tautan "Lihat semua portofolio". |
| 5 | PRISMA ringkas | 5 nilai (P, R, I, S, MA) dalam grid hairline. |
| 6 | Klien & brand | Wall logo klien (teks/logo yang tersedia) + brand HVAC (Daikin, Samsung, LG, Gree) → `/tentang-kami#klien`. |
| 7 | Teaser Simulasi | Penjelasan singkat 4 mode + CTA besar ke `/simulasi`. |
| 8 | CTA penutup | Ajakan konsultasi via WhatsApp + simulasi. |

#### Tentang Kami (`/tentang-kami`)
1. Hero halaman ringkas (judul + breadcrumb).
2. **Profil perusahaan** — narasi existing yang sudah dipoles (berbadan hukum PT Persekutuan Modal, bidang usaha, kantor operasional Bekasi).
3. **Visi & Misi** — visi + 4 pilar misi existing.
4. **Nilai PRISMA** — 5 kartu.
5. **Keunggulan** — 3 poin existing (Design & Build terintegrasi, tim kompeten, standar mutu & ketepatan waktu).
6. **Legalitas (teks saja, tanpa gambar dokumen):**
   - Nama Perusahaan: PT TriArch Megah Indonesia
   - Bentuk Badan Hukum: Perseroan Terbatas (PT Persekutuan Modal)
   - Nomor AHU: AHU-A134994.AH.01.30.Tahun 2026
   - Bidang Usaha Utama: Konstruksi, Arsitektur, Desain Interior, Instalasi HVAC, dan Perdagangan Penunjang
   - Kantor Operasional: Bekasi, Jawa Barat, Indonesia
   - Keterangan: NIB dan SK PT tersedia (legalitas lengkap); tanpa nomor NPWP/NIB/SK dan tanpa gambar dokumen.
7. **Founder & Leadership** — 3 kartu berfoto: Dwiyan Adani (Founder & CEO — HVAC-R & MEP Engineering Specialist), Albilizar Rafly Hartana (Chief Commercial & HR Officer), Hafizharauf Anwari M. (Chief Operating Officer). Isi ringkas dari konten existing (tanpa tanggal/klaim baru).
8. **Klien & Brand** (`#klien`) — 6 klien existing (Samsung Electronics Indonesia, HLI Green Power, Taeyoung Industri Indonesia, KT&G Indonesia, New Optics Indonesia, Woojin Hanbit) + brand HVAC (Daikin, Samsung, LG, Gree) + logo lain yang tersedia di folder Brand Trusted, dengan label "Rekam jejak yang ditangani founder".

#### Layanan (`/layanan`)
- Intro singkat + 4 blok sektor ber-anchor: `#konstruksi-sipil`, `#arsitektur-interior`, `#hvac-me`, `#maintenance-fasilitas`.
- Tiap blok: deskripsi + daftar ruang lingkup (dari konten existing) + CTA "Simulasikan" (ke mode terkait di `/simulasi`) dan "Konsultasi via WhatsApp" dengan pesan yang menyebut sektor.
- Navigasi lompat antar sektor (tab/segmented di desktop, scroll-spy ringan).

#### Portofolio (`/portofolio`) & Detail (`/portofolio/[slug]`)
- Lihat Bagian 10.1 untuk daftar proyek hasil konsolidasi.
- Listing: intro + catatan "Rekam jejak proyek yang ditangani founder", filter kategori (Semua / HVAC-R & ME / Arsitektur & Interior), kartu proyek (cover, nomor, judul, lokasi, kategori), lalu **Galeri Dokumentasi Lain** (10 foto `Other Portofolio`, grid masonry sederhana + lightbox modal yang aksesibel).
- Detail: breadcrumb, judul, metadata (lokasi, kategori), deskripsi ruang lingkup existing yang dipoles, galeri gambar proyek, proyek terkait, CTA WA dengan konteks nama proyek.

#### Kontak (`/kontak`)
- Info kontak yang ada saja: WhatsApp 082321257972 (tautan `wa.me/6282321257972`), Kantor Operasional: Bekasi, Jawa Barat, Indonesia. **Tidak menampilkan email, jam operasional, atau sosial media** karena datanya tidak ada.
- Form ringan → WhatsApp (Bagian 9.3).

---

## 7. Sistem Desain & UI

### 7.1 Acuan
`design_system.md` di root repo adalah sumber kebenaran untuk token warna, tipografi, spacing, grid, radius, motion, dan pola komponen (header adaptif, hero editorial, KPI grid, roadmap/accordion bernomor, daftar portofolio bernomor, tombol sliding-text). Implementasi memetakan token DS ke CSS variables Tailwind (v4 `@theme`).

### 7.2 Ringkasan Token yang Dipakai
- Warna: `--color-primary-900 #0A1628`, `--color-accent-600 #0052CC`, `--color-energy-500 #00A859`, `--color-prestige-500 #C5A059`, `--surface-base #FFFFFF`, `--surface-muted #F4F5F7`, `--surface-dark #0B0D11`, `--text-primary #111827`, `--text-secondary #4B5563`, `--border-hairline rgba(17,24,39,0.10)`.
- Tipografi: Plus Jakarta Sans (display/heading, 500/600/700), Inter (body/UI, 400/500), JetBrains Mono / Inter `tabular-nums` untuk angka data. Skala fluid `clamp()` sesuai tabel DS 2.2. Font **self-hosted** via Fontsource.
- Layout: container maks 1440px, padding horizontal `clamp(1.25rem,4vw,4rem)`, grid 12/8/4 kolom, gutter 24px, jarak antar-seksi `clamp(5rem,10vw,9rem)`.
- Radius: `0` (arsitektural), `4px` (tombol/input), `12px` (kartu), `9999px` (pill/badge).
- Motion token: `--ease-editorial`, `--ease-architectural`, `--ease-micro`; durasi 200/450/800/1200 ms.

### 7.3 Motion & Hero
- Implementasi penuh sesuai DS: **GSAP + ScrollTrigger** (masked headline reveal, clip-path image reveal, parallax halus, KPI counter 1,8 dtk) dan **Lenis** smooth scroll (`lerp 0.08`, `smoothWheel`).
- **Pengaman performa:** Lenis hanya aktif di perangkat pointer halus (nonaktif di touch); semua animasi dimatikan/dipercepat di bawah `prefers-reduced-motion: reduce`; GSAP dihentikan pada tab tidak terlihat (`visibilitychange`); animasi hanya `transform`, `opacity`, `clip-path`.
- **Hero tanpa video** (tidak ada aset video): slideshow 3 foto existing dengan crossfade + skala halus (durasi cinematic), indikator bernomor, jeda otomatis 6 dtk, dapat dijeda & dikontrol keyboard.
- Animasi tidak boleh memblokir konten: elemen tetap dapat dibaca tanpa JS (fallback `opacity:1` bila JS gagal).

### 7.4 Logo & Header
- Header transparan di atas hero gelap membutuhkan logo versi terang; header solid membutuhkan logo versi gelap. Saat ini hanya tersedia satu file `Logo/logo-triarch.webp`.
- **Aturan:** jika pemilik menyediakan varian terang & gelap (disarankan, format SVG/PNG transparan), gunakan keduanya. Jika belum, logo existing ditampilkan di dalam **badge/container** (mis. kotak putih radius 8px dengan padding aman) agar kontras terjaga di kedua kondisi. PRD ini tidak mengandalkan varian yang belum ada.

### 7.5 Ekstensi Komponen DS → lihat Lampiran E.

## 8. Ringkasan Fitur

| Fitur | Halaman | Ringkasan |
|---|---|---|
| Company profile multi-halaman | `/`, `/tentang-kami`, `/layanan`, `/kontak` | 6 halaman + detail portofolio, desain sesuai DS, mobile-first |
| Portofolio | `/portofolio`, `/portofolio/[slug]` | Daftar proyek berkategori + galeri dokumentasi + detail per proyek |
| Simulasi Estimasi Proyek | `/simulasi` | 4 mode: Kapasitas AC, Estimasi RAB, Instalasi HVAC, Maintenance Retainer; hasil = rentang estimasi; unduh PNG; bagikan link; CTA WA |
| Chatbot Asisten Virtual | Semua halaman (widget) | Rule-based, client-side, 8 topik + alur kualifikasi survei → WhatsApp |
| Form ringan → WhatsApp | `/kontak` | Nama, kebutuhan, luas (opsional), lokasi (opsional), pesan (opsional) → pesan WA terformat |
| SEO dasar | Semua halaman | Meta per halaman, canonical, OG/Twitter, JSON-LD Organization + WebSite + BreadcrumbList, sitemap, robots, redirect URL lama |
| Analitik | Semua halaman | Vercel Web Analytics (tanpa cookie iklan); tanpa GA4, tanpa Meta Pixel |

---

## 9. Fitur Interaktif

### 9.1 Simulasi Estimasi Proyek (`/simulasi`)

#### 9.1.1 Tujuan & Prinsip
Memberi **estimasi awal berupa rentang** (bukan angka tunggal, bukan RAB resmi) dalam 30–60 detik, lalu mendorong pengunjung berkonsultasi via WhatsApp atau membagikan hasilnya. **Tidak ada rincian per komponen pekerjaan/BoQ/AHSP** — hanya data estimasi makro.

#### 9.1.2 Tata Letak Halaman
1. **Hero ringkas** (judul "Simulasi Estimasi Proyek", subjudul, catatan "Estimasi awal — bukan penawaran resmi").
2. **Tab mode** (segmented control, accessible tablist): `Kapasitas AC` | `Estimasi RAB` | `Instalasi HVAC` | `Maintenance`. Mode aktif tersimpan di URL (`?mode=`).
3. **Panel input** (kiri di desktop, atas di mobile): field sesuai mode, nilai awal terisi contoh yang wajar, validasi inline.
4. **Kartu hasil** (kanan/sticky di desktop): headline hasil, metrik pendukung, chip asumsi, "Dasar acuan", kode simulasi + waktu, disclaimer, dan tombol aksi:
   - **Unduh Gambar (PNG)**
   - **Salin Link Simulasi**
   - **Bagikan ke WhatsApp** (penerima bebas)
   - **Konsultasikan via WhatsApp** (ke nomor perusahaan)
   - (Jika `navigator.share` tersedia di perangkat: tombol **Bagikan…** memakai Web Share API.)
5. **Penjelasan di bawah:** cara membaca hasil, daftar asumsi & keterbatasan, FAQ singkat, CTA WA.

Perhitungan berjalan **real-time** saat input berubah (debounce ±150 ms untuk pembaruan URL). Perubahan mode mempertahankan state mode lain di memori sesi (kembali ke mode sebelumnya menampilkan input terakhir) tetapi URL hanya memuat mode aktif.

#### 9.1.3 Mode 1 — Kapasitas AC (`mode=ac`)

**Input:**

| Field | Tipe | Rentang/opsi | Default | Keterangan |
|---|---|---|---|---|
| `area` | number | 1–1.000 m² (step 0,1) | 9 | Luas ruangan |
| `tipe` | pilihan | `residensial` (700 BTU/hr/m²) · `komersial` (900) · `industri` (900) | `residensial` | Beban dasar per m² |
| `tinggi` | number | 2,5–6 m (step 0,1) | 3 | Tinggi plafon; faktor = tinggi / 3 |
| `penghuni` | integer | 0–500 | 0 | Tambahan 500 BTU/hr per orang |
| `watt` | number | 0–50.000 W | 0 | Beban peralatan: 3,412 BTU/hr per watt |
| `matahari` | pilihan | `rendah` (×0,95) · `sedang` (×1,00) · `tinggi` (×1,10) | `sedang` | Paparan sinar matahari |

**Rumus (lihat Lampiran A untuk tabel lengkap):**
- `bebanDasar = area × bebanPerM2 × (tinggi / 3) × faktorMatahari`
- `bebanPenghuni = penghuni × 500`
- `bebanPeralatan = watt × 3,412`
- `totalBTU = bebanDasar + bebanPenghuni + bebanPeralatan`
- **Rentang kebutuhan** = `[0,9 × totalBTU ; 1,1 × totalBTU]` (dibulatkan ke atas kelipatan 100 BTU/hr).
- **Rekomendasi kapasitas** = `totalBTU / 10.000`, dibulatkan **ke atas** ke kelipatan 0,25 PK, minimum 0,5 PK (mis. 6.300 BTU/hr → ± 0,75 PK). *Catatan: kode lama memakai pembulatan terdekat; versi baru memakai pembulatan ke atas agar kapasitas tidak kurang — perbedaan ini dicatat di bagian Validasi.*

**Output (rentang/estimasi):**
- Headline: **Kebutuhan pendinginan: ± [nilai tengah] BTU/hr** dengan rentang `[min]–[maks] BTU/hr`.
- Metrik: Rekomendasi kapasitas `± X,XX PK`; beban per m² efektif (BTU/hr/m²); jumlah penghuni & beban peralatan yang diperhitungkan.
- Asumsi contoh: "Beban dasar 700/900 BTU/hr/m²; 1 PK ≈ 10.000 BTU/hr; tinggi plafon 3 m sebagai acuan; bukan perhitungan beban pendinginan rinci (CLTD/RTS)."
- Acuan: "Mengacu pada prinsip SNI 6390:2020 (kondisi rancang & beban pendinginan)."

#### 9.1.4 Mode 2 — Estimasi RAB (`mode=rab`)

**Input:**

| Field | Tipe | Rentang/opsi | Default | Keterangan |
|---|---|---|---|---|
| `luas` | number | 1–50.000 m² | 36 | Total luas lantai bangunan |
| `bangunan` | pilihan | `residensial` · `komersial` · `industri` | `residensial` | Tarif per m² sesuai tabel |
| `jenis` | pilihan | `baru` (×1,00) · `renovasi` (×1,10) | `baru` | Renovasi menambah faktor bongkaran/penyesuaian |
| `kelas` | pilihan | `standar` (×0,80) · `menengah` (×1,00) · `premium` (×1,35) | `menengah` | Kelas kualitas/spesifikasi |
| `desain` | toggle | `0`/`1` | `0` | Sertakan estimasi jasa desain arsitektur/interior (0,15–0,35 jt/m²) |

**Rumus:**
- `tarifMin/Max` per tabel bangunan (Lampiran A) × faktor kelas × faktor jenis.
- `konstruksiMin = luas × tarifMin × kelas × jenis`; `konstruksiMax = luas × tarifMax × kelas × jenis`.
- Jika `desain=1`: `desainMin = luas × 0,15 jt`; `desainMax = luas × 0,35 jt`; total = konstruksi + desain.

**Output:**
- Headline: **Perkiraan biaya: Rp [min] – Rp [maks]** (format ringkas: `Rp 126 jt – Rp 198 jt` atau `Rp 1,26 M – Rp 1,98 M`).
- Metrik: Rentang per m² (`Rp X – Y jt/m²`); rentang jasa desain bila dipilih.
- Asumsi: "Belum termasuk PPN, pembebasan/pembelian lahan, perizinan, furniture & peralatan; mencakup pekerjaan konstruksi, biaya umum, dan keuntungan wajar."
- Acuan: "Mengacu pada prinsip Permen PUPR No. 8/2023 tentang Pedoman Penyusunan Perkiraan Biaya Pekerjaan Konstruksi (AHSP; biaya tidak langsung 10–15%)."

#### 9.1.5 Mode 3 — Estimasi Instalasi HVAC (`mode=hvac`)

**Input:**

| Field | Tipe | Rentang/opsi | Default | Keterangan |
|---|---|---|---|---|
| `luas` | number | 1–50.000 m² | 36 | Luas area yang dilayani |
| `sistem` | pilihan | `split` (×0,80) · `kasett` (×1,00) · `dukting` (×1,20) · `vrv` (×1,35) · `ahu` (×1,50) | `split` | Jenis sistem tata udara |
| `kondisi` | pilihan | `baru` (×1,00) · `retrofit` (×1,15) | `baru` | Instalasi di gedung baru vs retrofit/renovasi |

**Rumus:** `totalMin/Max = luas × (0,8–1,5 jt/m²) × faktorSistem × faktorKondisi`.

**Output:**
- Headline: **Perkiraan biaya instalasi: Rp [min] – Rp [maks]**.
- Metrik: Rentang per m² (`Rp X – Y jt/m²`).
- Asumsi: "Estimasi makro per m²; mencakup unit standar, material instalasi dasar, dan jasa pasang. Belum termasuk PPN, pekerjaan sipil/struktur, ducting berat, dan unit khusus."
- Acuan: "Tarif indikatif internal (draft) — divalidasi pemilik sebelum rilis."

#### 9.1.6 Mode 4 — Maintenance Retainer (`mode=maintenance`)

**Input:**

| Field | Tipe | Rentang/opsi | Default | Keterangan |
|---|---|---|---|---|
| `luas` | number | 1–50.000 m² | 100 | Luas area yang dikelola |
| `cakupan` | pilihan | `preventive` (×1,00) · `semi` (×1,30) · `comprehensive` (×1,80) | `semi` | Cakupan layanan |
| `frekuensi` | pilihan | `1` (×1,00) · `2` (×1,25) · `4` (×1,60) | `1` | Kunjungan per bulan |

**Rumus:** `bulananMin/Max = luas × (0,05–0,12 jt/m²/bulan) × faktorCakupan × faktorFrekuensi`; `tahunan = bulanan × 12`.

**Output:**
- Headline: **Perkiraan biaya retainer: Rp [min] – Rp [maks] / bulan**.
- Metrik: Rentang per tahun; rentang per m²/bulan.
- Asumsi: "Estimasi makro; belum termasuk PPN, suku cadang penggantian besar, dan perbaikan kerusakan berat."
- Acuan: "Tarif indikatif internal (draft) — divalidasi pemilik sebelum rilis."

#### 9.1.7 Aturan Umum Simulasi
- **Tidak ada perhitungan per komponen/line item** di tampilan publik maupun di PNG.
- Semua angka koefisien berasal dari **satu file** `src/data/rates.ts` (versi, tanggal berlaku, status). Logika kalkulator tidak mengandung angka tarif hard-coded.
- Input tidak valid → tampilkan pesan error inline (Bahasa Indonesia), tombol hasil dinonaktifkan, tidak ada `NaN`/`Infinity` yang tampil. Nilai di luar rentang di-clamp dengan catatan.
- Angka diformat locale `id-ID` (pemisah ribuan titik, desimal koma). Mata uang ringkas: `rb`, `jt`, `M`.
- Kode simulasi deterministik dari mode + parameter ternormalisasi: `SIM-AC-7K2F9Q` (lihat Lampiran B).
- Reset ke default disediakan per mode; "Salin ringkasan" tidak diperlukan karena ada PNG & link.
- Pembaruan hasil mengumumkan perubahan ke screen reader melalui `aria-live="polite"` (diringkas, tidak spam tiap ketikan — announce saat blur/debounce selesai).

#### 9.1.8 Unduh Gambar (PNG)
- **Format:** PNG potret **1080×1350 px** logis, dirender @2x (2160×2700 px), target ukuran < 1,5 MB. Latar gelap `--surface-dark` dengan aksen DS (atau tema kartu DS yang konsisten; final mengikuti DS).
- **Isi kartu:**
  1. Header: logo + "PT TriArch Megah Indonesia" + label mode ("Simulasi Kapasitas AC").
  2. Headline hasil (angka besar, JetBrains Mono/tabular-nums) + metrik pendukung (maks 3 baris).
  3. Ringkasan input (label: nilai, ringkas).
  4. Asumsi utama (maks 3 bullet) + dasar acuan singkat.
  5. Kode simulasi + tanggal/waktu pembuatan (WIB).
  6. **QR code** ke URL simulasi (agar penerima gambar bisa membuka & mengubah simulasi).
  7. Disclaimer: "Estimasi awal, bukan penawaran resmi. Hasil aktual perlu survei & perhitungan teknis."
  8. Footer kontak: "Konsultasi via WhatsApp 082321257972".
- **Teknis:** render node DOM kartu (ukuran tetap 1080×1350, di luar layar/tersembunyi) → PNG memakai `html-to-image` (`toPng`, `pixelRatio: 2`, `cacheBust: true`); pastikan `document.fonts.ready` dan gambar/QR sudah termuat sebelum render; logo & QR disematkan sebagai data URL agar tidak kena CORS. Nama file: `simulasi-{mode}-{kode}.png`.
- **Fallback:** jika render/unduh gagal (browser lama, memori), tampilkan toast error + pesan "Gunakan Salin Link Simulasi atau screenshot kartu hasil".
- **Tanpa gating:** unduh langsung tanpa mengisi data apa pun.

#### 9.1.9 Bagikan Simulasi (Link Stateless)
- State simulasi disimpan di query string sehingga URL dapat dibuka ulang dan menghasilkan perhitungan yang sama. Format parameter di Lampiran B.
- **Salin Link:** `navigator.clipboard.writeText(url)` + toast "Link simulasi disalin"; fallback `execCommand('copy')`.
- **Bagikan ke WhatsApp (penerima bebas):** `https://wa.me/?text=<ringkasan + URL>` di tab baru.
- **Konsultasikan via WhatsApp (perusahaan):** `https://wa.me/6282321257972?text=<ringkasan + URL>` (format pesan di Lampiran B).
- **Web Share API:** jika `navigator.share` ada, tampilkan tombol "Bagikan…" yang membagikan `{title, text, url}`.
- URL yang dibuka orang lain: mode & input terisi, hasil dihitung ulang di browser penerima, **tanpa cookie/penyimpanan**. Parameter tidak valid/asing diabaikan dan kembali ke default dengan banner halus "Sebagian parameter tidak dikenali; nilai default digunakan."
- Saat parameter dibuka dari link, input yang berasal dari URL tidak ditandai sebagai data pribadi (hanya angka & pilihan).

#### 9.1.10 Penanganan Error & Edge Case
- JavaScript gagal dimuat (mis. jaringan buruk): tampilkan form HTML statis + pesan bahwa simulasi memerlukan JavaScript; CTA WA tetap berfungsi.
- Input kosong/teks bukan angka → error inline; nilai `0` → error "Luas harus lebih dari 0".
- Angka ekstrem → clamp ke batas dan tampilkan catatan.
- Mode tidak dikenal di URL → default `ac`.
- Font belum termuat saat unduh → tunggu `document.fonts.ready` (timeout 2 dtk lalu lanjut).

---

### 9.2 Chatbot Asisten Virtual

#### 9.2.1 Karakter & Batasan
- **Rule-based, deterministik, client-side.** Tidak ada LLM, tidak ada API key, tidak ada panggilan jaringan selain membuka tautan WhatsApp. Semua jawaban berasal dari data situs (`src/data/*`) dan skrip alur (`src/features/chatbot/flows.ts`).
- **Tidak menyimpan data:** state percakapan hanya di memori halaman; hilang saat refresh/tutup tab. Tidak ada cookie/localStorage. Input pengguna tidak dikirim ke server mana pun; hanya disusun menjadi pesan WhatsApp yang dibuka di aplikasi pengguna.
- **Tidak memberi harga pasti/penawaran.** Untuk pertanyaan biaya, bot mengarahkan ke halaman Simulasi dan menjelaskan bahwa hasilnya estimasi awal.
- **Tone:** formal-santai, sapaan "Bapak/Ibu", tanpa emoji berlebihan, kalimat singkat (maks ± 2 baris per gelembung).
- **Selalu ada jalan keluar:** setiap akhir alur menyediakan "Menu utama" dan "Konsultasi via WhatsApp".

#### 9.2.2 Penempatan & Perilaku UI
- Tombol peluncur (FAB) bulat 56px di kanan bawah, ikon chat, `aria-label="Buka TriArch Assistant"`, tampil di semua halaman. Tidak auto-open.
- Panel: desktop 380×600px (maks `calc(100vh - 120px)`) di kanan bawah; mobile (`< 768px`) menjadi layar penuh `100dvh` tanpa radius. Header gelap (`--color-primary-900`) berisi nama "TriArch Assistant", subjudul "Panduan layanan & estimasi proyek", tombol WhatsApp langsung, tombol "Mulai ulang", dan tombol tutup.
- Gelembung bot: `--surface-muted`, teks `--text-primary`; gelembung pengguna: `--color-accent-600`, teks putih. Quick reply berupa chip pill outline yang mengalir di dalam log percakapan (mengikuti pesan terakhir, bukan sticky/fixed).
- Scroll di dalam log percakapan tidak boleh menggulir halaman (Lenis di-prevent pada panel, `overscroll-behavior: contain`).
- Indikator "sedang mengetik" singkat (≤ 400 ms) agar terasa natural; dihormati `prefers-reduced-motion`.
- Widget di-*lazy-load* (dynamic import) saat tombol pertama kali diklik atau saat idle; tidak menambah beban awal halaman.
- **Aksesibilitas:** panel `role="dialog"` `aria-label="TriArch Assistant"`, fokus pindah ke panel saat dibuka, `Esc` menutup dan mengembalikan fokus ke tombol peluncur, pesan bot diumumkan via `aria-live="polite"`, semua chip dapat dijangkau keyboard (Tab/Enter/Space), fokus terkurung di dalam panel saat terbuka.

#### 9.2.3 Daftar Topik & Alur (Hasil Pengembangan)
Menu utama (root) menampilkan 8 pilihan:
1. **Layanan**
2. **Estimasi biaya**
3. **Portofolio**
4. **Jadwal survei / konsultasi**
5. **Profil & legalitas**
6. **Klien & brand**
7. **Wilayah layanan**
8. **Kontak**

Detail masing-masing:

| Topik | Alur | Output / Aksi |
|---|---|---|
| **1. Layanan** | Pilih sektor: Konstruksi & Sipil / Arsitektur & Desain Interior / HVAC & ME / Maintenance Fasilitas / "Belum tahu, bantu pilih" | Ringkasan 2–3 bullet ruang lingkup sektor (dari `services.ts`) + tombol: "Lihat detail layanan" (`/layanan/<sektor>`), "Konsultasi via WhatsApp", "Menu utama". Untuk "Belum tahu": 3 pertanyaan singkat (jenis bangunan → kebutuhan utama → kondisi) lalu merekomendasikan sektor. |
| **2. Estimasi biaya** | Pilih mode: Kapasitas AC / RAB Bangun-Renovasi / Instalasi HVAC / Maintenance. Lalu tanya **2–3 field pra-isi** sesuai mode: AC → luas + tipe penggunaan; RAB → luas + tipe bangunan + jenis (baru/renovasi); HVAC → luas + jenis sistem; Maintenance → luas + cakupan. | Bot menjelaskan "Hasil berupa rentang estimasi awal, bisa diunduh & dibagikan." Tombol **"Buka Simulasi"** → navigasi ke `/simulasi?mode=…&…` dengan parameter terisi (format di Lampiran B). Tombol "Menu utama". |
| **3. Portofolio** | Pilih kategori: HVAC-R & ME / Arsitektur & Interior / Dokumentasi lain | Menampilkan 1–3 proyek terkait (judul + lokasi) + tombol "Lihat Portofolio" (`/portofolio` atau `/portofolio/[slug]`), "Menu utama". |
| **4. Jadwal survei / konsultasi** | Form percakapan berurutan: (a) Nama [teks, 2–80, wajib]; (b) Layanan yang dibutuhkan [4 sektor + "Belum tahu", wajib]; (c) Jenis bangunan [Residensial / Komersial / Industri, wajib]; (d) Luas area [angka m², opsional — tombol "Lewati"]; (e) Lokasi proyek [teks, wajib, maks 120]; (f) Target waktu [Sebulan ke depan / 1–3 bulan / > 3 bulan / Fleksibel, wajib]; (g) Catatan tambahan [teks opsional, maks 500, tombol "Lewati"]. | Ringkasan jawaban + tombol **"Kirim ke WhatsApp"** (membuka `wa.me/6282321257972?text=…` di tab baru) + "Ubah jawaban" (kembali ke langkah sebelumnya) + "Batal". Setelah tombol ditekan: pesan "Percakapan diteruskan ke WhatsApp. Jika WhatsApp tidak terbuka, klik tautan ini." (tautan cadangan). |
| **5. Profil & legalitas** | Teks ringkas: berbadan hukum PT (PT Persekutuan Modal), bidang usaha (konstruksi, arsitektur, desain interior, instalasi HVAC, perdagangan penunjang), kantor operasional Bekasi, Jawa Barat. **Tanpa nomor dokumen/gambar legalitas.** | Tombol "Lihat Tentang Kami" (`/tentang-kami`), "Menu utama". |
| **6. Klien & brand** | Menyebut 6 klien yang dilayani (Samsung Electronics Indonesia, HLI Green Power, Taeyoung Industri Indonesia, KT&G Indonesia, New Optics Indonesia, Woojin Hanbit) dan brand HVAC yang didukung (Daikin, Samsung, LG, Gree) dengan catatan "rekam jejak founder". | Tombol "Lihat di Tentang Kami" (`/tentang-kami`), "Konsultasi via WhatsApp", "Menu utama". |
| **7. Wilayah layanan** | Teks berbasis konten existing: "Berbasis di Bekasi, Jawa Barat. Melayani proyek di Jabodetabek, Karawang–Cikarang, dan wilayah Ciayumajakuning." | Tombol "Jadwalkan survei" (masuk alur 4), "Menu utama". |
| **8. Kontak** | Menampilkan WhatsApp 082321257972 + Kantor Operasional: Bekasi, Jawa Barat, Indonesia. Tanpa email/jam kerja/sosmed. | Tombol "Chat WhatsApp" (`wa.me/6282321257972`), "Buka halaman Kontak" (`/kontak`), "Menu utama". |

#### 9.2.4 Pemetaan Kata Kunci & Fallback
- Saat di root, pengguna dapat mengetik bebas; pencocokan kata kunci sederhana (huruf kecil, tanpa aksen, substring) memetakan ke topik: `layanan|jasa|kontraktor|konstruksi|arsitektur|interior|hvac|ac|maintenance|retainer` → layanan/estimasi terkait; `harga|biaya|estimasi|rab|simulasi|kapasitas|btu|pk` → topik 2; `portofolio|proyek|proyek|galeri` → 3; `survei|konsultasi|jadwal|hubungi|wa|whatsapp|kontak` → 4/8; `legal|nib|npwp|pt|badan hukum|profil|tentang` → 5; `klien|brand|merek|samsung|daikin|lg|gree` → 6; `wilayah|area|bekasi|karawang|cikarang|jakarta` → 7.
- Tidak cocok → fallback: "Maaf, saya belum menemukan info itu. Saya bisa bantu untuk layanan, estimasi biaya, portofolio, atau menjadwalkan konsultasi." + chip topik + "Konsultasi via WhatsApp".
- Saat bot menunggu pilihan chip, teks bebas dibalas panduan singkat ("Silakan pilih salah satu opsi di atas, atau ketik 'menu'."). Kata `menu`/`kembali` selalu mengarah ke root (kecuali sedang di tengah alur isian — konfirmasi "Batalkan pengisian?" dulu).
- **Batasan input:** panjang teks dipotong 500 karakter; angka luas 1–50.000; nama 2–80; validasi dilakukan di klien dengan pesan error ramah.

#### 9.2.5 Spesifikasi Teknis Ringkas
- Tipe node: `bot` (teks), `choices` (quick replies → nodeId), `input` (text/number, validasi, opsional-skip), `summary` (render ringkasan + aksi), `action` (buka URL / bangun pesan WA / navigasi), `end`.
- Data flow di `flows.ts` (typed) memakai placeholder `{{nama}}` dari jawaban; data perusahaan (layanan, proyek, klien, kontak, wilayah) diambil dari `src/data/*`, bukan hard-coded di skrip UI.
- Tidak ada `eval`, tidak ada HTML mentah dari input pengguna (semua di-escape oleh framework). Pesan WA di-encode dengan `encodeURIComponent`.
- Tidak ada pelacakan isi percakapan.

### 9.3 Form Ringan → WhatsApp (`/kontak` dan blok CTA terkait)

**Field:**

| Field | Wajib | Validasi | Keterangan |
|---|---|---|---|
| Nama | Ya | 2–80 karakter | Label + placeholder contoh |
| Kebutuhan / layanan | Ya | salah satu: Konstruksi & Sipil, Arsitektur & Desain Interior, HVAC & ME, Maintenance Fasilitas, Lainnya | Select |
| Luas area (m²) | Tidak | angka 1–50.000 | Opsional |
| Lokasi proyek | Tidak | teks maks 120 | Opsional |
| Pesan | Tidak | teks maks 500 | Opsional |

- Tombol submit: **"Kirim via WhatsApp"**. Aksi: susun pesan (format Lampiran B) → buka `https://wa.me/6282321257972?text=…` di tab baru (`target="_blank" rel="noopener"`). **Tidak ada request jaringan ke server, tidak ada penyimpanan, tidak ada email.**
- Validasi inline saat blur/submit; error fokus ke field pertama yang salah; `aria-describedby` untuk teks bantuan/error.
- Catatan di bawah tombol: "Anda akan diarahkan ke WhatsApp dengan pesan yang sudah terisi."
- Setelah submit sukses (tab WA terbuka), tampilkan status "Membuka WhatsApp…" + tautan cadangan.
- Tombol WA langsung (tanpa form) tetap tersedia di halaman Kontak.

---

## 10. Data, Konten & Aset

### 10.1 Portofolio — Konsolidasi (Sesuai Keputusan Ronde 3)

Sumber: konten & foto existing. Tidak ada nama klien, lokasi, atau angka baru yang dikarang. Label "Rekam jejak proyek yang ditangani founder" dipertahankan.

**A. Proyek terdokumentasi (5 entri):**

| # | Slug | Judul (setelah perbaikan ejaan) | Kategori | Lokasi (existing) | Ruang lingkup (ringkas) | Foto (dari aset existing) |
|---|---|---|---|---|---|---|
| 1 | `instalasi-ducting-clean-room-karawang` | Instalasi Ducting & Clean Room Positive Pressure | HVAC-R & ME | Karawang (perusahaan battery) | Instalasi ducting clean room dan clean room positive pressure | Ducting clean room (1), Clean room positive pressure (2) |
| 2 | `tab-perusahaan-battery-karawang` | Proses TAB (Testing, Adjusting & Balancing) | HVAC-R & ME | Karawang (perusahaan battery) | TAB sistem tata udara fasilitas industri battery | TAB (2) |
| 3 | `inspection-material-data-center-jakarta` | Inspection Material Copper Pipe & AC Unit | HVAC-R & ME | Jakarta (data center) | Inspeksi material pipa tembaga & unit AC data center | Inspection (2) |
| 4 | `instalasi-ahu-dx-cikarang` | Instalasi AHU DX System | HVAC-R & ME | Cikarang (perusahaan LCD) | Instalasi AHU DX system fasilitas industri | AHU DX (2) |
| 5 | `desain-arsitektur-3d-interior` | Perancangan Arsitektur 3D & Desain Interior | Arsitektur & Interior | — (tidak disebut di sumber) | Perancangan arsitektur 3D & desain interior | `kamar-satu.webp`, `kamar-dua.webp`, `hvac-3d-satu.webp` (dari folder Portofolio Puji & Portofolio HVAC) |

Catatan: entri duplikat 02/03 di halaman lama digabung menjadi entri #2; typo judul diperbaiki; "Perusahaan Battery/LCD/Pharmacy" dipakai sebagai deskriptor tanpa mengklaim nama klien. Kolom "Lokasi" yang tidak ada di sumber ditampilkan "—".

**B. Galeri "Dokumentasi Lain" (12 foto, tanpa detail klien):**
- 10 foto `Other Portofolio` (`other-satu` s.d. `other-sepuluh`; perbaiki nama file `oother-tiga.webp` → `other-tiga.webp`).
- 2 foto troubleshooting dari `Portofolio Yayan` dengan keterangan yang memang ada di sumber: "Troubleshooting Airconditioning System — Perusahaan Pharmacy, Cikarang".
- Ditampilkan dalam grid + lightbox modal (fokus terkurung, Esc menutup, panah kiri/kanan, `alt` deskriptif netral).

### 10.2 Data Perusahaan (single source of truth: `src/data/site.ts`)

| Data | Nilai yang dipublikasikan |
|---|---|
| Nama | PT TriArch Megah Indonesia |
| Tagline | One Stop Construction & Maintenance Expertise *(ejaan "Experties" diperbaiki)* |
| Bidang | Konstruksi & sipil, arsitektur & desain interior, sistem tata udara (HVAC-R) & ME, pemeliharaan fasilitas |
| Badan hukum | Perseroan Terbatas (PT Persekutuan Modal) |
| Kantor operasional | Bekasi, Jawa Barat, Indonesia |
| WhatsApp | 082321257972 (tautan: `https://wa.me/6282321257972`) |
| Email / jam operasional / sosial media | **Tidak dipublikasikan** (tidak tersedia datanya) |
| Legalitas | Teks saja (nama PT, bentuk badan hukum, nomor AHU, bidang usaha, kantor) + keterangan NIB & SK PT tersedia; tanpa nomor NPWP/NIB/SK dan tanpa gambar dokumen |
| Founder | Dwiyan Adani (Founder & CEO), Albilizar Rafly Hartana (Chief Commercial & HR Officer), Hafizharauf Anwari M. (Chief Operating Officer) + foto di `Foto Founder/` |
| Klien (rekam jejak founder) | Samsung Electronics Indonesia, HLI Green Power, Taeyoung Industri Indonesia, KT&G Indonesia, New Optics Indonesia, Woojin Hanbit |
| Brand HVAC didukung | Daikin, Samsung, LG, Gree (+ logo lain di `Brand Trusted/` bila layak tampil) |
| KPI homepage | `50+` Perusahaan Dilayani · `5` Top-Tier Company · `15+` Trusted Partner (angka existing, dipertahankan) |
| Nilai PRISMA | Professionalism, Reliability, Integrity, Sustainability, Mastery & Modern |
| Wilayah layanan | Basis Bekasi; melayani Jabodetabek, Karawang–Cikarang, dan Ciayumajakuning (dari konten existing) |

### 10.3 Aset & Optimasi
- Pindahkan hanya aset terpilih ke `public/images/` dengan nama kebab-case yang bersih (mis. `public/images/portfolio/...`, `public/images/founders/...`, `public/images/clients/...`, `public/images/hero/...`).
- **Gunakan `.webp` saja**; abaikan pasangan `.jpeg` duplikat. Konversi `hvac-3d-satu.jpg` dan logo PNG bila perlu; kompres `background-hero.webp` (2,6 MB) dan foto hero lain ke target ≤ 250–300 KB per gambar (resolusi maks 1920px lebar).
- Setiap `<img>`: `width`/`height` atau `aspect-ratio` (mencegah CLS), `alt` deskriptif Bahasa Indonesia, `loading="lazy"` + `decoding="async"` kecuali hero/LCP (`fetchpriority="high"`, eager).
- Logo: `Logo/logo-triarch.webp` untuk header/footer + favicon; sediakan penanganan badge kontras (7.4) hingga varian resmi tersedia.
- OG image statis 1200×630 di `public/og/` (satu default + per halaman utama) memakai foto hero & tipografi DS.
- `Legalitas/`, `Background/24–27.webp`, file `.jpeg` duplikat, dan aset tak terpakai tidak ikut ke `public/`.

### 10.4 Migrasi, Pembersihan & Arsip
- Proyek Astro dibangun di **root repo** (`src/`, `public/`, `package.json`, `astro.config.mjs`). Folder `Website File/` tetap dipertahankan sebagai arsip sementara (tidak dibaca build dan tidak ikut ter-deploy), dihapus setelah pemilik menyetujui situs baru.
- Artefak lama tidak dimigrasikan: modal Source Code & Copy Code, iframe `chrome-extension://`, widget audio, CSS inline 318 KB, Tailwind CDN, FontAwesome CDN, skrip RAB mati.
- Redirect Vercel (`vercel.json`): `/portofolio-gedung.html` → `/portofolio`, `/index.html` → `/` (308).
- Pengaturan Vercel (dilakukan pemilik saat rilis): root directory = root repo, framework Astro, build `npm run build`, output `dist`, domain yang sudah ada dipertahankan. **Tidak ada push/deploy sebelum pemilik menginstruksikan.**

### 10.5 Nada Bahasa & Copywriting
- Bahasa Indonesia, profesional, ringkas, tidak berlebihan. Sapa pembaca dengan "Anda".
- Perbaikan ejaan wajib: "Experties" → "Expertise"; "DUCTIING" → "Ducting"; "Sytem" → "System"; "Moder" → "Modern"; "Perushaan" → "Perusahaan"; "Kawaranga" → "Karawang"; "kalkulator estimasi" konsisten.
- Tidak menambah testimoni, jumlah proyek, penghargaan, atau sertifikasi yang tidak ada di konten existing.
- Label disclaimer estimasi & "bukan penawaran resmi" konsisten di semua permukaan (halaman Simulasi, PNG, pesan WA).

### 10.6 SEO & Analitik
- **Per halaman:** `<title>` unik (≤ 60 karakter), meta description (≤ 160 karakter), canonical, `og:title/description/image`, `twitter:card`. `<html lang="id">`.
- Contoh title: Beranda "PT TriArch Megah Indonesia — Konstruksi, Arsitektur & HVAC-R Terpadu"; Tentang "Tentang Kami — PT TriArch Megah Indonesia"; Layanan "Layanan Konstruksi, Arsitektur, HVAC & Maintenance"; Portofolio "Portofolio Proyek — PT TriArch Megah Indonesia"; Simulasi "Simulasi Estimasi HVAC & Biaya Proyek"; Kontak "Kontak — PT TriArch Megah Indonesia".
- **Structured data (JSON-LD):** `Organization` (nama, url, logo, description, `address` = Bekasi / Jawa Barat / ID, `contactPoint` telepon `+62-823-2125-7972`, `areaServed`, `knowsAbout` layanan), `WebSite` (inLanguage `id`), `BreadcrumbList` di halaman turunan. **Tanpa** `AggregateRating`, tanpa alamat jalan fiktif, tanpa `sameAs` sosmed.
- `sitemap-index.xml` via `@astrojs/sitemap`; `robots.txt` mengizinkan seluruh halaman + menunjuk sitemap. Domain produksi diambil dari env `PUBLIC_SITE_URL` (fallback URL Vercel).
- **Tanpa Google Business Profile**, tanpa GA4, tanpa Meta Pixel. **Vercel Web Analytics** (tanpa cookie iklan, tanpa banner) digunakan bila fitur tersedia di proyek Vercel; catat page view (dan custom event bila paket mendukung: `wa_click`, `sim_run`, `sim_download_png`, `sim_share`, `chat_open`, `chat_wa_handoff`).

---

## 11. Kebutuhan Non-Fungsional

### 11.1 Performa
| Metrik | Target |
|---|---|
| Lighthouse mobile (halaman konten) | Performance ≥ 90, Accessibility ≥ 95, SEO ≥ 95, Best Practices ≥ 95 |
| Core Web Vitals mobile | LCP < 2,5 dtk, CLS < 0,1, INP < 200 ms |
| JavaScript awal per halaman | ≤ 120 KB gzip (tidak termasuk modul Simulasi/Chatbot yang di-lazy-load saat dibutuhkan) |
| Modul Simulasi (on `/simulasi`) | ≤ 80 KB gzip tambahan (termasuk html-to-image, qrcode, mesin kalkulator) |
| Modul Chatbot | ≤ 20 KB gzip, dimuat saat peluncur diklik / idle |
| Font | Self-hosted (Fontsource), subset latin, `font-display: swap`, preload hanya font hero/heading |
| Gambar | WebP, responsif (`srcset`/`sizes`), hero LCP ≤ 300 KB, gambar lain lazy-load |
| Pihak ketiga saat runtime | Nol (tidak ada CDN Tailwind/FontAwesome/script eksternal; analytics Vercel first-party) |

### 11.2 Aksesibilitas (WCAG 2.1 AA)
- Struktur landmark (`header`, `nav`, `main`, `footer`), satu `h1` per halaman, hierarki heading benar, skip-link "Lewati ke konten".
- Semua fitur dapat dioperasikan keyboard; fokus terlihat jelas (ring `--color-accent-600` 2px, offset 2px); urutan fokus logis.
- Kontras teks ≥ 4,5:1 (normal) / ≥ 3:1 (teks besar & komponen UI); tidak mengandalkan warna saja untuk status.
- Form: `<label>` eksplisit, `aria-describedby`, `aria-invalid`, pesan error teks; tab mode memakai pola `tablist`/`tab`/`tabpanel` dengan navigasi panah.
- Widget chatbot: `role="dialog"`, fokus terkurung, `Esc` menutup, `aria-live` untuk pesan.
- `prefers-reduced-motion: reduce` mematikan animasi non-esensial (termasuk Lenis & slideshow otomatis).
- Gambar memiliki `alt` bermakna; gambar dekoratif `alt=""`.

### 11.3 Kompatibilitas
- 2 versi terakhir Chrome, Edge, Firefox, Safari; iOS Safari 15+; Android Chrome.
- Graceful degradation: tanpa JavaScript halaman konten & tautan WA tetap terbaca; Clipboard/Web Share/html-to-image yang tidak didukung jatuh ke fallback masing-masing.

### 11.4 Privasi & Keamanan
- Tidak ada backend, database, cookie, atau penyimpanan lokal data pengunjung; tidak ada email/form eksternal.
- Parameter URL simulasi hanya berisi nilai teknis simulasi (tanpa nama/nomor/telepon).
- Semua tautan eksternal `rel="noopener noreferrer"`; tidak ada `eval`/`innerHTML` dari input pengguna.
- Header keamanan dasar di `vercel.json` (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` membatasi kamera/mikrofon/lokasi).
- Tidak ada secret/API key di repo.

### 11.5 Maintainability
- TypeScript strict; komponen Astro kecil & modular; data terpisah dari tampilan (`src/data`); mesin kalkulator murni (pure function) tanpa ketergantungan DOM.
- Pengujian unit (Vitest) untuk: keempat mesin kalkulator (contoh input → output), codec URL (encode/decode/round-trip/invalid), pembuat kode simulasi, pembuat pesan WhatsApp. Pengujian build (`astro check`, `npm run build`) dan audit Lighthouse manual per rilis.
- Lint & format konsisten (ESLint + Prettier atau Biome).

---

## 12. Acceptance Criteria

### AC-01 — Fondasi & Design System
- [ ] Proyek Astro + Tailwind di root repo; `npm run build` sukses tanpa error; output statis di `dist/`.
- [ ] Token warna, tipografi, spacing, radius, motion dari `design_system.md` terpasang di tema; tidak ada nilai warna brand baru di luar DS + token semantik Lampiran E.
- [ ] Tidak ada Tailwind CDN, FontAwesome CDN, atau CSS inline 318 KB.
- [ ] Header adaptif (transparan di hero → putih blur saat scroll), drawer mobile dapat dioperasikan keyboard, Esc menutup.
- [ ] `design_system.md` tidak diubah isinya.

### AC-02 — Halaman & Navigasi
- [ ] Route `/`, `/tentang-kami`, `/layanan`, `/portofolio`, `/portofolio/[slug]`, `/simulasi`, `/kontak`, dan halaman 404 tampil dengan konten sesuai Bagian 6.
- [ ] Semua tautan internal berfungsi (tanpa `#` kosong); tautan eksternal memakai `noopener`.
- [ ] Tidak ada typo daftar 10.5 yang tersisa di halaman.
- [ ] Tampilan responsif 360px–1440px tanpa scroll horizontal; nav mobile & desktop konsisten.

### AC-03 — Portofolio
- [ ] `/portofolio` menampilkan 5 proyek terdokumentasi + filter kategori yang berfungsi.
- [ ] Setiap proyek memiliki halaman detail `/portofolio/[slug]` dengan galeri, metadata, proyek terkait, CTA WA berisi nama proyek.
- [ ] Galeri Dokumentasi Lain berisi 12 foto dengan lightbox yang dapat ditutup Esc/klik luar dan navigasi panah.
- [ ] Tidak ada data klien/lokasi baru yang dikarang; lokasi kosong ditampilkan "—".
- [ ] Tidak ada gambar bersumber dari folder `Legalitas/` yang tampil.

### AC-04 — Simulasi Umum
- [ ] `/simulasi` memiliki 4 tab mode dan mode aktif tercermin di URL (`?mode=`).
- [ ] Mengubah input memperbarui hasil secara real-time; URL ikut diperbarui (parameter sesuai Lampiran B, default tidak wajib ditulis).
- [ ] Membuka URL simulasi di tab baru menghasilkan nilai input & hasil yang sama.
- [ ] Parameter tidak valid/asing → fallback ke default + banner halus; tidak ada error console.
- [ ] Tampilan hasil selalu memuat: headline rentang/nilai, metrik pendukung, asumsi, dasar acuan, kode simulasi, stempel waktu, disclaimer.
- [ ] Tidak ada rincian line-item/BoQ di UI maupun PNG.

### AC-05 — Tiap Mode Kalkulator
- [ ] Mode AC: default 9 m² residensial → 6.300 BTU/hr, rentang 5.700–7.000 BTU/hr (dibulatkan ke atas kelipatan 100), rekomendasi ± 0,75 PK.
- [ ] Mode AC: menaikkan `tinggi`, `penghuni`, `watt`, atau `matahari` menaikkan hasil secara proporsional sesuai rumus Lampiran A.
- [ ] Mode RAB: default 36 m² residensial menengah bangun baru tanpa desain → Rp 126 jt – Rp 198 jt (Rp 3,5–5,5 jt/m²).
- [ ] Mode RAB: `desain=1` menambahkan rentang Rp 5,4 jt – Rp 12,6 jt pada default; `kelas=premium` mengalikan 1,35; `renovasi` mengalikan 1,10.
- [ ] Mode Instalasi HVAC & Maintenance: hasil sesuai rumus & faktor Lampiran A; rentang min selalu ≤ maks.
- [ ] Semua mesin lulus unit test dengan minimal 3 kasus uji per mode (default, batas atas/bawah, kombinasi faktor).

### AC-06 — Unduh PNG
- [ ] Tombol "Unduh Gambar (PNG)" menghasilkan file `simulasi-{mode}-{kode}.png` 2160×2700 px (logis 1080×1350 @2x) berisi seluruh elemen Bagian 9.1.8 termasuk QR yang memindai ke URL simulasi aktif.
- [ ] Unduhan bekerja tanpa mengisi data apa pun, di Chrome/Edge/Firefox/Safari desktop dan iOS Safari 15+.
- [ ] Bila render gagal, muncul pesan error + saran fallback; halaman tidak crash.
- [ ] Teks di PNG tidak terpotong (diuji untuk hasil jutaan/miliaran rupiah dan angka BTU besar).

### AC-07 — Bagikan & WhatsApp
- [ ] "Salin Link" menyalin URL simulasi lengkap + toast konfirmasi; fallback tersedia.
- [ ] "Bagikan ke WhatsApp" membuka `wa.me/?text=…` dengan ringkasan + URL; "Konsultasikan via WhatsApp" membuka `wa.me/6282321257972?text=…` dengan ringkasan + URL + kode simulasi.
- [ ] Semua tautan WA membawa pesan ter-encode benar (spasi, baris baru, simbol Rp/±).
- [ ] `navigator.share` dipakai bila tersedia; jika tidak, tombol tidak ditampilkan.

### AC-08 — Chatbot
- [ ] Peluncur tampil di semua halaman; klik membuka panel; Esc/klik tutup menutup panel dan mengembalikan fokus.
- [ ] Menu utama menampilkan 8 topik; semua topik dapat diselesaikan tanpa jalan buntu dan selalu tersedia "Menu utama"/"Konsultasi via WhatsApp".
- [ ] Alur Estimasi Biaya membuka `/simulasi?mode=…` dengan parameter yang diisi pengguna (mis. AC: `area` & `tipe`).
- [ ] Alur survei mengumpulkan 7 langkah, memvalidasi input, menampilkan ringkasan, menghasilkan pesan WA ke `6282321257972`, dan menyediakan tautan cadangan.
- [ ] "Mulai ulang" mengosongkan state; menutup halaman/refresh tidak menyisakan data (tidak ada localStorage/cookie).
- [ ] Tidak ada panggilan jaringan/LLM; skrip chatbot dimuat lazy (tidak ada di bundel awal halaman konten).
- [ ] Kata kunci di root memetakan ke topik; input tak dikenal → fallback ramah.

### AC-09 — Form Kontak → WhatsApp
- [ ] Field & validasi sesuai 9.3; submit membuka `wa.me/6282321257972?text=…` dengan format Lampiran B tanpa request jaringan lain.
- [ ] Error inline muncul untuk field wajib kosong; fokus pindah ke field error pertama.
- [ ] Tidak ada data yang dikirim/di-simpan ke server.

### AC-10 — SEO & Analitik
- [ ] Setiap halaman memiliki title unik, meta description, canonical, OG/Twitter tags, dan gambar OG 1200×630 yang dapat diakses.
- [ ] JSON-LD Organization + WebSite valid (lolos validator Rich Results/Schema), tanpa rating/klaim palsu; BreadcrumbList di halaman turunan.
- [ ] `sitemap-index.xml` & `robots.txt` dapat diakses dan memuat seluruh route publik.
- [ ] Redirect `/portofolio-gedung.html` → `/portofolio` dan `/index.html` → `/` aktif (diuji di preview/vercel dev).
- [ ] Tidak ada script GA4, Meta Pixel, atau Google Business Profile.

### AC-11 — Non-Fungsional
- [ ] Audit Lighthouse mobile untuk `/`, `/simulasi`, `/portofolio` memenuhi target 11.1 (atau penyimpangan dicatat & disetujui).
- [ ] Uji keyboard-only untuk navigasi, tab simulasi, form, chatbot, dan lightbox lulus tanpa jebakan fokus.
- [ ] `prefers-reduced-motion` menonaktifkan Lenis, slideshow otomatis, dan animasi reveal.
- [ ] Axe/Lighthouse accessibility ≥ 95; tidak ada pelanggaran kontras kritis.

### AC-12 — Proses & Batasan
- [ ] Tidak ada `git push`, deploy Vercel, atau perubahan pengaturan Vercel yang dilakukan agen tanpa instruksi eksplisit pemilik.
- [ ] Tidak ada perubahan pada `design_system.md`.
- [ ] Semua rate estimasi berada di `src/data/rates.ts` dan ditandai status validasi.
- [ ] Folder `Website File/` masih utuh sebagai arsip sampai pemilik menyetujui penghapusan.

---

## 13. Tahapan Rilis (Urutan Kerja)

| Tahap | Deliverable | Gate |
|---|---|---|
| **0. Fondasi** | Scaffold Astro + Tailwind, token DS, layout dasar, komponen UI Lampiran E, `site.ts` | `npm run dev` lokal tampil; build sukses |
| **1. Konten & Halaman** | Beranda, Tentang Kami, Layanan, Kontak (statis, form WA) | Review konten & ejaan oleh pemilik |
| **2. Portofolio** | Data proyek (content collection), listing + filter, detail dinamis, galeri + lightbox, aset webp teroptimasi | Semua slug dapat diakses; gambar teroptimasi |
| **3. Simulasi** | 4 mesin kalkulator + unit test, UI tab, sinkronisasi URL, kartu hasil, PNG, share, WA | AC-04 s.d. AC-07 lulus |
| **4. Chatbot** | Engine + seluruh flow, widget, lazy load, integrasi WA | AC-08 lulus |
| **5. Penyempurnaan** | Motion GSAP/Lenis, audit aksesibilitas, performa, SEO/JSON-LD, sitemap, redirect, header keamanan | AC-10, AC-11 lulus |
| **6. Serah Terima** | Laporan QA, daftar validasi tarif, panduan menjalankan lokal & build | Pemilik memeriksa; **push/deploy hanya bila pemilik memerintahkan** |

Fase 2 (di luar PRD ini): Simulasi Hemat Energi (kWh/Rp, SNI 6390 COP, tarif PLN), versi bahasa Inggris, integrasi analytics lanjutan.

---

## 14. Risiko & Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Koefisien estimasi (draft) tidak sesuai harga pasar | Kehilangan kepercayaan / salah kira | Semua tarif di satu file berverisi & bertanggal; label "estimasi awal"; pemilik memvalidasi sebelum rilis; mudah diubah tanpa menyentuh logika |
| Angka publik dianggap penawaran resmi | Risiko hukum/ekspektasi | Disclaimer di UI, PNG, pesan WA, dan FAQ; tanpa line-item |
| Animasi GSAP + Lenis berat di perangkat lemah | LCP/INP buruk, patah-patah | Lenis hanya pointer halus; lazy init saat idle; hanya properti GPU; nonaktifkan dengan reduced-motion; anggaran JS |
| Render PNG berbeda antar browser (font, QR, ukuran) | Gambar rusak/kosong | Tunggu `document.fonts.ready`; logo/QR data URL; uji lintas browser; fallback pesan + salin link |
| `html-to-image` gagal di iOS Safari lama | Tidak bisa unduh | Fallback Web Share/salin link + panduan screenshot |
| Klien WhatsApp/webview memblokir `window.open` | Lead gagal | Tautan cadangan yang dapat diklik setelah tombol ditekan; gunakan anchor nyata untuk tombol WA |
| Batas kemampuan Vercel Web Analytics (custom event) | Metrik klik tak terukur | Minimal page view; event kustom opsional bila paket mendukung |
| Ganti struktur repo (root Astro) mengganggu proyek Vercel lama | Deploy gagal saat rilis | Panduan pengaturan Vercel (root directory, build command, output); redirect `vercel.json`; pengujian `vercel dev` sebelum push |
| Konten/klaim lama keliru dipertahankan | Risiko kredibilitas | Konsolidasi hanya dari data existing; label "rekam jejak founder"; tanpa angka/testimoni baru |
| Aset gambar besar | Performa buruk | Konversi & kompresi webp; hanya aset terpilih masuk `public/` |

---

## 15. Hal yang Perlu Divalidasi Pemilik (Sebelum Rilis Publik)

1. **Tabel koefisien estimasi (Lampiran A)** — angka final untuk 4 mode, terutama tarif RAB per tipe bangunan, faktor kelas/renovasi, tarif instalasi HVAC, dan retainer maintenance.
2. **Perubahan pembulatan kapasitas AC** — dari pembulatan terdekat (kode lama) menjadi pembulatan ke atas kelipatan 0,25 PK agar kapasitas tidak kurang.
3. **Varian logo terang/gelap** — bila tersedia; jika tidak, penanganan badge dipakai.
4. **Domain produksi** — untuk `PUBLIC_SITE_URL` (canonical, sitemap, OG URL, QR).
5. **Penghapusan arsip `Website File/`** setelah situs baru disetujui.
6. **Ketersediaan Vercel Web Analytics** pada paket proyek Vercel saat ini (jika tidak tersedia, analitik dianggap tidak aktif tanpa pengganti).

---

## 16. Riwayat Keputusan (Decision Log)

| # | Keputusan | Sumber |
|---|---|---|
| 1 | Simulasi = 1 halaman dengan 4 mode (AC, RAB, Instalasi HVAC, Maintenance); Hemat Energi fase 2 | Ronde 1 Q1, Ronde 2 Q1 |
| 2 | Chatbot rule-based sepenuhnya (opsi A), client-side, tanpa LLM | Ronde 1 Q2, Ronde 2 Q5 |
| 3 | Stack Astro + Tailwind, kode modular, hosting Vercel | Ronde 1 Q3, Q8 |
| 4 | 6 halaman + template detail portofolio | Ronde 1 Q4 |
| 5 | Bahasa Indonesia saja; tanpa language switcher | Ronde 1 Q5, Ronde 3 Q2 |
| 6 | `design_system.md` di root sebagai acuan visual tunggal; PRD memuat ekstensi komponen | Ronde 1 Q6, Ronde 2 Q6 |
| 7 | Legalitas teks + Nomor AHU; gambar dokumen (SK, NPWP, NIB) tidak ditampilkan | Ronde 1 Q6 |
| 8 | Semua form ringan → pesan WhatsApp langsung; tanpa Netlify Forms/email | Ronde 1 Q7 |
| 9 | Kontak menampilkan info yang ada saja (Bekasi, WA); tanpa email/jam/sosmed | Ronde 1 Q8, Ronde 2 Q7 |
| 10 | SEO dasar tanpa Google Business Profile; tanpa Meta Pixel; Vercel Web Analytics | Ronde 1 Q9, Ronde 2 Q8 |
| 11 | Data estimasi makro saja (tanpa rincian/BoQ); angka awal disusun, pemilik memvalidasi | Ronde 2 Q2 |
| 12 | Hasil mengacu pada prinsip SNI 6390:2020 & Permen PUPR 8/2023 dengan disclaimer | Ronde 2 Q3 |
| 13 | PNG 1080×1350 + share link stateless + WA share; tanpa gating | Ronde 2 Q4 |
| 14 | Chatbot 8 topik + alur survei diperluas sesuai info situs | Ronde 2 Q5 |
| 15 | Motion DS penuh (GSAP + Lenis) dengan pengaman performa; hero slideshow foto (tanpa video) | Ronde 3 Q1 |
| 16 | Portofolio: 5 proyek terdokumentasi + galeri 12 foto; hanya `.webp`; typo diperbaiki; KPI existing dipertahankan | Ronde 3 Q3 |
| 17 | Tidak push/deploy tanpa instruksi pemilik | Ronde 1 Q8 |

---

## Lampiran A — Data Estimasi Awal (Draft v0.1, 24 Des 2026)

> Semua angka di bawah adalah **draft estimasi makro** yang disimpan di `src/data/rates.ts` (field `version`, `effectiveFrom`, `status: 'draft-perlu-validasi'`). Logika kalkulator membaca tabel ini; tidak ada tarif di kode tampilan. **Output tidak pernah menampilkan line-item/BoQ.** Semua hasil **belum termasuk PPN**. Pembulatan tampilan: **AC** — kedua batas rentang dibulatkan ke atas ke kelipatan 100 BTU/hr; **rupiah** — batas minimum dibulatkan ke bawah dan batas maksimum ke atas pada 0,1 jt.

### A.1 Kapasitas AC (`ac`)

| Konstanta | Nilai |
|---|---|
| Beban dasar per m² | Residensial `700` BTU/hr/m² · Komersial `900` · Industri `900` |
| Tinggi acuan | `3` m; faktor tinggi = `tinggi / 3` (input 2,5–6 m → faktor 0,833–2,0) |
| Faktor paparan matahari | Rendah `0,95` · Sedang `1,00` · Tinggi `1,10` |
| Beban penghuni | `500` BTU/hr per orang |
| Beban peralatan | `3,412` BTU/hr per watt |
| Konversi PK | `1 PK = 10.000` BTU/hr |
| Rentang hasil | `±10%` dari total |
| Rekomendasi PK | `ceil(total / 10.000 / 0,25) × 0,25`, minimum `0,5 PK` |

**Rumus:** `total = (area × bebanPerM2 × (tinggi/3) × faktorMatahari) + (penghuni × 500) + (watt × 3,412)`

**Contoh 1 (default):** 9 m², residensial, tinggi 3, 0 penghuni, 0 W, matahari sedang → `9×700×1×1 = 6.300`; rentang `5.670→5.700` s.d. `6.930→7.000` BTU/hr; PK `0,63 → 0,75 PK`.

**Contoh 2:** 36 m², komersial, tinggi 3, 4 penghuni, 500 W, sedang → `32.400 + 2.000 + 1.706 = 36.106` BTU/hr; rentang `32.500 – 39.800` BTU/hr; PK `3,61 → 3,75 PK`.

### A.2 Estimasi RAB (`rab`)

Tarif dasar per m² (kelas Menengah, bangun baru):

| Tipe bangunan | Min (jt/m²) | Maks (jt/m²) |
|---|---|---|
| Residensial | 3,5 | 5,5 |
| Komersial / perkantoran | 4,5 | 7,0 |
| Industri | 4,0 | 6,5 |

| Faktor | Nilai |
|---|---|
| Kelas kualitas | Standar `0,80` · Menengah `1,00` · Premium `1,35` |
| Jenis pekerjaan | Baru `1,00` · Renovasi `1,10` |
| Jasa desain arsitektur/interior (opsional) | `0,15 – 0,35` jt/m² |

**Rumus:** `konstruksi = luas × tarif × faktorKelas × faktorJenis`; `desain = luas × 0,15–0,35 jt` bila dipilih; total = konstruksi + desain.

**Contoh 1 (default):** 36 m² residensial menengah baru tanpa desain → `Rp 126 jt – Rp 198 jt` (Rp 3,5–5,5 jt/m²). Dengan desain → `Rp 131,4 jt – Rp 210,6 jt`.
**Contoh 2:** 500 m² komersial menengah baru → `Rp 2,25 M – Rp 3,5 M`.

### A.3 Estimasi Instalasi HVAC (`hvac`)

| Komponen | Nilai |
|---|---|
| Tarif dasar terpasang | `0,8 – 1,5` jt/m² |
| Jenis sistem | Split Wall `0,80` · Cassette/Floor Standing `1,00` · Ducting Split `1,20` · VRV/VRF `1,35` · AHU/DX `1,50` |
| Kondisi | Gedung baru `1,00` · Retrofit/renovasi `1,15` |

**Rumus:** `total = luas × (0,8 – 1,5 jt) × faktorSistem × faktorKondisi`.
**Contoh (default):** 36 m², split, baru → `Rp 23,0 jt – Rp 43,2 jt`.

### A.4 Maintenance Retainer (`maintenance`)

| Komponen | Nilai |
|---|---|
| Tarif dasar | `0,05 – 0,12` jt/m²/bulan (preventive, 1×/bulan) |
| Cakupan | Preventive `1,00` · Semi-Comprehensive `1,30` · Comprehensive `1,80` |
| Frekuensi kunjungan | 1×/bulan `1,00` · 2×/bulan `1,25` · 4×/bulan `1,60` |

**Rumus:** `bulanan = luas × (0,05–0,12 jt) × faktorCakupan × faktorFrekuensi`; `tahunan = bulanan × 12`.
**Contoh (default):** 100 m², semi, 1×/bulan → `Rp 6,5 jt – Rp 15,6 jt / bulan`; tahunan `Rp 78,0 jt – Rp 187,2 jt`.

### A.5 Asumsi Baku yang Ditampilkan
- AC: "Beban dasar 700/900 BTU/hr/m²; 1 PK ≈ 10.000 BTU/hr; tinggi plafon acuan 3 m; bukan perhitungan beban pendinginan rinci (CLTD/RTS); mengacu pada prinsip SNI 6390:2020."
- RAB: "Mencakup pekerjaan konstruksi, biaya umum, dan keuntungan wajar; belum termasuk PPN, lahan, perizinan, furniture & peralatan; mengacu pada prinsip Permen PUPR No. 8/2023 (AHSP; biaya tidak langsung 10–15%)."
- HVAC: "Estimasi makro per m²; mencakup unit standar, material instalasi dasar, jasa pasang; belum termasuk PPN, pekerjaan sipil/struktur, ducting berat, unit khusus."
- Maintenance: "Estimasi makro; belum termasuk PPN, suku cadang penggantian besar, perbaikan kerusakan berat."
- Umum: "Estimasi awal, bukan penawaran resmi. Hasil aktual perlu survei dan perhitungan teknis."

---

## Lampiran B — Spesifikasi URL, Kode Simulasi & Format Pesan WhatsApp

### B.1 Parameter URL per Mode (semua nilai di-encode URI)

| Mode | Parameter | Nilai valid | Default |
|---|---|---|---|
| `ac` | `area`, `tipe`, `tinggi`, `penghuni`, `watt`, `matahari` | area 1–1000; tipe `residensial\|komersial\|industri`; tinggi 2.5–6; penghuni 0–500; watt 0–50000; matahari `rendah\|sedang\|tinggi` | 9; `residensial`; 3; 0; 0; `sedang` |
| `rab` | `luas`, `bangunan`, `jenis`, `kelas`, `desain` | luas 1–50000; bangunan `residensial\|komersial\|industri`; jenis `baru\|renovasi`; kelas `standar\|menengah\|premium`; desain `0\|1` | 36; `residensial`; `baru`; `menengah`; `0` |
| `hvac` | `luas`, `sistem`, `kondisi` | luas 1–50000; sistem `split\|kasett\|dukting\|vrv\|ahu`; kondisi `baru\|retrofit` | 36; `split`; `baru` |
| `maintenance` | `luas`, `cakupan`, `frekuensi` | luas 1–50000; cakupan `preventive\|semi\|comprehensive`; frekuensi `1\|2\|4` | 100; `semi`; `1` |

Contoh: `/simulasi?mode=ac&area=36&tipe=komersial&penghuni=4&watt=500`; `/simulasi?mode=rab&luas=36&bangunan=residensial&kelas=premium&desain=1`.

Aturan: parameter yang sama dengan default boleh dihilangkan; parameter tidak dikenal diabaikan; nilai di luar rentang di-clamp; mode tidak valid → `ac`.

### B.2 Kode Simulasi
`SIM-{MODE}-{HASH6}` dengan `MODE ∈ {AC, RAB, HVAC, MNT}`; `HASH6` = 6 karakter base36 huruf besar dari hash FNV-1a 32-bit atas string kanonik `mode|k=v&k=v…` (kunci diurutkan alfabetis, nilai ternormalisasi). Deterministik: input sama → kode sama.

### B.3 Template Pesan WhatsApp
Semua tautan: `https://wa.me/6282321257972?text=<encoded>` (perusahaan) atau `https://wa.me/?text=<encoded>` (bagikan bebas).

**Konsultasi hasil simulasi:**
```
Halo PT TriArch Megah Indonesia, saya ingin konsultasi hasil simulasi:
- Mode: {nama mode}
- Kode: {KODE}
- Ringkasan: {headline hasil}
- Link simulasi: {URL}
Mohon info lebih lanjut. Terima kasih.
```

**Bagikan simulasi (penerima bebas):**
```
Coba simulasi {nama mode} dari PT TriArch Megah Indonesia:
{headline hasil}
{URL}
```

**Chatbot — survei/konsultasi:**
```
Halo PT TriArch Megah Indonesia, saya ingin menjadwalkan konsultasi/survei:
- Nama: {nama}
- Layanan: {layanan}
- Jenis bangunan: {jenis bangunan}
- Luas area: {luas atau "-"} m²
- Lokasi: {lokasi}
- Target waktu: {target}
- Catatan: {catatan atau "-"}
```

**Form kontak:**
```
Halo PT TriArch Megah Indonesia, saya ingin berkonsultasi:
- Nama: {nama}
- Kebutuhan: {kebutuhan}
- Luas area: {luas atau "-"} m²
- Lokasi: {lokasi atau "-"}
- Pesan: {pesan atau "-"}
```

**CTA langsung per konteks:** `Halo PT TriArch Megah Indonesia, saya ingin berkonsultasi mengenai {konteks}.` (konteks = layanan/sektor/nama proyek).

---

## Lampiran C — Arsitektur Teknis & Struktur Folder Modular

### C.1 Stack
- **Astro** (versi stabil terbaru saat implementasi, output `static`) + **Tailwind CSS** (CSS-first, token DS via `@theme`/CSS variables) + **TypeScript** strict.
- **Motion:** `gsap` + `gsap/ScrollTrigger`, `lenis` (dimuat dinamis, hanya bila `prefers-reduced-motion` tidak aktif; Lenis hanya pointer halus).
- **Simulasi:** modul murni TypeScript + `html-to-image` + library QR ringan (mis. `qrcode`) — semuanya di-lazy-load saat masuk `/simulasi`.
- **Font:** `@fontsource-variable/plus-jakarta-sans`, `@fontsource-variable/inter`, `@fontsource-variable/jetbrains-mono`.
- **SEO:** `@astrojs/sitemap`.
- **Analitik:** `@vercel/analytics` (opsional, hanya bila diaktifkan di proyek Vercel).
- **Ikon:** SVG inline (tanpa FontAwesome).
- **Tes:** Vitest untuk mesin & util.

### C.2 Struktur Folder
```
/
├─ PRD.md                     (dokumen ini)
├─ design_system.md           (acuan visual — tidak diubah)
├─ astro.config.mjs
├─ package.json
├─ tsconfig.json
├─ vercel.json                (redirect + header keamanan)
├─ public/
│  ├─ images/
│  │  ├─ hero/ …              (webp teroptimasi)
│  │  ├─ portfolio/[slug]/ …  (webp teroptimasi)
│  │  ├─ founders/ … clients/ … logo/ …
│  ├─ og/ …                   (OG image 1200×630)
│  ├─ favicon.*  robots.txt
├─ src/
│  ├─ pages/
│  │  ├─ index.astro
│  │  ├─ tentang-kami.astro
│  │  ├─ layanan.astro
│  │  ├─ kontak.astro
│  │  ├─ simulasi.astro
│  │  ├─ portofolio/index.astro
│  │  ├─ portofolio/[slug].astro
│  │  └─ 404.astro
│  ├─ layouts/
│  │  └─ BaseLayout.astro     (head SEO, header, footer, skip-link, slot)
│  ├─ components/
│  │  ├─ layout/ (Header, MobileDrawer, Footer, MegaMenuLayanan)
│  │  ├─ ui/ (Button, Input, Select, Textarea, Tabs, Badge, Alert, Accordion, Modal, Toast, Breadcrumb, SectionHeading, KpiCounter)
│  │  ├─ sections/ (Hero, ProfilKpi, LayananGrid, PortofolioBernomor, PrismaGrid, KlienBrand, SimulasiTeaser, CtaPenutup, FounderGrid, LegalitasTeks)
│  │  ├─ portfolio/ (ProjectCard, Gallery, Lightbox)
│  │  └─ seo/ (BaseHead, JsonLd)
│  ├─ features/
│  │  ├─ simulator/
│  │  │  ├─ Simulator.astro   (shell UI, tab, panel input, kartu hasil)
│  │  │  ├─ engines/ (ac.ts, rab.ts, hvac.ts, maintenance.ts, index.ts)
│  │  │  ├─ format.ts         (Intl id-ID, format rupiah ringkas, BTU, PK)
│  │  │  ├─ urlState.ts       (encode/decode/validasi parameter)
│  │  │  ├─ code.ts           (kode simulasi deterministik)
│  │  │  ├─ resultCard.ts     (render DOM kartu PNG)
│  │  │  ├─ download.ts       (html-to-image, fonts.ready, QR)
│  │  │  ├─ share.ts          (clipboard, wa.me, navigator.share)
│  │  │  └─ types.ts
│  │  └─ chatbot/
│  │     ├─ ChatWidget.astro  (launcher + panel)
│  │     ├─ engine.ts         (state machine)
│  │     ├─ flows.ts          (definisi topik & langkah)
│  │     ├─ keywords.ts       (pemetaan kata kunci root)
│  │     └─ types.ts
│  ├─ content.config.ts       (schema koleksi portofolio)
│  ├─ content/portfolio/*.md  (5 proyek: frontmatter + konten)
│  ├─ data/
│  │  ├─ site.ts              (identitas, kontak, url)
│  │  ├─ rates.ts             (Lampiran A — satu-satunya sumber tarif)
│  │  ├─ services.ts          (4 sektor + ruang lingkup)
│  │  ├─ founders.ts          (3 founder)
│  │  ├─ clients.ts           (klien & brand)
│  │  ├─ gallery.ts           (12 foto dokumentasi lain)
│  │  └─ faq.ts
│  ├─ lib/
│  │  ├─ wa.ts                (buildWhatsAppUrl, builder pesan)
│  │  ├─ motion.ts            (init GSAP/Lenis + reduced-motion)
│  │  ├─ seo.ts               (title/desc/OG default)
│  │  └─ analytics.ts         (track opsional Vercel)
│  └─ styles/
│     ├─ global.css           (token DS, Tailwind, base)
│     └─ motion.css
├─ tests/ (engines, urlState, code, wa)
└─ Website File/              (arsip sementara — tidak dibaca build)
```

### C.3 Kontrak Modul Simulasi
```ts
type SimMode = 'ac' | 'rab' | 'hvac' | 'maintenance';

interface SimulationResult {
  mode: SimMode;
  code: string;                       // SIM-AC-XXXXXX
  params: Record<string, string | number | boolean>;
  headline: { label: string; value: string };
  metrics: { label: string; value: string }[];   // maks 3
  assumptions: string[];              // maks 4
  references: string[];
  disclaimer: string;
  ratesVersion: string;
}
// Setiap engine murni: hitung(params) -> SimulationResult (tanpa DOM)
```
- `urlState.ts` = satu-satunya tempat pemetaan query ↔ state; `history.replaceState` (debounce) agar URL selalu dapat dibagikan.
- `resultCard.ts` merender kartu 1080×1350 dari `SimulationResult` + `params` agar isi PNG identik dengan kartu di halaman.

### C.4 Build, Lint, Tes & Git
- Perintah: `npm run dev`, `npm run build`, `npm run preview`, `npm run test`, `npm run check`, `npm run lint`.
- **Git:** commit lokal boleh dengan pesan jelas; **`git push` dan deploy Vercel hanya atas instruksi eksplisit pemilik.** Tidak mengubah pengaturan proyek Vercel.

---

## Lampiran D — SEO Teknis, Redirect & Analitik

- `astro.config.mjs`: `site: process.env.PUBLIC_SITE_URL ?? 'https://<domain-vercel>'`, integrasi sitemap, `output: 'static'`.
- `BaseHead.astro`: title, description, canonical (`new URL(Astro.url.pathname, site)`), OG (`og:type`, `og:title`, `og:description`, `og:image` absolut 1200×630, `og:locale id_ID`), Twitter card, theme-color.
- JSON-LD: `Organization` + `WebSite` global; `BreadcrumbList` di `/tentang-kami`, `/layanan`, `/portofolio`, `/portofolio/[slug]`, `/simulasi`, `/kontak`; `ItemList` proyek di `/portofolio`.
- `vercel.json`:
  - `redirects`: `/portofolio-gedung.html` → `/portofolio` (308), `/index.html` → `/` (308).
  - `headers`: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`; cache immutable untuk `/_astro/*`.
- `robots.txt` statis: `User-agent: *`, `Allow: /`, `Sitemap: <site>/sitemap-index.xml`.
- Analitik: `@vercel/analytics` (`inject()`), tanpa GA4, tanpa Meta Pixel, tanpa Google Business Profile. Event kustom (opsional, bila paket mendukung): `wa_click`, `sim_run`, `sim_download_png`, `sim_share`, `chat_open`, `chat_wa_handoff`.

---

## Lampiran E — Ekstensi Komponen Design System

> Melengkapi `design_system.md` (tidak mengubah file tersebut). Semua nilai diturunkan dari token DS.

### E.1 Token Semantik Tambahan (untuk state & feedback)
| Token | Nilai | Penggunaan |
|---|---|---|
| `--color-focus` | `#0052CC` (`--color-accent-600`) | Ring fokus 2px, offset 2px |
| `--color-info-bg` | `rgba(0,82,204,0.08)` | Callout info |
| `--color-success-text` | `#05603A` | Teks sukses (kontras ≥ 4,5:1) |
| `--color-success-bg` | `#E7F6EE` | Latar sukses |
| `--color-warning-text` | `#7A4E00` | Teks peringatan/disclaimer |
| `--color-warning-bg` | `#FBF3E2` | Latar disclaimer (aksen gold tipis) |
| `--color-danger-text` | `#B42318` | Teks error |
| `--color-danger-bg` | `#FEECEB` | Latar error |
| `--shadow-overlay` | `0 24px 64px rgba(11,13,17,0.24)` | Modal/drawer/panel chatbot |
| `--font-mono` | `"JetBrains Mono", ui-monospace, monospace` | Angka hasil, kode simulasi, indeks |

### E.2 Komponen & State
| Komponen | Spesifikasi ringkas |
|---|---|
| **Button** | Primary: `--color-primary-900` bg, putih, pill (`--radius-pill`) atau `--radius-sm` untuk aksi form; hover memakai pola text-swap DS + ikon panah bergeser 4px. Secondary: outline hairline `--border-hairline`. Ghost/text: tanpa latar. Ukuran tinggi 40/48/52 px; padding horizontal 20/24/28 px. State: hover, active, focus-visible (ring `--color-focus`), disabled (opacity 50%), loading (spinner + teks tetap). |
| **Input / Select / Textarea** | Tinggi 48 px, radius 4 px, border 1px hairline, bg `--surface-base`, label 14 px medium `--text-primary`, helper 12 px `--text-secondary`. Focus: border `--color-focus` + ring 2px 20% opacity. Error: border `--color-danger-text`, teks error 12 px + ikon. Disabled: bg `--surface-muted`. |
| **Tabs (mode simulasi)** | `role="tablist"`; item pill/segmented: aktif = bg `--color-primary-900` teks putih; nonaktif = teks `--text-secondary` + hover bg `--surface-muted`; navigasi panah kiri/kanan, `Home/End`; panel `role="tabpanel"` dengan `aria-labelledby`. |
| **Badge / Chip** | Pill, 12 px, tinggi 28–32 px; kategori: bg `--surface-muted` + teks `--text-secondary`; aksen: bg tint `--color-accent-600` 10% + teks `--color-accent-600`; quick-reply chatbot: outline hairline, hover bg `--surface-muted`. |
| **Alert / Callout** | Radius 12 px, border kiri 3 px berwarna semantik, bg semantik; dipakai untuk disclaimer (warning), error validasi (danger), info (info), sukses (success). |
| **Accordion bernomor** | Item dengan indeks mono `01`, `02`, garis pemisah hairline, ikon plus/minus berputar (transform); satu panel terbuka pada satu waktu (opsional); `aria-expanded`, `aria-controls`. |
| **Card** | Radius 12 px, border hairline, bg `--surface-base`; di atas latar gelap: bg `rgba(255,255,255,0.04)` + border `rgba(255,255,255,0.12)`; tanpa drop-shadow berat. |
| **Kartu Hasil Simulasi** | Varian Card dengan headline angka besar (Plus Jakarta Sans 700 / JetBrains Mono untuk angka), grid metrik hairline, chip asumsi, blok acuan + disclaimer, aksi berjajar (wrap di mobile). |
| **Modal / Lightbox / Drawer** | Overlay `rgba(11,13,17,0.6)` + blur 8 px; panel radius 12 px, bg `--surface-base`, `--shadow-overlay`; fokus terkurung, Esc menutup, klik overlay menutup (kecuali drawer form yang punya perubahan belum tersimpan); mobile: bottom sheet radius atas 12 px. |
| **Toast** | Pojok bawah-tengah (mobile) / kanan atas (desktop), bg `--color-primary-900`, teks putih, radius pill, durasi 3 dtk, `aria-live="polite"`. |
| **Breadcrumb** | Teks 12–14 px `--text-secondary`, pemisah `/`, item terakhir `--text-primary`; `aria-current="page"`. |
| **Widget Chatbot** | Lihat 9.2.2; launcher 56 px `--color-primary-900`/`--color-accent-600`, ikon garis putih; panel radius 12 px desktop / sheet penuh mobile; header `--color-primary-900`; bubble bot `--surface-muted`, bubble pengguna `--color-accent-600`/putih; input teks 48 px dengan tombol kirim. |
| **Fokus & gerak** | Semua interaktif memakai `:focus-visible` ring `--color-focus`; transisi memakai token motion DS; semua animasi tunduk `prefers-reduced-motion`. |

---

*Dokumen ini adalah acuan implementasi. Setiap perubahan lingkup setelah tahap ini dicatat sebagai revisi PRD.*





