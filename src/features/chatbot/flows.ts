import { SERVICES } from '@/data/services';
import { CLIENTS, BRANDS } from '@/data/clients';
import { PORTFOLIO_META } from '@/data/portfolio';
import { SITE } from '@/data/site';
import { MODE_META } from '@/data/rates';
import { buildContextMessage, waLink } from '@/lib/wa';

export type Data = Record<string, string>;

export type ChipKind =
  | 'goto'
  | 'nav'
  | 'wa'
  | 'wa-survey'
  | 'menu'
  | 'skip'
  | 'back'
  | 'cancel'
  | 'resume';

export interface Chip {
  id: string;
  label: string;
  kind: ChipKind;
  next?: string;
  href?: string;
  primary?: boolean;
  setField?: string;
  setValue?: string;
}

export interface SummaryRow {
  label: string;
  value: string;
}
export interface Summary {
  title: string;
  rows: SummaryRow[];
}

export type ValidateKind = 'name' | 'area' | 'optional-area' | 'required-text' | 'optional-text';

interface BaseNode {
  id: string;
}
export interface ChoicesNode extends BaseNode {
  type: 'choices';
  text: string[] | ((d: Data) => string[]);
  options: (d: Data) => Chip[];
}
export interface InputNode extends BaseNode {
  type: 'input';
  text: string[] | ((d: Data) => string[]);
  field: string;
  validate: ValidateKind;
  inputKind: 'text' | 'number';
  placeholder?: string;
  optional?: boolean;
  maxLength?: number;
  min?: number;
  max?: number;
  next: string | ((d: Data) => string);
}
export interface BotNode extends BaseNode {
  type: 'bot';
  text: string[] | ((d: Data) => string[]);
  chips?: (d: Data) => Chip[];
}
export interface SummaryNode extends BaseNode {
  type: 'summary';
  text: string[];
  build: (d: Data) => Summary;
  chips: (d: Data) => Chip[];
}
export type ChatNode = ChoicesNode | InputNode | BotNode | SummaryNode;

/* ---------- Label maps ---------- */
export const LAYANAN_LABELS: Record<string, string> = {
  ...Object.fromEntries(SERVICES.map((s) => [s.id, s.title])),
  belum: 'Belum tahu (perlu rekomendasi)'
};
export const BANGUNAN_LABELS: Record<string, string> = {
  residensial: 'Residensial',
  komersial: 'Komersial / perkantoran',
  industri: 'Industri / fasilitas produksi'
};
export const SURVEY_BANGUNAN_LABELS: Record<string, string> = {
  residensial: 'Residensial',
  komersial: 'Komersial',
  industri: 'Industri'
};
export const TARGET_LABELS: Record<string, string> = {
  sebulan: 'Sebulan ke depan',
  '1-3bulan': '1–3 bulan',
  lebih: 'Lebih dari 3 bulan',
  fleksibel: 'Fleksibel'
};
const BANTU_B2_LABELS: Record<string, string> = {
  konstruksi: 'membangun atau renovasi fisik',
  arsitektur: 'penataan ruang dan desain',
  hvac: 'pemasangan atau perbaikan AC dan tata udara',
  maintenance: 'perawatan berkala fasilitas'
};
const BANTU_SECTOR: Record<string, string> = {
  konstruksi: 'konstruksi-sipil',
  arsitektur: 'arsitektur-interior',
  hvac: 'hvac-me',
  maintenance: 'maintenance-fasilitas'
};

/* ---------- Chip helpers ---------- */
const menuChip: Chip = { id: 'menu', label: 'Menu utama', kind: 'menu' };
const waChip = (context: string, label = 'Konsultasi via WhatsApp'): Chip => ({
  id: 'wa:' + context,
  label,
  kind: 'wa',
  href: waLink(buildContextMessage(context))
});
const navChip = (label: string, href: string, primary = false): Chip => ({
  id: 'nav:' + href,
  label,
  kind: 'nav',
  href,
  primary
});
const option = (label: string, next: string, setField?: string, setValue?: string): Chip => ({
  id: `opt:${next}${setValue !== undefined ? ':' + setValue : ''}`,
  label,
  kind: 'goto',
  next,
  setField,
  setValue
});

export const TOPIC_CHIPS: Chip[] = [
  { id: 'topic-layanan', label: 'Layanan', kind: 'goto', next: 'layanan' },
  { id: 'topic-estimasi', label: 'Estimasi biaya', kind: 'goto', next: 'estimasi' },
  { id: 'topic-portofolio', label: 'Portofolio', kind: 'goto', next: 'portofolio' },
  { id: 'topic-survei', label: 'Jadwal survei / konsultasi', kind: 'goto', next: 'survey-nama' },
  { id: 'topic-profil', label: 'Profil & legalitas', kind: 'goto', next: 'profil' },
  { id: 'topic-klien', label: 'Klien & brand', kind: 'goto', next: 'klien' },
  { id: 'topic-wilayah', label: 'Wilayah layanan', kind: 'goto', next: 'wilayah' },
  { id: 'topic-kontak', label: 'Kontak', kind: 'goto', next: 'kontak' }
];

export const GREETING = [
  'Halo, saya TriArch Assistant — panduan digital PT TriArch Megah Indonesia.',
  'Saya dapat membantu informasi layanan, estimasi biaya, portofolio, hingga penjadwalan survei. Silakan pilih topik atau ketik pertanyaan Anda.'
];

export const FALLBACK_TEXT =
  'Maaf, saya belum menemukan info itu. Saya bisa bantu untuk layanan, estimasi biaya, portofolio, atau menjadwalkan konsultasi.';

export const GUIDE_TEXT = "Silakan pilih salah satu opsi di atas, atau ketik 'menu'.";
export const GUIDE_SUMMARY_TEXT = "Silakan pilih salah satu tindakan di atas, atau ketik 'menu'.";

const NODES: Record<string, ChatNode> = {};

function add(node: ChatNode): void {
  NODES[node.id] = node;
}

/* ================= 1. LAYANAN ================= */
add({
  id: 'layanan',
  type: 'choices',
  text: ['Silakan pilih sektor layanan yang ingin Anda ketahui.'],
  options: () => [
    ...SERVICES.map((s) => option(s.title, `layanan-${s.id}`)),
    option('Belum tahu, bantu pilih', 'bantu-1')
  ]
});

for (const s of SERVICES) {
  add({
    id: `layanan-${s.id}`,
    type: 'bot',
    text: [`${s.title} — ${s.tagline}.`, ...s.chatSummary],
    chips: () => [
      navChip('Lihat detail layanan', `/layanan/${s.id}`, true),
      waChip(s.waContext),
      menuChip
    ]
  });
}

add({
  id: 'bantu-1',
  type: 'choices',
  text: ['Baik, saya bantu memilih. Pertama, jenis bangunan Anda?'],
  options: () => [
    option('Residensial', 'bantu-2', 'b1', 'residensial'),
    option('Komersial / perkantoran', 'bantu-2', 'b1', 'komersial'),
    option('Industri / fasilitas produksi', 'bantu-2', 'b1', 'industri')
  ]
});
add({
  id: 'bantu-2',
  type: 'choices',
  text: ['Apa kebutuhan utama Anda saat ini?'],
  options: () => [
    option('Membangun / renovasi fisik', 'bantu-3', 'b2', 'konstruksi'),
    option('Menata ruang & desain', 'bantu-3', 'b2', 'arsitektur'),
    option('Pasang / perbaiki AC & tata udara', 'bantu-3', 'b2', 'hvac'),
    option('Perawatan berkala fasilitas', 'bantu-3', 'b2', 'maintenance')
  ]
});
add({
  id: 'bantu-3',
  type: 'choices',
  text: ['Bagaimana kondisi saat ini?'],
  options: () => [
    option('Masih tahap rencana', 'bantu-result', 'b3', 'rencana'),
    option('Sudah berjalan, butuh kelanjutan', 'bantu-result', 'b3', 'lanjut'),
    option('Sedang bermasalah, perlu perbaikan', 'bantu-result', 'b3', 'masalah')
  ]
});
add({
  id: 'bantu-result',
  type: 'bot',
  text: (d) => {
    const sectorId = d.b2 === 'hvac' && d.b3 === 'masalah' ? 'maintenance-fasilitas' : BANTU_SECTOR[d.b2] || 'konstruksi-sipil';
    const s = SERVICES.find((x) => x.id === sectorId) || SERVICES[0];
    const bangunan = BANGUNAN_LABELS[d.b1] || 'Anda';
    const need = BANTU_B2_LABELS[d.b2] || 'kebutuhan Anda';
    const reason =
      d.b2 === 'hvac' && d.b3 === 'masalah'
        ? `Karena sistem tata udara sedang bermasalah, kami merekomendasikan layanan ${s.title} untuk penanganan dan perawatan.`
        : `Untuk bangunan ${bangunan.toLowerCase()} dengan kebutuhan ${need}, kami merekomendasikan layanan ${s.title}.`;
    return [reason, ...s.chatSummary.slice(0, 2)];
  },
  chips: (d) => {
    const sectorId = d.b2 === 'hvac' && d.b3 === 'masalah' ? 'maintenance-fasilitas' : BANTU_SECTOR[d.b2] || 'konstruksi-sipil';
    const s = SERVICES.find((x) => x.id === sectorId) || SERVICES[0];
    return [navChip(`Lihat ${s.shortTitle}`, `/layanan/${s.id}`, true), waChip(s.waContext), menuChip];
  }
});

/* ================= 2. ESTIMASI BIAYA ================= */
const ESTIMATE_RESULT_CHIPS = (href: string): Chip[] => [
  navChip('Buka Simulasi', href, true),
  menuChip
];
const ESTIMATE_TEXT = [
  'Hasil berupa rentang estimasi awal, bisa diunduh & dibagikan.',
  'Tekan Buka Simulasi untuk melihat hasilnya dan menyesuaikan parameter.'
];
const estHref = (mode: string, entries: [string, string][]): string => {
  const q = new URLSearchParams({ mode });
  for (const [k, v] of entries) q.set(k, v);
  return `/simulasi?${q.toString()}`;
};

add({
  id: 'estimasi',
  type: 'choices',
  text: [
    'Estimasi awal seperti apa yang Anda butuhkan?',
    'Hasilnya berupa rentang, bukan penawaran resmi.'
  ],
  options: () => [
    option(MODE_META.ac.name, 'est-ac-area'),
    option('Estimasi RAB (bangun / renovasi)', 'est-rab-luas'),
    option(MODE_META.hvac.name, 'est-hvac-luas'),
    option(MODE_META.maintenance.name, 'est-mnt-luas')
  ]
});

/* AC */
add({
  id: 'est-ac-area',
  type: 'input',
  field: 'est_area',
  inputKind: 'number',
  placeholder: 'Contoh: 18',
  validate: 'area',
  min: 1,
  max: 1000,
  text: ['Berapa luas ruangan yang akan didinginkan (m²)?'],
  next: 'est-ac-tipe'
});
add({
  id: 'est-ac-tipe',
  type: 'choices',
  text: ['Untuk penggunaan apa ruangan tersebut?'],
  options: () => [
    option('Residensial', 'est-ac-result', 'est_tipe', 'residensial'),
    option('Komersial', 'est-ac-result', 'est_tipe', 'komersial'),
    option('Industri', 'est-ac-result', 'est_tipe', 'industri')
  ]
});
add({
  id: 'est-ac-result',
  type: 'bot',
  text: ESTIMATE_TEXT,
  chips: (d) => ESTIMATE_RESULT_CHIPS(estHref('ac', [['area', d.est_area || '9'], ['tipe', d.est_tipe || 'residensial']]))
});

/* RAB */
add({
  id: 'est-rab-luas',
  type: 'input',
  field: 'est_rab_luas',
  inputKind: 'number',
  placeholder: 'Contoh: 120',
  validate: 'area',
  min: 1,
  max: 50000,
  text: ['Berapa total luas lantai bangunan (m²)?'],
  next: 'est-rab-bangunan'
});
add({
  id: 'est-rab-bangunan',
  type: 'choices',
  text: ['Tipe bangunan apa yang akan dikerjakan?'],
  options: () => [
    option('Residensial', 'est-rab-jenis', 'est_bangunan', 'residensial'),
    option('Komersial / perkantoran', 'est-rab-jenis', 'est_bangunan', 'komersial'),
    option('Industri', 'est-rab-jenis', 'est_bangunan', 'industri')
  ]
});
add({
  id: 'est-rab-jenis',
  type: 'choices',
  text: ['Pekerjaan ini termasuk bangun baru atau renovasi?'],
  options: () => [
    option('Bangun baru', 'est-rab-result', 'est_jenis', 'baru'),
    option('Renovasi', 'est-rab-result', 'est_jenis', 'renovasi')
  ]
});
add({
  id: 'est-rab-result',
  type: 'bot',
  text: ESTIMATE_TEXT,
  chips: (d) =>
    ESTIMATE_RESULT_CHIPS(
      estHref('rab', [
        ['luas', d.est_rab_luas || '36'],
        ['bangunan', d.est_bangunan || 'residensial'],
        ['jenis', d.est_jenis || 'baru']
      ])
    )
});

/* HVAC */
add({
  id: 'est-hvac-luas',
  type: 'input',
  field: 'est_hvac_luas',
  inputKind: 'number',
  placeholder: 'Contoh: 120',
  validate: 'area',
  min: 1,
  max: 50000,
  text: ['Berapa luas area yang akan dilayani sistem tata udara (m²)?'],
  next: 'est-hvac-sistem'
});
add({
  id: 'est-hvac-sistem',
  type: 'choices',
  text: ['Jenis sistem tata udara apa yang direncanakan?'],
  options: () => [
    option('Split Wall', 'est-hvac-result', 'est_sistem', 'split'),
    option('Cassette / Floor Standing', 'est-hvac-result', 'est_sistem', 'kasett'),
    option('Ducting Split', 'est-hvac-result', 'est_sistem', 'dukting'),
    option('VRV / VRF', 'est-hvac-result', 'est_sistem', 'vrv'),
    option('AHU / DX', 'est-hvac-result', 'est_sistem', 'ahu')
  ]
});
add({
  id: 'est-hvac-result',
  type: 'bot',
  text: ESTIMATE_TEXT,
  chips: (d) =>
    ESTIMATE_RESULT_CHIPS(
      estHref('hvac', [
        ['luas', d.est_hvac_luas || '36'],
        ['sistem', d.est_sistem || 'split']
      ])
    )
});

/* Maintenance */
add({
  id: 'est-mnt-luas',
  type: 'input',
  field: 'est_mnt_luas',
  inputKind: 'number',
  placeholder: 'Contoh: 500',
  validate: 'area',
  min: 1,
  max: 50000,
  text: ['Berapa luas area yang akan dikelola (m²)?'],
  next: 'est-mnt-cakupan'
});
add({
  id: 'est-mnt-cakupan',
  type: 'choices',
  text: ['Cakupan maintenance seperti apa yang Anda butuhkan?'],
  options: () => [
    option('Preventive', 'est-mnt-result', 'est_cakupan', 'preventive'),
    option('Semi-Comprehensive', 'est-mnt-result', 'est_cakupan', 'semi'),
    option('Comprehensive', 'est-mnt-result', 'est_cakupan', 'comprehensive')
  ]
});
add({
  id: 'est-mnt-result',
  type: 'bot',
  text: ESTIMATE_TEXT,
  chips: (d) =>
    ESTIMATE_RESULT_CHIPS(
      estHref('maintenance', [
        ['luas', d.est_mnt_luas || '100'],
        ['cakupan', d.est_cakupan || 'semi']
      ])
    )
});

/* ================= 3. PORTOFOLIO ================= */
const hvacProjects = PORTFOLIO_META.filter((p) => p.category === 'hvac');
const arsitekturProjects = PORTFOLIO_META.filter((p) => p.category === 'arsitektur');

add({
  id: 'portofolio',
  type: 'choices',
  text: ['Kategori portofolio mana yang ingin Anda lihat?'],
  options: () => [
    option('HVAC-R & ME', 'pf-hvac'),
    option('Arsitektur & Interior', 'pf-arsitektur'),
    option('Dokumentasi lain', 'pf-galeri')
  ]
});
add({
  id: 'pf-hvac',
  type: 'bot',
  text: [
    'Berikut proyek HVAC-R & ME yang terdokumentasi:',
    ...hvacProjects.map((p) => `• ${p.title} — ${p.location}${p.locationNote ? ` (${p.locationNote})` : ''}`)
  ],
  chips: () => [navChip('Lihat Portofolio', '/portofolio', true), menuChip]
});
add({
  id: 'pf-arsitektur',
  type: 'bot',
  text: ['Proyek arsitektur & interior yang terdokumentasi:', ...arsitekturProjects.map((p) => `• ${p.title}: ${p.shortSummary}`)],
  chips: () => {
    const first = arsitekturProjects[0];
    const list: Chip[] = [];
    if (first) list.push(navChip('Lihat Proyek Arsitektur', `/portofolio/${first.slug}`, true));
    list.push(navChip('Lihat Portofolio', '/portofolio'));
    list.push(menuChip);
    return list;
  }
});
add({
  id: 'pf-galeri',
  type: 'bot',
  text: [
    'Galeri Dokumentasi Lain memuat 12 foto pekerjaan lapangan: struktur, ducting, perpipaan, pemodelan 3D, dan troubleshooting tata udara.',
    'Termasuk dokumentasi Troubleshooting Airconditioning System — Perusahaan Pharmacy, Cikarang.'
  ],
  chips: () => [navChip('Buka Galeri Dokumentasi', '/portofolio', true), menuChip]
});

/* ================= 5. PROFIL & LEGALITAS ================= */
add({
  id: 'profil',
  type: 'bot',
  text: [
    'PT TriArch Megah Indonesia berbadan hukum Perseroan Terbatas (PT Persekutuan Modal).',
    'Bidang usaha: konstruksi, arsitektur, desain interior, instalasi HVAC, dan perdagangan penunjang.',
    'Kantor operasional: Bekasi, Jawa Barat, Indonesia.'
  ],
  chips: () => [navChip('Lihat Tentang Kami', '/tentang-kami', true), menuChip]
});

/* ================= 6. KLIEN & BRAND ================= */
add({
  id: 'klien',
  type: 'bot',
  text: [
    `Klien dalam rekam jejak founder: ${CLIENTS.map((c) => c.name).join(', ')}.`,
    `Brand HVAC yang didukung: ${BRANDS.map((b) => b.name).join(', ')}.`
  ],
  chips: () => [
    navChip('Lihat di Tentang Kami', '/tentang-kami', true),
    waChip('kebutuhan proyek saya'),
    menuChip
  ]
});

/* ================= 7. WILAYAH LAYANAN ================= */
add({
  id: 'wilayah',
  type: 'bot',
  text: [SITE.areaServedText],
  chips: () => [
    { id: 'wilayah-survey', label: 'Jadwalkan survei', kind: 'goto', next: 'survey-nama' },
    menuChip
  ]
});

/* ================= 8. KONTAK ================= */
add({
  id: 'kontak',
  type: 'bot',
  text: [`WhatsApp: ${SITE.wa.display}`, `Kantor Operasional: ${SITE.office.display}.`],
  chips: () => [
    waChip('kebutuhan proyek saya', 'Chat WhatsApp'),
    navChip('Buka halaman Kontak', '/kontak'),
    menuChip
  ]
});

/* ================= 4. SURVEI / KONSULTASI (7 langkah) ================= */
add({
  id: 'survey-nama',
  type: 'input',
  field: 'nama',
  inputKind: 'text',
  placeholder: 'Nama lengkap',
  validate: 'name',
  maxLength: 80,
  text: ['Baik, mari siapkan jadwal konsultasi atau survei.', 'Langkah 1 dari 7 — Siapa nama Anda?'],
  next: 'survey-layanan'
});
add({
  id: 'survey-layanan',
  type: 'choices',
  text: ['Langkah 2 dari 7 — Layanan apa yang Anda butuhkan?'],
  options: () => [
    ...SERVICES.map((s) => option(s.title, 'survey-bangunan', 'layanan', s.id)),
    option('Belum tahu', 'survey-bangunan', 'layanan', 'belum')
  ]
});
add({
  id: 'survey-bangunan',
  type: 'choices',
  text: ['Langkah 3 dari 7 — Jenis bangunan apa?'],
  options: () => [
    option('Residensial', 'survey-luas', 'bangunan', 'residensial'),
    option('Komersial', 'survey-luas', 'bangunan', 'komersial'),
    option('Industri', 'survey-luas', 'bangunan', 'industri')
  ]
});
add({
  id: 'survey-luas',
  type: 'input',
  field: 'luas',
  inputKind: 'number',
  placeholder: 'Contoh: 120',
  validate: 'optional-area',
  optional: true,
  min: 1,
  max: 50000,
  text: ['Langkah 4 dari 7 — Perkiraan luas area (m²)?', 'Tekan Lewati bila belum tahu.'],
  next: 'survey-lokasi'
});
add({
  id: 'survey-lokasi',
  type: 'input',
  field: 'lokasi',
  inputKind: 'text',
  placeholder: 'Contoh: Bekasi',
  validate: 'required-text',
  maxLength: 120,
  text: ['Langkah 5 dari 7 — Di mana lokasi proyek Anda?'],
  next: 'survey-target'
});
add({
  id: 'survey-target',
  type: 'choices',
  text: ['Langkah 6 dari 7 — Kapan target waktu Anda?'],
  options: () => [
    option('Sebulan ke depan', 'survey-catatan', 'target', 'sebulan'),
    option('1–3 bulan', 'survey-catatan', 'target', '1-3bulan'),
    option('Lebih dari 3 bulan', 'survey-catatan', 'target', 'lebih'),
    option('Fleksibel', 'survey-catatan', 'target', 'fleksibel')
  ]
});
add({
  id: 'survey-catatan',
  type: 'input',
  field: 'catatan',
  inputKind: 'text',
  placeholder: 'Tulis catatan singkat (opsional)',
  validate: 'optional-text',
  optional: true,
  maxLength: 500,
  text: ['Langkah 7 dari 7 — Ada catatan tambahan?', 'Tekan Lewati bila tidak ada.'],
  next: 'survey-summary'
});
add({
  id: 'survey-summary',
  type: 'summary',
  text: ['Berikut ringkasan permintaan Anda. Periksa kembali sebelum dikirim.'],
  build: (d) => ({
    title: 'Ringkasan permintaan konsultasi',
    rows: [
      { label: 'Nama', value: d.nama || '-' },
      { label: 'Layanan', value: LAYANAN_LABELS[d.layanan] || '-' },
      { label: 'Jenis bangunan', value: SURVEY_BANGUNAN_LABELS[d.bangunan] || '-' },
      { label: 'Luas area', value: d.luas ? `${d.luas} m²` : '-' },
      { label: 'Lokasi', value: d.lokasi || '-' },
      { label: 'Target waktu', value: TARGET_LABELS[d.target] || '-' },
      { label: 'Catatan', value: d.catatan || '-' }
    ]
  }),
  chips: () => [
    { id: 'survey-send', label: 'Kirim ke WhatsApp', kind: 'wa-survey', primary: true },
    { id: 'survey-back', label: 'Ubah jawaban', kind: 'back' },
    { id: 'survey-cancel', label: 'Batal', kind: 'cancel' }
  ]
});

export const FLOW_NODES: Record<string, ChatNode> = NODES;

export function getNode(id: string): ChatNode | undefined {
  return FLOW_NODES[id];
}

export function resolveText(node: ChatNode, data: Data): string[] {
  return typeof node.text === 'function' ? node.text(data) : node.text;
}
