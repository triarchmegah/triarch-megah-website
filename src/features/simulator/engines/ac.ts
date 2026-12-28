import { OPTION_LABELS, RATES, REFERENCES, type AcMatahari, type AcTipe } from '@/data/rates';
import type { SimulationResult } from '../types';
import { makeSimCode } from '../code';
import { ceilTo, formatBtu, formatPk, nf0, nf2 } from '../format';

export interface AcParams {
  area: number;
  tipe: AcTipe;
  tinggi: number;
  penghuni: number;
  watt: number;
  matahari: AcMatahari;
}

export function computeAc(p: AcParams): SimulationResult {
  const r = RATES.ac;
  const bebanDasar = p.area * r.btuPerM2[p.tipe] * (p.tinggi / r.refHeight) * r.solar[p.matahari];
  const bebanPenghuni = p.penghuni * r.btuPerPerson;
  const bebanPeralatan = p.watt * r.btuPerWatt;
  const total = bebanDasar + bebanPenghuni + bebanPeralatan;

  const min = ceilTo(total * (1 - r.rangePct), 100);
  const max = ceilTo(total * (1 + r.rangePct), 100);
  const pk = Math.max(r.pkMin, ceilTo(total / r.btuPerPk, r.pkStep));
  const efektif = total / p.area;

  const params = {
    area: p.area,
    tipe: p.tipe,
    tinggi: p.tinggi,
    penghuni: p.penghuni,
    watt: p.watt,
    matahari: p.matahari
  };

  return {
    mode: 'ac',
    code: makeSimCode('ac', params),
    params,
    headline: { label: 'Kebutuhan pendinginan', value: `± ${nf0.format(Math.round(total))} BTU/hr` },
    subline: `Rentang ${formatBtu(min)} – ${formatBtu(max)} BTU/hr`,
    metrics: [
      { label: 'Rekomendasi kapasitas', value: `± ${formatPk(pk)} PK` },
      { label: 'Beban efektif per m²', value: `${nf0.format(efektif)} BTU/hr/m²` },
      {
        label: 'Penghuni & peralatan',
        value: `${nf0.format(Math.round(bebanPenghuni + bebanPeralatan))} BTU/hr`
      }
    ],
    assumptions: [
      `Beban dasar ${r.btuPerM2[p.tipe]} BTU/hr/m² untuk tipe ${OPTION_LABELS.tipe[p.tipe]}; tinggi plafon acuan 3 m (faktor ×${nf2.format(p.tinggi / r.refHeight)}).`,
      `Paparan matahari ${OPTION_LABELS.matahari[p.matahari].toLowerCase()} (×${nf2.format(r.solar[p.matahari])}); 1 PK ≈ 10.000 BTU/hr; rentang ±10%.`,
      'Rekomendasi PK dibulatkan ke atas kelipatan 0,25 PK (minimum 0,5 PK) agar kapasitas tidak kurang.',
      'Bukan perhitungan beban pendinginan rinci (CLTD/RTS); belum menghitung beban kaca, orientasi, dan ventilasi.'
    ],
    references: [REFERENCES.ac],
    disclaimer: RATES.disclaimer,
    ratesVersion: RATES.version,
    summary: [
      { label: 'Luas ruangan', value: `${nf2.format(p.area)} m²` },
      { label: 'Tipe penggunaan', value: OPTION_LABELS.tipe[p.tipe] },
      { label: 'Tinggi plafon', value: `${nf2.format(p.tinggi)} m` },
      { label: 'Penghuni', value: `${p.penghuni} orang` },
      { label: 'Beban peralatan', value: `${nf0.format(p.watt)} W` },
      { label: 'Paparan matahari', value: OPTION_LABELS.matahari[p.matahari] }
    ],
    raw: { total, min, max, pk, efektif, bebanDasar, bebanPenghuni, bebanPeralatan }
  };
}
