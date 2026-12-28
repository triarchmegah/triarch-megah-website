export interface Client {
  name: string;
  sector: string;
  description: string;
  logo: string;
}

export const CLIENTS: Client[] = [
  {
    name: 'Samsung Electronics Indonesia',
    sector: 'Elektronik & Manufaktur',
    description: 'Proyek instalasi dan pemeliharaan sistem tata udara serta HVAC komersial fasilitas pabrik.',
    logo: '/images/clients/samsung-electronics.webp'
  },
  {
    name: 'HLI Green Power',
    sector: 'EV Battery & Energi',
    description: 'Penanganan sistem mekanikal dan tata udara fasilitas industri energi dan baterai kendaraan listrik.',
    logo: '/images/clients/hli-green-power.webp'
  },
  {
    name: 'Taeyoung Industri Indonesia',
    sector: 'Industri Tembakau',
    description: 'Instalasi dan rekayasa sistem pendingin udara khusus fasilitas pengolahan industri tembakau.',
    logo: '/images/clients/taeyoung.webp'
  },
  {
    name: 'KT&G Indonesia',
    sector: 'Industri Tembakau',
    description: 'Manajemen kontrol suhu, ventilasi, dan pemeliharaan perangkat tata udara pabrik skala besar.',
    logo: '/images/clients/ktg.webp'
  },
  {
    name: 'New Optics Indonesia',
    sector: 'Manufaktur Presisi',
    description: 'Pengawasan teknis dan instalasi sistem pendingin ruangan produksi berstandar presisi tinggi.',
    logo: '/images/clients/new-optics.webp'
  },
  {
    name: 'Woojin Hanbit',
    sector: 'Industri & Manufaktur',
    description: 'Solusi dan eksekusi mekanikal HVAC serta perawatan fasilitas pabrik sektor industri terkait.',
    logo: '/images/clients/woojin-hanbit.webp'
  }
];

export const BRANDS = [
  { name: 'Daikin', logo: '/images/clients/daikin.webp' },
  { name: 'Samsung', logo: '/images/clients/samsung-electronics.webp' },
  { name: 'LG', logo: '/images/clients/lg-electronics.webp' },
  { name: 'Gree', logo: '/images/clients/gree.webp' }
];
