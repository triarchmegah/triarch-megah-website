export const SITE = {
  name: 'PT TriArch Megah Indonesia',
  shortName: 'TriArch',
  wordmark: 'TRIARCH',
  wordmarkSub: 'MEGAH INDONESIA',
  tagline: 'One Stop Construction & Maintenance Expertise',
  legalForm: 'Perseroan Terbatas (PT Persekutuan Modal)',
  ahu: 'AHU-A134994.AH.01.30.Tahun 2026',
  businessField:
    'Konstruksi, Arsitektur, Desain Interior, Instalasi HVAC, dan Perdagangan Penunjang',
  description:
    'PT TriArch Megah Indonesia menghadirkan sinergi keahlian teknik sipil, estetika perancangan ruang, dan rekayasa HVAC-R untuk fasilitas perkantoran, komersial, residensial, hingga industri yang kokoh dan fungsional.',
  url: (import.meta.env.PUBLIC_SITE_URL || 'https://triarch-megah-website.vercel.app').replace(/\/$/, ''),
  wa: {
    display: '082321257972',
    intl: '6282321257972',
    href: 'https://wa.me/6282321257972'
  },
  office: {
    city: 'Bekasi',
    region: 'Jawa Barat',
    country: 'Indonesia',
    display: 'Bekasi, Jawa Barat, Indonesia',
    short: 'Bekasi, Jawa Barat'
  },
  areaServed: ['Jabodetabek', 'Karawang–Cikarang', 'Ciayumajakuning'],
  areaServedText: 'Berbasis di Bekasi, Jawa Barat. Melayani proyek di Jabodetabek, Karawang–Cikarang, dan wilayah Ciayumajakuning.',
  legal: [
    { label: 'Nama Perusahaan', value: 'PT TriArch Megah Indonesia' },
    { label: 'Bentuk Badan Hukum', value: 'Perseroan Terbatas (PT Persekutuan Modal)' },
    {
      label: 'Bidang Usaha Utama',
      value: 'Konstruksi, Arsitektur, Desain Interior, Instalasi HVAC, dan Perdagangan Penunjang'
    },
    { label: 'Kantor Operasional', value: 'Bekasi, Jawa Barat, Indonesia' }
  ],
  kpi: [
    { value: 50, suffix: '+', label: 'Perusahaan Dilayani' },
    { value: 5, suffix: '', label: 'Top-Tier Company' },
    { value: 15, suffix: '+', label: 'Trusted Partner' }
  ]
} as const;

export const NAV = [
  { label: 'Beranda', href: '/' },
  { label: 'Tentang Kami', href: '/tentang-kami' },
  { label: 'Layanan', href: '/layanan', mega: true },
  { label: 'Portofolio', href: '/portofolio' },
  { label: 'Simulasi', href: '/simulasi' },
  { label: 'Kontak', href: '/kontak' }
] as const;
