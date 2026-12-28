// Satu-satunya sumber koefisien estimasi (PRD Lampiran A).
// Semua tarif rupiah dalam satuan JUTA RUPIAH per m².

export const RATES = {
  version: 'v1.0',
  effectiveFrom: '2026-12-24',
  statusLabel: 'Aktif',
  disclaimer: 'Estimasi awal, bukan penawaran resmi. Hasil aktual perlu survei dan perhitungan teknis.',

  ac: {
    btuPerM2: { residensial: 700, komersial: 900, industri: 900 },
    refHeight: 3,
    solar: { rendah: 0.95, sedang: 1.0, tinggi: 1.1 },
    btuPerPerson: 500,
    btuPerWatt: 3.412,
    btuPerPk: 10000,
    rangePct: 0.1,
    pkStep: 0.25,
    pkMin: 0.5,
    limits: { area: [1, 1000], tinggi: [2.5, 6], penghuni: [0, 500], watt: [0, 50000] },
    defaults: { area: 9, tipe: 'residensial', tinggi: 3, penghuni: 0, watt: 0, matahari: 'sedang' }
  },

  rab: {
    perM2: { residensial: [3.5, 5.5], komersial: [4.5, 7.0], industri: [4.0, 6.5] },
    kelas: { standar: 0.8, menengah: 1.0, premium: 1.35 },
    jenis: { baru: 1.0, renovasi: 1.1 },
    design: [0.15, 0.35],
    limits: { luas: [1, 50000] },
    defaults: { luas: 36, bangunan: 'residensial', jenis: 'baru', kelas: 'menengah', desain: 0 }
  },

  hvac: {
    base: [0.8, 1.5],
    sistem: { split: 0.8, kasett: 1.0, dukting: 1.2, vrv: 1.35, ahu: 1.5 },
    kondisi: { baru: 1.0, retrofit: 1.15 },
    limits: { luas: [1, 50000] },
    defaults: { luas: 36, sistem: 'split', kondisi: 'baru' }
  },

  maintenance: {
    base: [0.05, 0.12],
    cakupan: { preventive: 1.0, semi: 1.3, comprehensive: 1.8 },
    frekuensi: { '1': 1.0, '2': 1.25, '4': 1.6 },
    limits: { luas: [1, 50000] },
    defaults: { luas: 100, cakupan: 'semi', frekuensi: '1' }
  }
} as const;

export type AcTipe = keyof typeof RATES.ac.btuPerM2;
export type AcMatahari = keyof typeof RATES.ac.solar;
export type RabBangunan = keyof typeof RATES.rab.perM2;
export type RabKelas = keyof typeof RATES.rab.kelas;
export type RabJenis = keyof typeof RATES.rab.jenis;
export type HvacSistem = keyof typeof RATES.hvac.sistem;
export type HvacKondisi = keyof typeof RATES.hvac.kondisi;
export type MaintenanceCakupan = keyof typeof RATES.maintenance.cakupan;
export type MaintenanceFrekuensi = keyof typeof RATES.maintenance.frekuensi;

export const OPTION_LABELS = {
  tipe: { residensial: 'Residensial', komersial: 'Komersial', industri: 'Industri' },
  matahari: { rendah: 'Rendah', sedang: 'Sedang', tinggi: 'Tinggi' },
  bangunan: { residensial: 'Residensial', komersial: 'Komersial / perkantoran', industri: 'Industri' },
  jenis: { baru: 'Bangun baru', renovasi: 'Renovasi' },
  kelas: { standar: 'Standar', menengah: 'Menengah', premium: 'Premium' },
  sistem: {
    split: 'Split Wall',
    kasett: 'Cassette / Floor Standing',
    dukting: 'Ducting Split',
    vrv: 'VRV / VRF',
    ahu: 'AHU / DX'
  },
  kondisi: { baru: 'Gedung baru', retrofit: 'Retrofit / renovasi' },
  cakupan: {
    preventive: 'Preventive',
    semi: 'Semi-Comprehensive',
    comprehensive: 'Comprehensive'
  },
  frekuensi: { '1': '1× per bulan', '2': '2× per bulan', '4': '4× per bulan' }
} as const;

export const MODE_META = {
  ac: {
    name: 'Kapasitas AC',
    title: 'Simulasi Kapasitas AC',
    short: 'Kapasitas AC',
    description: 'Perkiraan kebutuhan pendinginan ruangan dan rekomendasi kapasitas AC dalam PK.'
  },
  rab: {
    name: 'Estimasi RAB',
    title: 'Simulasi Estimasi RAB',
    short: 'Estimasi RAB',
    description: 'Perkiraan rentang biaya konstruksi bangun baru atau renovasi secara makro per m².'
  },
  hvac: {
    name: 'Instalasi HVAC',
    title: 'Simulasi Instalasi HVAC',
    short: 'Instalasi HVAC',
    description: 'Perkiraan rentang biaya instalasi sistem tata udara terpasang per m².'
  },
  maintenance: {
    name: 'Maintenance Retainer',
    title: 'Simulasi Maintenance Retainer',
    short: 'Maintenance',
    description: 'Perkiraan rentang biaya kontrak pemeliharaan fasilitas bulanan dan tahunan.'
  }
} as const;

export type SimMode = keyof typeof MODE_META;

export const REFERENCES = {
  ac: 'Mengacu pada prinsip SNI 6390:2020 (kondisi rancang & beban pendinginan).',
  rab:
    'Mengacu pada prinsip Permen PUPR No. 8/2023 tentang Pedoman Penyusunan Perkiraan Biaya Pekerjaan Konstruksi (AHSP; biaya tidak langsung 10–15%).',
  hvac: 'Tarif indikatif internal — estimasi makro per m² area yang dilayani.',
  maintenance: 'Tarif indikatif internal — estimasi makro per m² area yang dikelola.'
} as const;
