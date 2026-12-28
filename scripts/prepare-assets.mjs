// Menyiapkan aset teroptimasi dari folder arsip "Website File" ke public/images.
// Jalankan ulang dengan: npm run assets
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SRC = path.join(ROOT, 'Website File');
const OUT = path.join(ROOT, 'public');
const IMG = path.join(OUT, 'images');

fs.mkdirSync(IMG, { recursive: true });

async function ensure(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

async function toWebp(src, dest, { width, height, fit = 'inside', quality = 78, position = 'centre' } = {}) {
  await ensure(path.dirname(dest));
  let p = sharp(src).rotate();
  if (width || height) {
    p = p.resize({ width, height, fit, position, withoutEnlargement: true });
  }
  await p.webp({ quality, effort: 5 }).toFile(dest);
  const stat = fs.statSync(dest);
  console.log(`${path.relative(ROOT, dest).padEnd(72)} ${Math.round(stat.size / 1024)} KB`);
}

// ---------- Logo: buat latar transparan dari logo hitam-putih ----------
async function makeTransparentLogo(src) {
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const out = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const lum = Math.max(r, g, b);
    // Warna tetap; alpha mengikuti luminance agar latar hitam menjadi transparan.
    const alpha = Math.min(255, Math.round(lum));
    out[i] = r;
    out[i + 1] = g;
    out[i + 2] = b;
    out[i + 3] = alpha;
  }
  return { data: out, info };
}

async function prepareLogos() {
  const logoSrc = path.join(SRC, 'Logo', 'logo-triarch.webp');
  const { data, info } = await makeTransparentLogo(logoSrc);
  const full = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .trim({ threshold: 8 })
    .png()
    .toBuffer();

  const fullMeta = await sharp(full).metadata();
  await ensure(path.join(IMG, 'logo'));
  await sharp(full)
    .resize({ height: 520, withoutEnlargement: true })
    .webp({ quality: 86 })
    .toFile(path.join(IMG, 'logo', 'triarch-logo-vertical.webp'));

  // Mark (lengkungan) dari area atas logo asli
  const markCrop = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .extract({ left: 60, top: 80, width: 960, height: 640 })
    .png()
    .toBuffer();
  const mark = await sharp(markCrop).trim({ threshold: 8 }).png().toBuffer();
  await sharp(mark).resize({ height: 360, withoutEnlargement: true }).webp({ quality: 86 }).toFile(path.join(IMG, 'logo', 'triarch-mark.webp'));

  // Favicon: mark putih di atas kotak navy
  const markBuf = await sharp(mark).resize({ width: 360, height: 360, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  const fav = await sharp({ create: { width: 512, height: 512, channels: 4, background: '#0A1628' } })
    .composite([{ input: markBuf, gravity: 'centre' }])
    .png()
    .toBuffer();
  await sharp(fav).resize(512, 512).png().toFile(path.join(OUT, 'favicon.png'));
  await sharp(fav).resize(180, 180).png().toFile(path.join(OUT, 'apple-touch-icon.png'));
  await sharp(fav).resize(32, 32).png().toFile(path.join(OUT, 'favicon-32.png'));
  console.log('logo selesai', fullMeta.width, 'x', fullMeta.height);
  return path.join(IMG, 'logo', 'triarch-mark.webp');
}

// ---------- Foto & hero ----------
async function preparePhotos() {
  await toWebp(path.join(SRC, 'Background', 'background-hero.webp'), path.join(IMG, 'hero', 'hero-1.webp'), { width: 2000, height: 1300, fit: 'cover', position: 'centre', quality: 74 });
  await toWebp(path.join(SRC, 'Background', '25.webp'), path.join(IMG, 'hero', 'hero-2.webp'), { width: 1920, height: 1080, fit: 'cover', quality: 74 });
  await toWebp(path.join(SRC, 'Background', '22.webp'), path.join(IMG, 'hero', 'hero-3.webp'), { width: 1920, height: 1080, fit: 'cover', quality: 74 });
  await toWebp(path.join(SRC, 'Background', '26.webp'), path.join(IMG, 'sections', 'cta-bg.webp'), { width: 1600, height: 760, fit: 'cover', quality: 72 });
  await toWebp(path.join(SRC, 'Background', '23.webp'), path.join(IMG, 'sections', 'simulasi-bg.webp'), { width: 1600, height: 760, fit: 'cover', quality: 72 });

  // Founder
  await toWebp(path.join(SRC, 'Foto Founder', 'foto-yayan.jpg'), path.join(IMG, 'founders', 'dwiyan-adani.webp'), { width: 720, height: 900, fit: 'cover', position: 'top', quality: 78 });
  await toWebp(path.join(SRC, 'Foto Founder', 'foto-billy.jpg'), path.join(IMG, 'founders', 'albilizar-rafly-hartana.webp'), { width: 720, height: 900, fit: 'cover', position: 'top', quality: 78 });
  await toWebp(path.join(SRC, 'Foto Founder', 'foto-hapid.jpg'), path.join(IMG, 'founders', 'hafizharauf-anwari.webp'), { width: 720, height: 900, fit: 'cover', position: 'top', quality: 78 });
}

// ---------- Portofolio ----------
async function preparePortfolio() {
  const y = (f) => path.join(SRC, 'Portofolio Yayan', f);
  const jobs = [
    ['instalasi-ducting-clean-room-karawang', 1, y('instalasi-ducting-clean-room-hli.webp')],
    ['instalasi-ducting-clean-room-karawang', 2, y('Installation-Clean-Room-Positive-Pressure.webp')],
    ['instalasi-ducting-clean-room-karawang', 3, y('Installation-Clean-Room-Positive-Pressure-dua.webp')],
    ['tab-perusahaan-battery-karawang', 1, y('TAB-Perusahaan-Battery-Karawang.webp')],
    ['tab-perusahaan-battery-karawang', 2, y('TAB-Perusahaan-Battery-Karawang-Dua.webp')],
    ['inspection-material-data-center-jakarta', 1, y('Inspection-Material-Copper-Pipe-Airconditioning-Unit-Data-Center-Jakarta.webp')],
    ['inspection-material-data-center-jakarta', 2, y('Inspection-Material-Copper-Pipe-Airconditioning-Unit-Data-Center-Jakarta-Dua.webp')],
    ['instalasi-ahu-dx-cikarang', 1, y('Installation-AHU-DX-Sytem-Perusahaan-LCD-Cikarang.webp')],
    ['instalasi-ahu-dx-cikarang', 2, y('Installation-AHU-DX-Sytem-Perusahaan-LCD-Cikarang-Dua.webp')],
    ['desain-arsitektur-3d-interior', 1, path.join(SRC, 'Portofolio Puji', 'kamar-satu.webp')],
    ['desain-arsitektur-3d-interior', 2, path.join(SRC, 'Portofolio Puji', 'kamar-dua.webp')],
    ['desain-arsitektur-3d-interior', 3, path.join(SRC, 'Portofolio HVAC', 'hvac-3d-satu.jpg')]
  ];
  for (const [slug, n, src] of jobs) {
    await toWebp(src, path.join(IMG, 'portfolio', slug, `${n}.webp`), { width: 1600, height: 1600, fit: 'inside', quality: 76 });
  }
}

// ---------- Galeri dokumentasi lain ----------
async function prepareGallery() {
  const otherDir = path.join(SRC, 'Other Portofolio');
  const order = ['other-satu.webp', 'other-dua.webp', 'oother-tiga.webp', 'other-empat.webp', 'other-lima.webp', 'other-enam.webp', 'other-tujuh.webp', 'other-delapan.webp', 'other-sembilan.webp', 'other-sepuluh.webp'];
  let i = 1;
  for (const f of order) {
    await toWebp(path.join(otherDir, f), path.join(IMG, 'gallery', `${String(i).padStart(2, '0')}.webp`), { width: 1400, height: 1400, fit: 'inside', quality: 74 });
    i++;
  }
  const y = (f) => path.join(SRC, 'Portofolio Yayan', f);
  await toWebp(y('Troubleshooting-Airconditioning-System-Perushaan-Pharmacy-Cikarang.webp'), path.join(IMG, 'gallery', '11.webp'), { width: 1400, height: 1400, fit: 'inside', quality: 74 });
  await toWebp(y('Troubleshooting-Airconditioning-System-Perushaan-Pharmacy-Cikarang-Dua.webp'), path.join(IMG, 'gallery', '12.webp'), { width: 1400, height: 1400, fit: 'inside', quality: 74 });
}

// ---------- Logo klien & brand ----------
async function prepareClients() {
  const b = path.join(SRC, 'Brand Trusted');
  const map = [
    ['samsung-electronics.webp', '10.png'],
    ['lg-electronics.webp', '11.png'],
    ['gree.webp', '12.png'],
    ['daikin.webp', '13.png'],
    ['hli-green-power.webp', '14.png'],
    ['taeyoung.webp', '15.png'],
    ['ktg.webp', '16.png'],
    ['new-optics.webp', '17.png'],
    ['woojin-hanbit.webp', '18.png']
  ];
  for (const [out, src] of map) {
    await ensure(path.join(IMG, 'clients'));
    const p = sharp(path.join(b, src))
      .trim({ threshold: 10 })
      .resize({ width: 300, height: 120, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 90 });
    await p.toFile(path.join(IMG, 'clients', out));
    console.log('clients/' + out);
  }
}

// ---------- OG image ----------
function svgEscape(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

async function makeOg(slug, { eyebrow, title, subtitle }, bg, markPath) {
  const W = 1200, H = 630;
  const bgBuf = await sharp(bg).resize(W, H, { fit: 'cover', position: 'centre' }).modulate({ brightness: 0.55 }).jpeg().toBuffer();
  const mark = await sharp(markPath).resize({ height: 86, withoutEnlargement: true }).png().toBuffer();
  const overlay = Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#0A1628" stop-opacity="0.96"/>
        <stop offset="0.62" stop-color="#0A1628" stop-opacity="0.82"/>
        <stop offset="1" stop-color="#0A1628" stop-opacity="0.45"/>
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#g)"/>
    <rect x="72" y="440" width="96" height="4" fill="#C5A059"/>
    <text x="72" y="128" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" letter-spacing="4" fill="#C5A059">${svgEscape(eyebrow)}</text>
    <text x="72" y="238" font-family="Arial, Helvetica, sans-serif" font-size="64" font-weight="700" fill="#FFFFFF">${svgEscape(title[0])}</text>
    ${title[1] ? `<text x="72" y="316" font-family="Arial, Helvetica, sans-serif" font-size="64" font-weight="700" fill="#FFFFFF">${svgEscape(title[1])}</text>` : ''}
    <text x="72" y="400" font-family="Arial, Helvetica, sans-serif" font-size="26" fill="#D5DBE3">${svgEscape(subtitle)}</text>
    <text x="72" y="560" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" letter-spacing="2" fill="#FFFFFF">PT TRIARCH MEGAH INDONESIA</text>
    <text x="72" y="594" font-family="Arial, Helvetica, sans-serif" font-size="18" fill="#AEB8C6">One Stop Construction &amp; Maintenance Expertise</text>
  </svg>`);
  const markComp = { input: mark, left: W - 160, top: 62 };
  await ensure(path.join(OUT, 'og'));
  await sharp(bgBuf)
    .composite([{ input: overlay }, markComp])
    .png()
    .toFile(path.join(OUT, 'og', `${slug}.png`));
  console.log(`og/${slug}.png`);
}

async function prepareOg() {
  const markPath = path.join(IMG, 'logo', 'triarch-mark.webp');
  const hero = path.join(SRC, 'Background', 'background-hero.webp');
  const hero25 = path.join(SRC, 'Background', '25.webp');
  const hero22 = path.join(SRC, 'Background', '22.webp');
  await makeOg('default', { eyebrow: 'PT TRIARCH MEGAH INDONESIA', title: ['Konstruksi, Arsitektur', '& Tata Udara Terpadu'], subtitle: 'Solusi terintegrasi untuk gedung, industri, dan fasilitas Anda.' }, hero, markPath);
  await makeOg('tentang', { eyebrow: 'TENTANG KAMI', title: ['Profil, Visi & Misi,', 'Nilai PRISMA'], subtitle: 'Sinergi teknik sipil, arsitektur, dan HVAC-R.' }, hero25, markPath);
  await makeOg('layanan', { eyebrow: 'LAYANAN', title: ['Konstruksi, Arsitektur,', 'HVAC & Maintenance'], subtitle: 'Empat sektor layanan utama dalam satu pintu.' }, hero22, markPath);
  await makeOg('portofolio', { eyebrow: 'PORTOFOLIO', title: ['Rekam Jejak Proyek', 'yang Ditangani Founder'], subtitle: 'Dokumentasi pekerjaan HVAC-R, arsitektur, dan interior.' }, hero25, markPath);
  await makeOg('simulasi', { eyebrow: 'SIMULASI', title: ['Estimasi Kapasitas AC,', 'RAB, HVAC & Maintenance'], subtitle: 'Hitung rentang estimasi, unduh, dan bagikan hasilnya.' }, hero22, markPath);
  await makeOg('kontak', { eyebrow: 'KONTAK', title: ['Konsultasi Proyek', 'via WhatsApp'], subtitle: 'Bekasi, Jawa Barat, Indonesia · 082321257972' }, hero, markPath);
}

const mark = await prepareLogos();
await preparePhotos();
await preparePortfolio();
await prepareGallery();
await prepareClients();
await prepareOg();
console.log('Selesai. Mark:', mark);
