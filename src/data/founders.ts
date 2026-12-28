export interface Founder {
  slug: string;
  name: string;
  role: string;
  roleShort: string;
  focus: string;
  focusAreas: string[];
  image: string;
  imageAlt: string;
  bio: string;
  highlights: string[];
}

export const FOUNDERS: Founder[] = [
  {
    slug: 'dwiyan-adani',
    name: 'Dwiyan Adani',
    role: 'Founder & Chief Executive Officer (CEO)',
    roleShort: 'Founder & CEO',
    focus: 'HVAC-R & MEP Engineering Specialist',
    focusAreas: ['HVAC-R', 'MEP Engineering', 'Konstruksi Industri'],
    image: '/images/founders/dwiyan-adani.webp',
    imageAlt: 'Dwiyan Adani, Founder & CEO PT TriArch Megah Indonesia',
    bio: 'Memimpin arah strategis korporasi di bidang HVAC-R, MEP Engineering, dan konstruksi industri. Mengarahkan ekspansi bisnis B2B regional Jabodetabek & Ciayumajakuning serta mengawasi operasional penuh perusahaan bersama jajaran direksi.',
    highlights: [
      'Commercial, industrial & clean room',
      'Perhitungan beban pendinginan, estimasi material, seleksi unit HVAC',
      'Instalasi clean room kelas 10.000 dan AHU DX System'
    ]
  },
  {
    slug: 'albilizar-rafly-hartana',
    name: 'Albilizar Rafly Hartana',
    role: 'Chief Commercial & HR Officer',
    roleShort: 'Chief Commercial & HR Officer',
    focus: 'Commercial Strategy & People',
    focusAreas: ['Strategi Komersial', 'Pengembangan SDM', 'Kemitraan Strategis'],
    image: '/images/founders/albilizar-rafly-hartana.webp',
    imageAlt: 'Albilizar Rafly Hartana, Chief Commercial & HR Officer PT TriArch Megah Indonesia',
    bio: 'Mengelola strategi pemasaran, operasional komersial bisnis, serta pengembangan sumber daya manusia dan kemitraan strategis.',
    highlights: [
      'Strategi pemasaran & operasional komersial',
      'Pengembangan sumber daya manusia',
      'Kemitraan strategis'
    ]
  },
  {
    slug: 'hafizharauf-anwari',
    name: 'Hafizharauf Anwari M.',
    role: 'Chief Operating Officer',
    roleShort: 'Chief Operating Officer',
    focus: 'Arsitektur, Perancangan 3D & Pengawasan Lapangan',
    focusAreas: ['Arsitektur', 'Perancangan 3D', 'Pengawasan Lapangan'],
    image: '/images/founders/hafizharauf-anwari.webp',
    imageAlt: 'Hafizharauf Anwari M., Chief Operating Officer PT TriArch Megah Indonesia',
    bio: 'Bertanggung jawab penuh atas divisi perancangan 3D, arsitektur, perencanaan desain, serta manajemen pengawasan lapangan.',
    highlights: [
      'Divisi perancangan 3D & arsitektur',
      'Perencanaan desain',
      'Manajemen pengawasan lapangan'
    ]
  }
];
