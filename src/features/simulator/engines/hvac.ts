import { OPTION_LABELS, RATES, REFERENCES, type HvacKondisi, type HvacSistem } from '@/data/rates';
import type { SimulationResult } from '../types';
import { makeSimCode } from '../code';
import { formatPerM2, formatRupiahRange, nf0, nf2 } from '../format';

export interface HvacParams {
  luas: number;
  sistem: HvacSistem;
  kondisi: HvacKondisi;
}

export function computeHvac(p: HvacParams): SimulationResult {
  const r = RATES.hvac;
  const [baseMin, baseMax] = r.base;
  const fs = r.sistem[p.sistem];
  const fk = r.kondisi[p.kondisi];
  const perMin = baseMin * fs * fk;
  const perMax = baseMax * fs * fk;
  const min = p.luas * perMin;
  const max = p.luas * perMax;

  const params = { luas: p.luas, sistem: p.sistem, kondisi: p.kondisi };

  return {
    mode: 'hvac',
    code: makeSimCode('hvac', params),
    params,
    headline: { label: 'Perkiraan biaya instalasi', value: formatRupiahRange(min, max) },
    subline: `Sistem ${OPTION_LABELS.sistem[p.sistem]} · ${OPTION_LABELS.kondisi[p.kondisi].toLowerCase()}`,
    metrics: [
      { label: 'Rentang per m²', value: formatPerM2(perMin, perMax) },
      { label: 'Faktor sistem', value: `×${nf2.format(fs)}` },
      { label: 'Faktor kondisi', value: `×${nf2.format(fk)}` }
    ],
    assumptions: [
      `Tarif dasar terpasang ${formatPerM2(baseMin, baseMax)}, dikalikan faktor sistem dan kondisi.`,
      `Mencakup unit standar, material instalasi dasar, dan jasa pasang untuk ${nf0.format(p.luas)} m² area yang dilayani.`,
      'Belum termasuk PPN, pekerjaan sipil/struktur, ducting berat, dan unit khusus.',
      'Estimasi makro per m² — bukan rincian BoQ.'
    ],
    references: [REFERENCES.hvac],
    disclaimer: RATES.disclaimer,
    ratesVersion: RATES.version,
    summary: [
      { label: 'Luas area dilayani', value: `${nf0.format(p.luas)} m²` },
      { label: 'Jenis sistem', value: OPTION_LABELS.sistem[p.sistem] },
      { label: 'Kondisi gedung', value: OPTION_LABELS.kondisi[p.kondisi] }
    ],
    raw: { min, max, perMin, perMax }
  };
}
