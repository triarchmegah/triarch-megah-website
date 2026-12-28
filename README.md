# Website PT TriArch Megah Indonesia

Website company profile multi-halaman berbasis Astro + Tailwind CSS, dengan Simulasi Estimasi Proyek dan Chatbot Asisten Virtual. Output berupa situs statis yang di-deploy ke Vercel.

## Prasyarat

- Node.js `>=22.23.4` (lihat `.nvmrc`)
- npm

## Menjalankan lokal

```bash
npm ci
npm run dev
```

Perintah lain:

```bash
npm run check   # type check Astro/TypeScript
npm test        # unit test Vitest
npm run build   # build produksi ke dist/
npm run preview # pratinjau hasil build
```

## Environment variable

| Variabel | Deskripsi | Default |
|---|---|---|
| `PUBLIC_SITE_URL` | URL publik situs untuk canonical, sitemap, OG URL, dan robots.txt | `https://triarch-megah-website.vercel.app` |

Set `PUBLIC_SITE_URL` di Vercel (Production) dan, bila perlu, sebagai GitHub Actions variable `PUBLIC_SITE_URL`.

## Vercel

Konfigurasi produksi ada di `vercel.json`:

- Framework: Astro
- Install: `npm ci`
- Build: `npm run build`
- Output: `dist`
- Redirect legacy: `/index.html` → `/`, `/portofolio-gedung.html` → `/portofolio`
- Header keamanan dasar dan cache immutable untuk `/_astro/*`

Pengaturan proyek Vercel: root directory = root repo, Node.js 22, dan domain produksi dipertahankan. Folder arsip `Website File/`, dokumen internal, serta file AI/agent tidak ikut diunggah karena tercantum di `.vercelignore`.

## CI/CD (GitHub Actions)

Workflow: `.github/workflows/ci-cd.yml`

- **Pull request**: menjalankan `npm ci`, `npm run check`, `npm test`, dan `npm run build`.
- **Push ke `main` / manual dispatch**: setelah CI lulus, deploy production ke Vercel.

Deploy via GitHub Actions membutuhkan repository secrets:

| Secret | Cara mendapatkan |
|---|---|
| `VERCEL_TOKEN` | Vercel Dashboard → Account Settings → Tokens |
| `VERCEL_ORG_ID` | Hasil `vercel link` / `.vercel/project.json` |
| `VERCEL_PROJECT_ID` | Hasil `vercel link` / `.vercel/project.json` |

Jika ketiga secret belum di-set, job deploy akan dilewati dengan aman (CI tetap hijau). Bila proyek Vercel sudah terhubung ke repo GitHub melalui integrasi Git Vercel, push ke `main` juga otomatis dideploy oleh Vercel; pilih salah satu jalur deploy agar tidak dobel.
