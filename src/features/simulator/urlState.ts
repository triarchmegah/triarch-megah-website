import { RATES, type SimMode } from '@/data/rates';
import type { SimParams } from './engines';

export const MODES: SimMode[] = ['ac', 'rab', 'hvac', 'maintenance'];

export const INVALID_NOTICE = 'Sebagian parameter tidak dikenali; nilai default digunakan.';

export function defaultParams(): SimParams {
  return {
    ac: { ...RATES.ac.defaults },
    rab: { ...RATES.rab.defaults },
    hvac: { ...RATES.hvac.defaults },
    maintenance: { ...RATES.maintenance.defaults }
  };
}

export const MODE_KEYS: Record<SimMode, string[]> = {
  ac: ['area', 'tipe', 'tinggi', 'penghuni', 'watt', 'matahari'],
  rab: ['luas', 'bangunan', 'jenis', 'kelas', 'desain'],
  hvac: ['luas', 'sistem', 'kondisi'],
  maintenance: ['luas', 'cakupan', 'frekuensi']
};

export interface DecodedState {
  mode: SimMode;
  params: SimParams;
  notice: string | null;
}

interface ParseCtx {
  invalid: boolean;
}

function readEnum<T extends string>(raw: string | null, allowed: Record<T, unknown>, def: T, ctx: ParseCtx): T {
  if (raw === null || raw === '') return def;
  if (Object.prototype.hasOwnProperty.call(allowed, raw)) return raw as T;
  ctx.invalid = true;
  return def;
}

function readNumber(
  raw: string | null,
  [min, max]: readonly [number, number],
  def: number,
  ctx: ParseCtx,
  opts: { int?: boolean } = {}
): number {
  if (raw === null || raw === '') return def;
  const normalized = String(raw).trim().replace(',', '.');
  if (!/^-?\d*\.?\d+$/.test(normalized)) {
    ctx.invalid = true;
    return def;
  }
  let value = Number(normalized);
  if (!Number.isFinite(value)) {
    ctx.invalid = true;
    return def;
  }
  if (opts.int) value = Math.round(value);
  if (value < min || value > max) {
    ctx.invalid = true;
    value = Math.min(max, Math.max(min, value));
  }
  return value;
}

function readToggle(raw: string | null, def: number, ctx: ParseCtx): number {
  if (raw === null || raw === '') return def;
  if (raw === '1' || raw === 'true') return 1;
  if (raw === '0' || raw === 'false') return 0;
  ctx.invalid = true;
  return def;
}

/**
 * Membaca query string (`?mode=…&…`) menjadi state simulasi.
 * Parameter yang tidak dikenal, di luar rentang, atau salah tipe diabaikan/di-clamp
 * dan menghasilkan `notice` agar UI dapat menampilkan banner halus.
 */
export function decodeSimState(search: string | URLSearchParams, base?: SimParams): DecodedState {
  const q = typeof search === 'string' ? new URLSearchParams(search.replace(/^\?/, '')) : search;
  const params: SimParams = base
    ? {
        ac: { ...base.ac },
        rab: { ...base.rab },
        hvac: { ...base.hvac },
        maintenance: { ...base.maintenance }
      }
    : defaultParams();
  const ctx: ParseCtx = { invalid: false };

  let mode: SimMode = 'ac';
  const rawMode = q.get('mode');
  if (rawMode !== null && rawMode !== '') {
    if ((MODES as string[]).includes(rawMode)) mode = rawMode as SimMode;
    else ctx.invalid = true;
  }

  const allowed = new Set<string>(['mode', ...MODE_KEYS[mode]]);
  for (const key of q.keys()) {
    if (!allowed.has(key)) ctx.invalid = true;
  }

  if (mode === 'ac') {
    const d = RATES.ac.defaults;
    const L = RATES.ac.limits;
    params.ac = {
      area: readNumber(q.get('area'), L.area, d.area, ctx),
      tipe: readEnum(q.get('tipe'), RATES.ac.btuPerM2, d.tipe, ctx),
      tinggi: readNumber(q.get('tinggi'), L.tinggi, d.tinggi, ctx),
      penghuni: readNumber(q.get('penghuni'), L.penghuni, d.penghuni, ctx, { int: true }),
      watt: readNumber(q.get('watt'), L.watt, d.watt, ctx),
      matahari: readEnum(q.get('matahari'), RATES.ac.solar, d.matahari, ctx)
    };
  } else if (mode === 'rab') {
    const d = RATES.rab.defaults;
    const L = RATES.rab.limits;
    params.rab = {
      luas: readNumber(q.get('luas'), L.luas, d.luas, ctx),
      bangunan: readEnum(q.get('bangunan'), RATES.rab.perM2, d.bangunan, ctx),
      jenis: readEnum(q.get('jenis'), RATES.rab.jenis, d.jenis, ctx),
      kelas: readEnum(q.get('kelas'), RATES.rab.kelas, d.kelas, ctx),
      desain: readToggle(q.get('desain'), d.desain, ctx)
    };
  } else if (mode === 'hvac') {
    const d = RATES.hvac.defaults;
    const L = RATES.hvac.limits;
    params.hvac = {
      luas: readNumber(q.get('luas'), L.luas, d.luas, ctx),
      sistem: readEnum(q.get('sistem'), RATES.hvac.sistem, d.sistem, ctx),
      kondisi: readEnum(q.get('kondisi'), RATES.hvac.kondisi, d.kondisi, ctx)
    };
  } else {
    const d = RATES.maintenance.defaults;
    const L = RATES.maintenance.limits;
    params.maintenance = {
      luas: readNumber(q.get('luas'), L.luas, d.luas, ctx),
      cakupan: readEnum(q.get('cakupan'), RATES.maintenance.cakupan, d.cakupan, ctx),
      frekuensi: readEnum(q.get('frekuensi'), RATES.maintenance.frekuensi, d.frekuensi, ctx)
    };
  }

  return { mode, params, notice: ctx.invalid ? INVALID_NOTICE : null };
}

/** Menyusun query string untuk state aktif; parameter yang sama dengan default dihilangkan. */
export function encodeSimState(mode: SimMode, params: SimParams): string {
  const q = new URLSearchParams();
  q.set('mode', mode);
  const active = params[mode] as unknown as Record<string, string | number>;
  const defs = {
    ac: RATES.ac.defaults,
    rab: RATES.rab.defaults,
    hvac: RATES.hvac.defaults,
    maintenance: RATES.maintenance.defaults
  }[mode] as unknown as Record<string, string | number>;
  for (const key of MODE_KEYS[mode]) {
    const value = active[key];
    if (String(value) !== String(defs[key])) q.set(key, String(value));
  }
  return `?${q.toString()}`;
}

/** Path relatif siap pakai untuk tautan & QR. */
export function encodeSimPath(mode: SimMode, params: SimParams): string {
  return `/simulasi${encodeSimState(mode, params)}`;
}

/** Membangun URL absolut dari path (dipakai untuk QR, salin link, dan pesan WA). */
export function absoluteSimUrl(mode: SimMode, params: SimParams, origin: string): string {
  return `${origin.replace(/\/$/, '')}${encodeSimPath(mode, params)}`;
}
