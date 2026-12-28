export interface GalleryItem {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
  wide?: boolean;
}

export const GALLERY: GalleryItem[] = [
  {
    src: '/images/gallery/01.webp',
    alt: 'Pekerja memasang dinding blok bangunan',
    caption: 'Pekerjaan pemasangan dinding & struktur',
    width: 1280,
    height: 1280
  },
  {
    src: '/images/gallery/02.webp',
    alt: 'Pemasangan rangka atap dan pekerjaan mekanikal',
    caption: 'Pemasangan rangka atap & pekerjaan mekanikal',
    width: 1280,
    height: 1280
  },
  {
    src: '/images/gallery/03.webp',
    alt: 'Instalasi ducting dan sistem tata udara',
    caption: 'Instalasi ducting & sistem tata udara',
    width: 1400,
    height: 1400
  },
  {
    src: '/images/gallery/04.webp',
    alt: 'Pekerjaan struktur dan pondasi bangunan',
    caption: 'Pekerjaan struktur & pondasi',
    width: 720,
    height: 720
  },
  {
    src: '/images/gallery/05.webp',
    alt: 'Perakitan sistem perpipaan',
    caption: 'Perakitan sistem perpipaan',
    width: 1400,
    height: 1400
  },
  {
    src: '/images/gallery/06.webp',
    alt: 'Pemodelan 3D sistem mekanikal bangunan',
    caption: 'Pemodelan 3D (BIM) sistem mekanikal',
    width: 1139,
    height: 632,
    wide: true
  },
  {
    src: '/images/gallery/07.webp',
    alt: 'Pemasangan ducting di area plafon',
    caption: 'Pemasangan ducting di area plafon',
    width: 1400,
    height: 1400
  },
  {
    src: '/images/gallery/08.webp',
    alt: 'Pekerjaan struktur kolom dan balok',
    caption: 'Pekerjaan struktur kolom & balok',
    width: 1400,
    height: 1400
  },
  {
    src: '/images/gallery/09.webp',
    alt: 'Instalasi perpipaan dan katup',
    caption: 'Instalasi perpipaan & katup',
    width: 1280,
    height: 1280
  },
  {
    src: '/images/gallery/10.webp',
    alt: 'Pengecekan ruang panel dan instalasi',
    caption: 'Pengecekan ruang panel & instalasi',
    width: 1400,
    height: 1400
  },
  {
    src: '/images/gallery/11.webp',
    alt: 'Troubleshooting sistem AC di area rooftop',
    caption: 'Troubleshooting Airconditioning System — Perusahaan Pharmacy, Cikarang',
    width: 1280,
    height: 960
  },
  {
    src: '/images/gallery/12.webp',
    alt: 'Tim teknis memeriksa unit pendingin di lapangan',
    caption: 'Troubleshooting Airconditioning System — Perusahaan Pharmacy, Cikarang',
    width: 960,
    height: 1280
  }
];
