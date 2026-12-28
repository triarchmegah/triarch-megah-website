/**
 * Pemetaan kata kunci sederhana untuk chatbot (PRD 9.2.4).
 * Huruf kecil, tanpa aksen, substring — dengan batas kata untuk singkatan pendek.
 */
export type TopicId =
  | 'layanan'
  | 'estimasi'
  | 'portofolio'
  | 'survei'
  | 'profil'
  | 'klien'
  | 'wilayah'
  | 'kontak';

interface Rule {
  topic: TopicId;
  pattern: RegExp;
  /** true = topik langsung dibuka; false = arahkan ke topik terkait */
  direct?: boolean;
}

const RULES: Rule[] = [
  {
    topic: 'estimasi',
    pattern: /(harga|biaya|estimasi|rab|simulasi|kapasitas|btu|\bpk\b|anggaran|budget|tarif|mahal|murah)/
  },
  {
    topic: 'portofolio',
    pattern: /(portofolio|proyek|galeri|dokumentasi|contoh hasil|hasil kerja)/
  },
  {
    topic: 'survei',
    pattern: /(survei|survey|jadwal|konsultasi|konsultasikan|penawaran|proposal|meeting|pertemuan)/
  },
  {
    topic: 'kontak',
    pattern: /(kontak|hubungi|whatsapp|\bwa\b|nomor|telepon|telp|alamat kantor|narahubung)/
  },
  {
    topic: 'profil',
    pattern: /(legal|nib|npwp|badan hukum|profil|tentang|siapa|sejarah|visi|misi|founder|pendiri|\bpt\b)/
  },
  {
    topic: 'klien',
    pattern: /(klien|brand|merek|samsung|daikin|\blg\b|gree|pelanggan|mitra)/
  },
  {
    topic: 'wilayah',
    pattern: /(wilayah|area layanan|jangkauan|bekasi|karawang|cikarang|jakarta|jabodetabek|ciayumajakuning|cirebon|indramayu|majalengka)/
  },
  {
    topic: 'layanan',
    pattern: /(layanan|jasa|kontraktor|konstruksi|arsitektur|interior|hvac|\bac\b|maintenance|retainer|renovasi|bangun|desain|sipil|mekanikal|elektrikal)/
  }
];

export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Mengembalikan topik pertama yang cocok, atau null bila tidak ada. */
export function matchTopic(input: string): TopicId | null {
  const text = normalizeText(input);
  if (!text) return null;
  for (const rule of RULES) {
    if (rule.pattern.test(text)) return rule.topic;
  }
  return null;
}

/** Deteksi perintah kembali ke menu. */
export function isMenuCommand(input: string): boolean {
  const t = normalizeText(input);
  return t === 'menu' || t === 'kembali' || t === 'menu utama' || t === 'batal';
}
