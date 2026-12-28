import {
  OPTION_LABELS,
  RATES,
  REFERENCES,
  type MaintenanceCakupan,
  type MaintenanceFrekuensi
} from '@/data/rates';
import type { SimulationResult } from '../types';
import { makeSimCode } from '../code';
import { formatPerM2, formatRupiahRange, nf0, nf2 } from '../format';

export interface MaintenanceParams {
  luas: number;
  cakupan: MaintenanceCakupan;
  frekuensi: MaintenanceFrekuensi;
}

export function computeMaintenance(p: MaintenanceParams): SimulationResult {
  const r = RATES.maintenance;
  const [baseMin, baseMax] = r.base;
  const fc = r.cakupan[p.cakupan];
  const ff = r.frekuensi[p.frekuensi];
  const perMin = baseMin * fc * ff;
  const perMax = baseMax * fc * ff;
  const bulanMin = p.luas * perMin;
  const bulanMax = p.luas * perMax;
  const tahunMin = bulanMin * 12;
  const tahunMax = bulanMax * 12;

  const params = { luas: p.luas, cakupan: p.cakupan, frekuensi: p.frekuensi };

  return {
    mode: 'maintenance',
    code: makeSimCode('maintenance', params),
    params,
    headline: {
      label: 'Perkiraan biaya retainer',
      value: `${formatRupiahRange(bulanMin, bulanMax)} / bulan`
    },
    subline: `Setara ${formatRupiahRange(tahunMin, tahunMax)} per tahun`,
    metrics: [
      { label: 'Rentang per tahun', value: formatRupiahRange(tahunMin, tahunMax) },
      { label: 'Rentang per m² / bulan', value: formatPerM2(perMin, perMax) },
      { label: 'Kunjungan', value: OPTION_LABELS.frekuensi[p.frekuensi] }
    ],
    assumptions: [
      `Tarif dasar ${formatPerM2(baseMin, baseMax)} per bulan untuk cakupan preventive 1×/bulan.`,
      `Cakupan ${OPTION_LABELS.cakupan[p.cakupan]} (×${nf2.format(fc)}) dan frekuensi ${OPTION_LABELS.frekuensi[p.frekuensi]} (×${nf2.format(ff)}).`,
      'Belum termasuk PPN, suku cadang penggantian besar, dan perbaikan kerusakan berat.',
      `Estimasi makro untuk ${nf0.format(p.luas)} m² area yang dikelola.`
    ],
    references: [REFERENCES.maintenance],
    disclaimer: RATES.disclaimer,
    ratesVersion: RATES.version,
    summary: [
      { label: 'Luas area dikelola', value: `${nf0.format(p.luas)} m²` },
      { label: 'Cakupan layanan', value: OPTION_LABELS.cakupan[p.cakupan] },
      { label: 'Frekuensi kunjungan', value: OPTION_LABELS.frekuensi[p.frekuensi] }
    ],
    raw: { bulanMin, bulanMax, tahunMin, tahunMax, perMin, perMax }
  };
}
