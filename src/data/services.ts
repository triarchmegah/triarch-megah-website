export interface Service {
  id: string;
  no: string;
  title: string;
  shortTitle: string;
  tagline: string;
  description: string;
  scope: string[];
  simMode: 'ac' | 'rab' | 'hvac' | 'maintenance';
  simLabel: string;
  image: string;
  imageAlt: string;
  chatSummary: string[];
  waContext: string;
}

export const SERVICES: Service[] = [
  {
    id: 'konstruksi-sipil',
    no: '01',
    title: 'Konstruksi & Sipil',
    shortTitle: 'Konstruksi & Sipil',
    tagline: 'Design & Build Terpadu',
    description:
      'Pembangunan dan renovasi gedung perkantoran, hunian, ruko, serta fasilitas komersial dengan eksekusi fisik yang presisi sesuai spesifikasi teknis dan rencana anggaran.',
    scope: [
      'Pembangunan dan renovasi gedung perkantoran, hunian, ruko, serta fasilitas komersial',
      'Pekerjaan struktur beton, fondasi, dan penyelesaian arsitektural',
      'Eksekusi fisik presisi sesuai spesifikasi teknis dan RAB',
      'Komitmen ketat terhadap tenggat waktu penyelesaian proyek'
    ],
    simMode: 'rab',
    simLabel: 'Simulasi Estimasi RAB',
    image: '/images/hero/hero-3.webp',
    imageAlt: 'Pekerjaan struktur dan arsitektural bangunan',
    chatSummary: [
      'Pembangunan dan renovasi gedung perkantoran, hunian, ruko, dan fasilitas komersial.',
      'Pekerjaan struktur beton, fondasi, dan penyelesaian arsitektural.',
      'Estimasi awal biaya konstruksi dapat dihitung lewat simulasi RAB.'
    ],
    waContext: 'layanan Konstruksi & Sipil'
  },
  {
    id: 'arsitektur-interior',
    no: '02',
    title: 'Arsitektur & Desain Interior',
    shortTitle: 'Arsitektur & Interior',
    tagline: 'Perancangan ruang yang fungsional & bernilai estetis',
    description:
      'Perencanaan tata ruang hingga visualisasi 3D fotorealistik — menghadirkan ruang yang fungsional, modern, dan sesuai dengan identitas Anda.',
    scope: [
      'Perencanaan tata ruang (Space Planning) dan Detailed Engineering Design (DED)',
      'Desain interior komersial dan residensial serta pembuatan custom furniture',
      'Pembuatan visualisasi 3D fotorealistik dan animasi presentasi proyek'
    ],
    simMode: 'rab',
    simLabel: 'Simulasi Estimasi RAB',
    image: '/images/portfolio/desain-arsitektur-3d-interior/2.webp',
    imageAlt: 'Visualisasi 3D desain interior kamar tidur modern',
    chatSummary: [
      'Perencanaan tata ruang (Space Planning) dan Detailed Engineering Design (DED).',
      'Desain interior komersial dan residensial serta custom furniture.',
      'Visualisasi 3D fotorealistik dan animasi presentasi proyek.'
    ],
    waContext: 'layanan Arsitektur & Desain Interior'
  },
  {
    id: 'hvac-me',
    no: '03',
    title: 'Sistem Tata Udara (HVAC) & ME',
    shortTitle: 'HVAC & ME',
    tagline: 'Rekayasa mekanikal, elektrikal & tata udara presisi',
    description:
      'Instalasi, perawatan, dan perbaikan sistem pendingin udara untuk kebutuhan komersial, industri, hingga clean room — didukung rekayasa mekanikal dan elektrikal yang terukur.',
    scope: [
      'Instalasi, perawatan, dan perbaikan AC Sentral, Split, Ducting, dan Chiller',
      'Instalasi kelistrikan gedung, pencahayaan, dan jaringan plumbing/sanitasi',
      'Instalasi AHU DX System, VRV/VRF, dan clean room',
      'Proses TAB (Testing, Adjusting & Balancing) sistem tata udara'
    ],
    simMode: 'ac',
    simLabel: 'Simulasi Kapasitas AC',
    image: '/images/portfolio/instalasi-ahu-dx-cikarang/1.webp',
    imageAlt: 'Unit AHU DX System terpasang di ruang mekanikal',
    chatSummary: [
      'Instalasi, perawatan, dan perbaikan AC Sentral, Split, Ducting, dan Chiller.',
      'Instalasi kelistrikan gedung, pencahayaan, dan plumbing/sanitasi.',
      'AHU DX System, VRV/VRF, clean room, dan TAB.'
    ],
    waContext: 'layanan Sistem Tata Udara (HVAC) & ME'
  },
  {
    id: 'maintenance-fasilitas',
    no: '04',
    title: 'Pemeliharaan Fasilitas',
    shortTitle: 'Maintenance Fasilitas',
    tagline: 'Perawatan berkala melalui Maintenance Retainer',
    description:
      'Layanan perawatan gedung terpadu secara berkala melalui kontrak kerja sama (Maintenance Retainer) agar fasilitas Anda tetap andal dan efisien.',
    scope: [
      'Perawatan gedung terpadu secara berkala melalui kontrak kerja sama (Maintenance Retainer)',
      'Inspeksi preventif sistem kelistrikan, mekanikal, dan tata udara secara kontinu',
      'Troubleshooting dan perbaikan sistem pendingin serta utilitas gedung',
      'Optimalisasi efisiensi konsumsi daya peralatan tata udara'
    ],
    simMode: 'maintenance',
    simLabel: 'Simulasi Maintenance Retainer',
    image: '/images/gallery/11.webp',
    imageAlt: 'Teknisi melakukan troubleshooting sistem tata udara di lapangan',
    chatSummary: [
      'Perawatan gedung terpadu berkala melalui kontrak Maintenance Retainer.',
      'Inspeksi preventif kelistrikan, mekanikal, dan tata udara.',
      'Troubleshooting dan optimalisasi efisiensi konsumsi daya.'
    ],
    waContext: 'layanan Pemeliharaan Fasilitas (Maintenance Retainer)'
  }
];

/** Urutan sektor untuk chatbot (label singkat). */
export const SERVICE_OPTIONS = SERVICES.map((s) => ({ label: s.shortTitle, value: s.id }));

/** Ikon ruang lingkup per sektor, sejajar dengan urutan `scope`. */
export const SERVICE_SCOPE_ICONS: Record<string, string[]> = {
  'konstruksi-sipil': ['building', 'layers', 'clipboard-check', 'calendar'],
  'arsitektur-interior': ['ruler', 'pen-tool', 'cube'],
  'hvac-me': ['wind', 'zap', 'layers', 'clipboard-check'],
  'maintenance-fasilitas': ['building', 'shield-check', 'wrench', 'zap']
};
