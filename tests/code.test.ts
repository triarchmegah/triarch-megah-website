import { describe, expect, it } from 'vitest';
import { canonicalString, fnv1a, makeSimCode } from '@/features/simulator/code';

describe('kode simulasi deterministik', () => {
  it('fnv1a 32-bit cocok dengan vektor uji standar', () => {
    expect(fnv1a('hello')).toBe(0x4f9f2cab);
    expect(fnv1a('')).toBe(0x811c9dc5);
  });

  it('string kanonik mengurutkan kunci secara alfabetis', () => {
    expect(canonicalString('ac', { tipe: 'residensial', area: 9 })).toBe('ac|area=9&tipe=residensial');
    expect(canonicalString('rab', { luas: 36, desain: 0 })).toBe('rab|desain=0&luas=36');
  });

  it('kode berformat SIM-{MODE}-{6 base36} dan deterministik', () => {
    const p = { luas: 36, bangunan: 'residensial', jenis: 'baru', kelas: 'menengah', desain: 0 };
    const a = makeSimCode('rab', p);
    const b = makeSimCode('rab', { desain: 0, kelas: 'menengah', jenis: 'baru', bangunan: 'residensial', luas: 36 });
    expect(a).toMatch(/^SIM-RAB-[0-9A-Z]{6}$/);
    expect(a).toBe(b);
    expect(makeSimCode('maintenance', { luas: 100, cakupan: 'semi', frekuensi: '1' })).toMatch(/^SIM-MNT-[0-9A-Z]{6}$/);
    expect(makeSimCode('hvac', { luas: 36, sistem: 'split', kondisi: 'baru' })).toMatch(/^SIM-HVAC-[0-9A-Z]{6}$/);
    expect(makeSimCode('ac', { area: 9, tipe: 'residensial' })).toMatch(/^SIM-AC-[0-9A-Z]{6}$/);
  });

  it('parameter berbeda menghasilkan kode berbeda', () => {
    const base = { luas: 36, bangunan: 'residensial', jenis: 'baru', kelas: 'menengah', desain: 0 };
    expect(makeSimCode('rab', base)).not.toBe(makeSimCode('rab', { ...base, desain: 1 }));
    expect(makeSimCode('rab', base)).not.toBe(makeSimCode('rab', { ...base, luas: 37 }));
    expect(makeSimCode('rab', base)).not.toBe(makeSimCode('hvac', { luas: 36, sistem: 'split', kondisi: 'baru' }));
  });
});
