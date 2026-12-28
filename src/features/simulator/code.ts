import type { SimMode } from '@/data/rates';
import type { ParamMap } from './types';

const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export const CODE_PREFIX: Record<SimMode, string> = {
  ac: 'AC',
  rab: 'RAB',
  hvac: 'HVAC',
  maintenance: 'MNT'
};

/** FNV-1a 32-bit. */
export function fnv1a(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** String kanonik: `mode|k=v&k=v…` dengan kunci terurut alfabetis. */
export function canonicalString(mode: SimMode, params: ParamMap): string {
  const body = Object.keys(params)
    .sort()
    .map((key) => `${key}=${String(params[key])}`)
    .join('&');
  return `${mode}|${body}`;
}

/** Kode simulasi deterministik: `SIM-{AC|RAB|HVAC|MNT}-{6 karakter base36}`. */
export function makeSimCode(mode: SimMode, params: ParamMap): string {
  const hash = fnv1a(canonicalString(mode, params));
  let out = '';
  let n = hash;
  do {
    out = ALPHABET[n % 36] + out;
    n = Math.floor(n / 36);
  } while (n > 0);
  out = out.padStart(6, '0').slice(-6);
  return `SIM-${CODE_PREFIX[mode]}-${out}`;
}
