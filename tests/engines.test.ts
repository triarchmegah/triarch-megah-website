import { describe, expect, it } from 'vitest';
import { computeAc, computeRab, computeHvac, computeMaintenance } from '@/features/simulator/engines';
import { formatRupiahJt, formatPerM2, formatBtu, formatPk, formatWaktuWib, displayValue } from '@/features/simulator/format';

describe('engine AC', () => {
  it('default 9 m² residensial: 6.300 BTU/hr, rentang 5.700–7.000, ± 0,75 PK', () => {
    const r = computeAc({ area: 9, tipe: 'residensial', tinggi: 3, penghuni: 0, watt: 0, matahari: 'sedang' });
    expect(r.headline).toEqual({ label: 'Kebutuhan pendinginan', value: '± 6.300 BTU/hr' });
    expect(r.subline).toBe('Rentang 5.700 – 7.000 BTU/hr');
    expect(r.raw.total).toBeCloseTo(6300, 6);
    expect(r.raw.min).toBe(5700);
    expect(r.raw.max).toBe(7000);
    expect(r.raw.pk).toBe(0.75);
    expect(r.metrics[0]).toEqual({ label: 'Rekomendasi kapasitas', value: '± 0,75 PK' });
    expect(r.code).toMatch(/^SIM-AC-[0-9A-Z]{6}$/);
  });

  it('memperhitungkan tinggi plafon, matahari, penghuni, dan peralatan', () => {
    const r = computeAc({ area: 18, tipe: 'komersial', tinggi: 3.5, penghuni: 2, watt: 100, matahari: 'tinggi' });
    // bebanDasar = 18 × 900 × (3,5/3) × 1,1 = 20.790; + 1.000 + 341,2 = 22.131,2
    expect(r.raw.total).toBeCloseTo(22131.2, 4);
    expect(r.raw.min).toBe(20000);
    expect(r.raw.max).toBe(24400);
    expect(r.raw.pk).toBe(2.25);
    expect(r.headline.value).toBe('± 22.131 BTU/hr');
  });

  it('membulatkan PK ke atas kelipatan 0,25 dengan minimum 0,5 PK', () => {
    const tiny = computeAc({ area: 1, tipe: 'residensial', tinggi: 3, penghuni: 0, watt: 0, matahari: 'sedang' });
    expect(tiny.raw.pk).toBe(0.5);
    // 9.000 BTU/hr → 0,9 PK → dibulatkan ke atas menjadi 1 PK
    const under = computeAc({ area: 10, tipe: 'komersial', tinggi: 3, penghuni: 0, watt: 0, matahari: 'sedang' });
    expect(under.raw.pk).toBe(1);
    // 10.053,2 BTU/hr → 1,005 PK → dibulatkan ke atas menjadi 1,25 PK (bukan 1,0)
    const over = computeAc({ area: 9, tipe: 'residensial', tinggi: 3, penghuni: 0, watt: 1100, matahari: 'sedang' });
    expect(over.raw.total).toBeCloseTo(10053.2, 3);
    expect(over.raw.pk).toBe(1.25);
  });
});

describe('engine RAB', () => {
  it('default 36 m² residensial: Rp 126–198 jt, tanpa desain', () => {
    const r = computeRab({ luas: 36, bangunan: 'residensial', jenis: 'baru', kelas: 'menengah', desain: 0 });
    expect(r.headline).toEqual({ label: 'Perkiraan biaya konstruksi', value: 'Rp 126 jt – Rp 198 jt' });
    expect(r.raw.konMin).toBeCloseTo(126, 6);
    expect(r.raw.konMax).toBeCloseTo(198, 6);
    expect(r.subline).toContain('Belum termasuk jasa desain');
    expect(r.metrics[0]).toEqual({ label: 'Rentang per m²', value: 'Rp 3,5 – 5,5 jt/m²' });
  });

  it('dengan jasa desain: Rp 131,4–210,6 jt', () => {
    const r = computeRab({ luas: 36, bangunan: 'residensial', jenis: 'baru', kelas: 'menengah', desain: 1 });
    expect(r.raw.desMin).toBeCloseTo(5.4, 6);
    expect(r.raw.desMax).toBeCloseTo(12.6, 6);
    expect(r.headline.value).toBe('Rp 131,4 jt – Rp 210,6 jt');
    expect(r.subline).toBe('Termasuk estimasi jasa desain Rp 5,4 jt – Rp 12,6 jt');
  });

  it('komersial standar renovasi 100 m²: faktor kelas 0,8 dan jenis 1,1', () => {
    const r = computeRab({ luas: 100, bangunan: 'komersial', jenis: 'renovasi', kelas: 'standar', desain: 0 });
    expect(r.raw.perMin).toBeCloseTo(3.96, 6);
    expect(r.raw.perMax).toBeCloseTo(6.16, 6);
    expect(r.raw.min).toBeCloseTo(396, 6);
    expect(r.raw.max).toBeCloseTo(616, 6);
    expect(r.headline.value).toBe('Rp 396 jt – Rp 616 jt');
  });

  it('nilai besar diformat dalam satuan M (miliar)', () => {
    const r = computeRab({ luas: 50000, bangunan: 'residensial', jenis: 'baru', kelas: 'menengah', desain: 0 });
    expect(r.headline.value).toBe('Rp 175 M – Rp 275 M');
  });
});

describe('engine HVAC', () => {
  it('default 36 m² split gedung baru: 23,04–43,2 jt', () => {
    const r = computeHvac({ luas: 36, sistem: 'split', kondisi: 'baru' });
    expect(r.raw.perMin).toBeCloseTo(0.64, 6);
    expect(r.raw.perMax).toBeCloseTo(1.2, 6);
    expect(r.raw.min).toBeCloseTo(23.04, 6);
    expect(r.raw.max).toBeCloseTo(43.2, 6);
    expect(r.headline.value).toBe('Rp 23 jt – Rp 43,2 jt');
    expect(r.metrics[0].value).toBe('Rp 0,64 – 1,2 jt/m²');
  });

  it('VRV retrofit: mengalikan faktor sistem 1,35 dan kondisi 1,15', () => {
    const r = computeHvac({ luas: 200, sistem: 'vrv', kondisi: 'retrofit' });
    expect(r.raw.perMin).toBeCloseTo(0.8 * 1.35 * 1.15, 6);
    expect(r.raw.perMax).toBeCloseTo(1.5 * 1.35 * 1.15, 6);
    expect(r.raw.min).toBeCloseTo(200 * 0.8 * 1.35 * 1.15, 4);
    expect(r.raw.max).toBeCloseTo(200 * 1.5 * 1.35 * 1.15, 4);
    expect(r.subline).toBe('Sistem VRV / VRF · retrofit / renovasi');
  });

  it('AHU/DX adalah faktor sistem tertinggi', () => {
    const ahu = computeHvac({ luas: 10, sistem: 'ahu', kondisi: 'baru' });
    const split = computeHvac({ luas: 10, sistem: 'split', kondisi: 'baru' });
    expect(ahu.raw.max).toBeGreaterThan(split.raw.max);
    expect(ahu.raw.max / split.raw.max).toBeCloseTo(1.5 / 0.8, 6);
  });
});

describe('engine Maintenance', () => {
  it('default 100 m² semi-comprehensive 1×/bulan: 6,5–15,6 jt/bln, 78–187,2 jt/thn', () => {
    const r = computeMaintenance({ luas: 100, cakupan: 'semi', frekuensi: '1' });
    expect(r.raw.bulanMin).toBeCloseTo(6.5, 6);
    expect(r.raw.bulanMax).toBeCloseTo(15.6, 6);
    expect(r.raw.tahunMin).toBeCloseTo(78, 6);
    expect(r.raw.tahunMax).toBeCloseTo(187.2, 6);
    expect(r.headline.value).toBe('Rp 6,5 jt – Rp 15,6 jt / bulan');
    expect(r.subline).toBe('Setara Rp 78 jt – Rp 187,2 jt per tahun');
    expect(r.code).toMatch(/^SIM-MNT-[0-9A-Z]{6}$/);
  });

  it('cakupan comprehensive dan frekuensi 4×/bulan mengalikan faktor 1,8 dan 1,6', () => {
    const r = computeMaintenance({ luas: 1000, cakupan: 'comprehensive', frekuensi: '4' });
    expect(r.raw.perMin).toBeCloseTo(0.05 * 1.8 * 1.6, 6);
    expect(r.raw.perMax).toBeCloseTo(0.12 * 1.8 * 1.6, 6);
    expect(r.raw.bulanMin).toBeCloseTo(144, 6);
    expect(r.raw.bulanMax).toBeCloseTo(345.6, 6);
    expect(r.raw.tahunMin).toBeCloseTo(1728, 6);
    expect(r.raw.tahunMax).toBeCloseTo(4147.2, 6);
  });

  it('preventive 2×/bulan lebih murah daripada semi 1×/bulan per m²', () => {
    const preventive2 = computeMaintenance({ luas: 50, cakupan: 'preventive', frekuensi: '2' });
    const semi1 = computeMaintenance({ luas: 50, cakupan: 'semi', frekuensi: '1' });
    expect(preventive2.raw.perMax).toBeCloseTo(0.12 * 1.25, 6);
    expect(preventive2.raw.perMax).toBeLessThan(semi1.raw.perMax);
  });
});

describe('format', () => {
  it('format Btu, PK, per-m², dan rentang rupiah', () => {
    expect(formatBtu(5670)).toBe('5.700');
    expect(formatPk(0.75)).toBe('0,75');
    expect(formatPerM2(3.5, 5.5)).toBe('Rp 3,5 – 5,5 jt/m²');
    expect(formatRupiahJt(0.65, 'min')).toBe('Rp 650 rb');
    expect(formatRupiahJt(1260, 'max')).toBe('Rp 1,26 M');
    expect(formatRupiahJt(1.56, 'max')).toBe('Rp 1,6 jt');
  });

  it('displayValue memakai NBSP di dalam segmen dan hanya mengizinkan pindah baris di sekitar pemisah rentang', () => {
    const d = displayValue('Rp 6,5 jt – Rp 15,6 jt / bulan');
    expect(d).toBe('Rp\u00a06,5\u00a0jt – Rp\u00a015,6\u00a0jt\u00a0/\u00a0bulan');
    expect(d.split(' – ')).toHaveLength(2);
    expect(displayValue('± 6.300 BTU/hr')).toBe('±\u00a06.300\u00a0BTU/hr');
  });

  it('formatWaktuWib memakai zona Asia/Jakarta', () => {
    const date = new Date('2026-12-24T13:15:00Z');
    expect(formatWaktuWib(date)).toBe('24 Des 2026, 20.15 WIB');
  });
});
