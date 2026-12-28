import {
  FLOW_NODES,
  GREETING,
  FALLBACK_TEXT,
  GUIDE_TEXT,
  GUIDE_SUMMARY_TEXT,
  TOPIC_CHIPS,
  LAYANAN_LABELS,
  SURVEY_BANGUNAN_LABELS,
  TARGET_LABELS,
  type Chip,
  type Data,
  type InputNode,
  type Summary
} from './flows';
import { isMenuCommand, matchTopic } from './keywords';
import { buildSurveyMessage, waLink } from '@/lib/wa';

export interface Turn {
  role: 'bot' | 'user';
  text: string;
  link?: { href: string; label: string };
}

export interface InputSpec {
  field: string;
  kind: 'text' | 'number';
  placeholder: string;
  optional: boolean;
  maxLength?: number;
  ariaLabel: string;
}

export interface PendingCancel {
  nodeId: string;
  chips: Chip[];
  input: InputSpec | null;
}

export interface ChatState {
  nodeId: string;
  data: Data;
  transcript: Turn[];
  chips: Chip[];
  input: InputSpec | null;
  summary: Summary | null;
  prevNode: string | null;
  pending: PendingCancel | null;
}

const FIELD_LABELS: Record<string, string> = {
  nama: 'Nama',
  lokasi: 'Lokasi proyek',
  catatan: 'Catatan tambahan',
  luas: 'Luas area (m²)',
  est_area: 'Luas ruangan (m²)',
  est_rab_luas: 'Luas bangunan (m²)',
  est_hvac_luas: 'Luas area (m²)',
  est_mnt_luas: 'Luas area (m²)'
};

const MAX_TEXT = 500;

function bot(state: ChatState, text: string, link?: Turn['link']): void {
  state.transcript.push(link ? { role: 'bot', text, link } : { role: 'bot', text });
}

function user(state: ChatState, text: string): void {
  state.transcript.push({ role: 'user', text: text.slice(0, MAX_TEXT) });
}

function goMenu(state: ChatState): void {
  state.nodeId = 'menu';
  state.chips = TOPIC_CHIPS.map((c) => ({ ...c }));
  state.input = null;
  state.summary = null;
  state.pending = null;
  state.prevNode = null;
}

export function createChat(): ChatState {
  const state: ChatState = {
    nodeId: 'menu',
    data: {},
    transcript: [],
    chips: [],
    input: null,
    summary: null,
    prevNode: null,
    pending: null
  };
  GREETING.forEach((t) => bot(state, t));
  state.chips = TOPIC_CHIPS.map((c) => ({ ...c }));
  return state;
}

function enter(state: ChatState, nodeId: string, fromNode?: string): void {
  const node = FLOW_NODES[nodeId];
  if (!node) {
    goMenu(state);
    return;
  }
  state.nodeId = nodeId;
  state.input = null;
  state.summary = null;
  state.pending = null;

  const texts = typeof node.text === 'function' ? node.text(state.data) : node.text;
  texts.forEach((t) => bot(state, t));

  if (node.type === 'choices') {
    state.chips = node.options(state.data);
  } else if (node.type === 'bot') {
    state.chips = node.chips ? node.chips(state.data) : [{ id: 'menu', label: 'Menu utama', kind: 'menu' }];
  } else if (node.type === 'input') {
    state.chips = node.optional ? [{ id: 'skip', label: 'Lewati', kind: 'skip' }] : [];
    state.input = {
      field: node.field,
      kind: node.inputKind,
      placeholder: node.placeholder ?? '',
      optional: Boolean(node.optional),
      maxLength: node.maxLength,
      ariaLabel: FIELD_LABELS[node.field] ?? 'Jawaban Anda'
    };
  } else {
    state.summary = node.build(state.data);
    state.chips = node.chips(state.data);
    state.prevNode = fromNode ?? state.prevNode ?? 'survey-catatan';
  }
}

/** Konversi angka dengan dukungan pemisah ribuan/desimal gaya Indonesia. */
export function parseNumberInput(raw: string): number | null {
  let s = raw.trim();
  if (!s) return null;
  if (!/^[\d.,\s]+$/.test(s)) return null;
  s = s.replace(/\s+/g, '');
  if (s.includes('.') && s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (s.includes(',')) s = s.replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

interface Validation {
  ok: boolean;
  value?: string;
  message?: string;
}

export function validateInput(node: InputNode, raw: string): Validation {
  const value = raw.trim();
  if (node.validate === 'name') {
    if (!value) return { ok: false, message: 'Nama wajib diisi.' };
    if (value.length < 2) return { ok: false, message: 'Nama minimal 2 karakter.' };
    if (value.length > 80) return { ok: false, message: 'Nama maksimal 80 karakter.' };
    return { ok: true, value };
  }
  if (node.validate === 'required-text') {
    if (!value) return { ok: false, message: 'Lokasi proyek wajib diisi.' };
    if (value.length > (node.maxLength ?? 120)) return { ok: false, message: 'Lokasi maksimal 120 karakter.' };
    return { ok: true, value };
  }
  if (node.validate === 'optional-text') {
    if (!value) return { ok: true, value: '' };
    if (value.length > (node.maxLength ?? 500)) return { ok: false, message: 'Catatan maksimal 500 karakter.' };
    return { ok: true, value };
  }
  /* area / optional-area */
  if (!value) {
    if (node.validate === 'optional-area') return { ok: true, value: '' };
    return { ok: false, message: 'Luas area wajib diisi.' };
  }
  const num = parseNumberInput(value);
  if (num === null) return { ok: false, message: 'Masukkan angka luas area yang valid (contoh: 120).' };
  if (num <= 0) return { ok: false, message: 'Luas area harus lebih dari 0.' };
  const min = node.min ?? 1;
  const max = node.max ?? 50000;
  if (num < min) return { ok: false, message: `Luas area minimal ${min} m².` };
  if (num > max) {
    const maxLabel = new Intl.NumberFormat('id-ID').format(max);
    return {
      ok: false,
      message:
        max === 1000
          ? 'Untuk simulasi AC, luas area maksimal 1.000 m².'
          : `Luas area maksimal ${maxLabel} m².`
    };
  }
  return { ok: true, value: String(num) };
}

function resolveNext(node: InputNode, data: Data): string {
  return typeof node.next === 'function' ? node.next(data) : node.next;
}

/** Pilihan chip. Mengembalikan state yang sama (dimutasi) untuk dirantai UI. */
export function choose(state: ChatState, chipId: string): ChatState {
  const chip = state.chips.find((c) => c.id === chipId);
  if (!chip) return state;

  switch (chip.kind) {
    case 'goto': {
      user(state, chip.label);
      if (chip.setField && chip.setValue !== undefined) state.data[chip.setField] = chip.setValue;
      if (chip.next) enter(state, chip.next, state.nodeId);
      return state;
    }
    case 'menu': {
      user(state, chip.label);
      if (state.nodeId !== 'menu') bot(state, 'Baik, kembali ke menu utama.');
      goMenu(state);
      return state;
    }
    case 'skip': {
      const node = FLOW_NODES[state.nodeId];
      if (!node || node.type !== 'input' || !node.optional) return state;
      user(state, 'Lewati');
      state.data[node.field] = '';
      enter(state, resolveNext(node, state.data), state.nodeId);
      return state;
    }
    case 'back': {
      user(state, chip.label);
      enter(state, state.prevNode || 'survey-catatan');
      return state;
    }
    case 'cancel': {
      user(state, chip.label);
      bot(state, 'Pengisian dibatalkan.');
      goMenu(state);
      return state;
    }
    case 'resume': {
      user(state, chip.label);
      if (state.pending) {
        const p = state.pending;
        state.nodeId = p.nodeId;
        state.chips = p.chips;
        state.input = p.input;
        state.pending = null;
      }
      return state;
    }
    case 'wa-survey': {
      user(state, chip.label);
      bot(state, 'Percakapan diteruskan ke WhatsApp. Jika WhatsApp tidak terbuka, klik tautan ini.', {
        href: buildSurveyWaUrl(state.data),
        label: 'Buka WhatsApp'
      });
      state.chips = [
        { id: 'menu', label: 'Menu utama', kind: 'menu' },
        { id: 'wa:after-survey', label: 'Chat WhatsApp', kind: 'wa', href: waLink(buildSurveyWaMessage(state.data)) }
      ];
      state.input = null;
      state.summary = null;
      return state;
    }
    case 'nav':
    case 'wa':
      user(state, chip.label);
      return state;
  }
}

export function submitText(state: ChatState, raw: string): ChatState {
  const input = raw.trim();
  if (!input) return state;

  const node = FLOW_NODES[state.nodeId];

  /* ---------- Menu utama ---------- */
  if (state.nodeId === 'menu') {
    const clipped = input.slice(0, MAX_TEXT);
    if (isMenuCommand(clipped)) {
      user(state, clipped);
      bot(state, 'Anda sudah berada di menu utama. Silakan pilih topik di atas.');
      goMenu(state);
      return state;
    }
    user(state, clipped);
    const topic = matchTopic(clipped);
    if (topic) {
      enter(state, topic);
    } else {
      bot(state, FALLBACK_TEXT);
      state.chips = [
        ...TOPIC_CHIPS.map((c) => ({ ...c })),
        { id: 'wa:fallback', label: 'Konsultasi via WhatsApp', kind: 'wa', href: waLink('Halo PT TriArch Megah Indonesia, saya ingin berkonsultasi.') }
      ];
    }
    return state;
  }

  /* ---------- Konfirmasi batal saat mengisi ---------- */
  if (state.pending) {
    user(state, input.slice(0, MAX_TEXT));
    bot(state, "Silakan pilih 'Ya, batalkan' atau 'Lanjut mengisi' di atas.");
    return state;
  }

  /* ---------- Node input ---------- */
  if (node && node.type === 'input' && state.input) {
    if (isMenuCommand(input)) {
      user(state, input.slice(0, MAX_TEXT));
      bot(state, 'Batalkan pengisian? Jawaban yang sudah diisi akan hilang.');
      state.pending = { nodeId: state.nodeId, chips: state.chips, input: state.input };
      state.input = null;
      state.chips = [
        { id: 'cancel-yes', label: 'Ya, batalkan', kind: 'cancel' },
        { id: 'cancel-no', label: 'Lanjut mengisi', kind: 'resume' }
      ];
      return state;
    }
    if (node.optional && /^(lewati|skip|-)$/i.test(input)) {
      user(state, input);
      state.data[node.field] = '';
      enter(state, resolveNext(node, state.data), state.nodeId);
      return state;
    }
    const result = validateInput(node, input);
    if (!result.ok) {
      user(state, input.slice(0, MAX_TEXT));
      bot(state, result.message ?? 'Input belum valid. Silakan coba lagi.');
      return state;
    }
    user(state, result.value || input);
    state.data[node.field] = result.value ?? '';
    enter(state, resolveNext(node, state.data), state.nodeId);
    return state;
  }

  /* ---------- Menunggu pilihan chip ---------- */
  user(state, input.slice(0, MAX_TEXT));
  if (isMenuCommand(input)) {
    bot(state, 'Baik, kembali ke menu utama.');
    goMenu(state);
    return state;
  }
  bot(state, state.summary ? GUIDE_SUMMARY_TEXT : GUIDE_TEXT);
  return state;
}

export function buildSurveyWaMessage(data: Data): string {
  return buildSurveyMessage({
    nama: data.nama || '-',
    layanan: LAYANAN_LABELS[data.layanan] || '-',
    bangunan: SURVEY_BANGUNAN_LABELS[data.bangunan] || '-',
    luas: data.luas || '',
    lokasi: data.lokasi || '-',
    target: TARGET_LABELS[data.target] || '-',
    catatan: data.catatan || ''
  });
}

export function buildSurveyWaUrl(data: Data): string {
  return waLink(buildSurveyWaMessage(data));
}

export { TOPIC_CHIPS };
