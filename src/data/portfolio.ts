export interface PortfolioMeta {
  slug: string;
  title: string;
  category: 'hvac' | 'arsitektur';
  categoryLabel: string;
  location: string;
  locationNote?: string;
  shortSummary: string;
}

/**
 * Ringkasan metadata proyek untuk chatbot & tautan lintas halaman.
 * Sumber konten halaman tetap `src/content/portfolio/*.md` — jaga keduanya tetap sinkron.
 */
export const PORTFOLIO_META: PortfolioMeta[] = [
  {
    slug: 'instalasi-ducting-clean-room-karawang',
    title: 'Instalasi Ducting & Clean Room Positive Pressure',
    category: 'hvac',
    categoryLabel: 'HVAC-R & ME',
    location: 'Karawang',
    locationNote: 'Perusahaan battery',
    shortSummary: 'Instalasi ducting clean room dan clean room positive pressure di fasilitas industri baterai.'
  },
  {
    slug: 'tab-perusahaan-battery-karawang',
    title: 'Proses TAB (Testing, Adjusting & Balancing)',
    category: 'hvac',
    categoryLabel: 'HVAC-R & ME',
    location: 'Karawang',
    locationNote: 'Perusahaan battery',
    shortSummary: 'Testing, Adjusting & Balancing sistem tata udara fasilitas industri baterai.'
  },
  {
    slug: 'inspection-material-data-center-jakarta',
    title: 'Inspection Material Copper Pipe & AC Unit',
    category: 'hvac',
    categoryLabel: 'HVAC-R & ME',
    location: 'Jakarta',
    locationNote: 'Data center',
    shortSummary: 'Inspeksi material pipa tembaga dan unit AC pada proyek data center.'
  },
  {
    slug: 'instalasi-ahu-dx-cikarang',
    title: 'Instalasi AHU DX System',
    category: 'hvac',
    categoryLabel: 'HVAC-R & ME',
    location: 'Cikarang',
    locationNote: 'Perusahaan LCD',
    shortSummary: 'Instalasi AHU DX System pada fasilitas industri perusahaan LCD.'
  },
  {
    slug: 'desain-arsitektur-3d-interior',
    title: 'Perancangan Arsitektur 3D & Desain Interior',
    category: 'arsitektur',
    categoryLabel: 'Arsitektur & Interior',
    location: '—',
    shortSummary: 'Perancangan arsitektur 3D dan desain interior dengan visualisasi fotorealistik.'
  }
];
