import { OPTION_LABELS, RATES, REFERENCES, type RabBangunan, type RabKelas, type RabJenis } from '@/data/rates';
import type { SimulationResult } from '../types';
import { makeSimCode } from '../code';
import { formatPerM2, formatRupiahRange, nf0, nf2 } from '../format';

export interface RabParams {
  luas: number;
  bangunan: RabBangunan;
  jenis: RabJenis;
  kelas: RabKelas;
  desain: number; // 0 | 1
}

export function computeRab(p: RabParams): SimulationResult {
  const r = RATES.rab;
  const [tarifMin, tarifMax] = r.perM2[p.bangunan];
  const fk = r.kelas[p.kelas];
  const fj = r.jenis[p.jenis];
  const perMin = tarifMin * fk * fj;
  const perMax = tarifMax * fk * fj;
  const konMin = p.luas * perMin;
  const konMax = p.luas * perMax;
  const desMin = p.desain ? p.luas * r.design[0] : 0;
  const desMax = p.desain ? p.luas * r.design[1] : 0;
  const min = konMin + desMin;
  const max = konMax + desMax;

  const params = {
    luas: p.luas,
    bangunan: p.bangunan,
    jenis: p.jenis,
    kelas: p.kelas,
    desain: p.desain
  };

  return {
    mode: 'rab',
    code: makeSimCode('rab', params),
    params,
    headline: { label: 'Perkiraan biaya konstruksi', value: formatRupiahRange(min, max) },
    subline: p.desain
      ? `Termasuk estimasi jasa desain ${formatRupiahRange(desMin, desMax)}`
      : 'Belum termasuk jasa desain arsitektur/interior',
    metrics: [
      { label: 'Rentang per m²', value: formatPerM2(perMin, perMax) },
      { label: 'Jasa desain', value: p.desain ? formatRupiahRange(desMin, desMax) : 'Tidak disertakan' },
      {
        label: 'Faktor kelas & jenis',
        value: `×${nf2.format(fk)} · ×${nf2.format(fj)}`
      }
    ],
    assumptions: [
      `Tarif dasar ${formatPerM2(tarifMin, tarifMax)} untuk ${OPTION_LABELS.bangunan[p.bangunan]}, kelas ${OPTION_LABELS.kelas[p.kelas]}, ${OPTION_LABELS.jenis[p.jenis].toLowerCase()}.`,
      'Mencakup pekerjaan konstruksi, biaya umum, dan keuntungan wajar.',
      'Belum termasuk PPN, lahan, perizinan, furniture, dan peralatan.',
      p.desain
        ? 'Jasa desain dihitung terpisah 0,15–0,35 jt/m² dari luas bangunan.'
        : 'Jasa desain arsitektur/interior tidak disertakan pada estimasi ini.'
    ],
    references: [REFERENCES.rab],
    disclaimer: RATES.disclaimer,
    ratesVersion: RATES.version,
    summary: [
      { label: 'Luas bangunan', value: `${nf0.format(p.luas)} m²` },
      { label: 'Tipe bangunan', value: OPTION_LABELS.bangunan[p.bangunan] },
      { label: 'Jenis pekerjaan', value: OPTION_LABELS.jenis[p.jenis] },
      { label: 'Kelas kualitas', value: OPTION_LABELS.kelas[p.kelas] },
      { label: 'Jasa desain', value: p.desain ? 'Disertakan' : 'Tidak disertakan' }
    ],
    raw: { min, max, konMin, konMax, desMin, desMax, perMin, perMax }
  };
}
