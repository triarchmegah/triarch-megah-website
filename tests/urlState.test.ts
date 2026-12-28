import { describe, expect, it } from 'vitest';
import {
  absoluteSimUrl,
  decodeSimState,
  defaultParams,
  encodeSimPath,
  encodeSimState,
  INVALID_NOTICE
} from '@/features/simulator/urlState';

describe('urlState', () => {
  it('query kosong menghasilkan mode ac dengan nilai default', () => {
    const s = decodeSimState('');
    expect(s.mode).toBe('ac');
    expect(s.notice).toBeNull();
    expect(s.params).toEqual(defaultParams());
    expect(s.params.ac).toEqual({ area: 9, tipe: 'residensial', tinggi: 3, penghuni: 0, watt: 0, matahari: 'sedang' });
  });

  it('membaca parameter valid tanpa notice', () => {
    const s = decodeSimState('?mode=rab&luas=120&bangunan=komersial&desain=1');
    expect(s.mode).toBe('rab');
    expect(s.notice).toBeNull();
    expect(s.params.rab).toEqual({
      luas: 120,
      bangunan: 'komersial',
      jenis: 'baru',
      kelas: 'menengah',
      desain: 1
    });
  });

  it('encode menghilangkan parameter yang sama dengan default', () => {
    expect(encodeSimState('rab', defaultParams())).toBe('?mode=rab');
    expect(encodeSimState('maintenance', defaultParams())).toBe('?mode=maintenance');
    const p = defaultParams();
    p.ac.tinggi = 3.5;
    p.ac.matahari = 'tinggi';
    expect(encodeSimState('ac', p)).toBe('?mode=ac&tinggi=3.5&matahari=tinggi');
  });

  it('round-trip encode → decode mempertahankan nilai & tanpa notice', () => {
    const p = defaultParams();
    p.ac = { area: 18, tipe: 'komersial', tinggi: 3.5, penghuni: 2, watt: 120, matahari: 'tinggi' };
    p.rab = { luas: 120.5, bangunan: 'komersial', jenis: 'renovasi', kelas: 'premium', desain: 1 };
    p.hvac = { luas: 240, sistem: 'vrv', kondisi: 'retrofit' };
    p.maintenance = { luas: 500, cakupan: 'comprehensive', frekuensi: '4' };

    for (const mode of ['ac', 'rab', 'hvac', 'maintenance'] as const) {
      const s = decodeSimState(encodeSimState(mode, p));
      expect(s.mode).toBe(mode);
      expect(s.notice).toBeNull();
      expect(s.params[mode]).toEqual(p[mode]);
    }
  });

  it('mode tidak dikenal kembali ke ac dengan notice', () => {
    const s = decodeSimState('?mode=xyz&area=12');
    expect(s.mode).toBe('ac');
    expect(s.params.ac.area).toBe(12);
    expect(s.notice).toBe(INVALID_NOTICE);
  });

  it('nilai di luar rentang di-clamp dan memicu notice', () => {
    const high = decodeSimState('?mode=ac&area=5000&tinggi=99&penghuni=2.4&watt=-5');
    expect(high.params.ac.area).toBe(1000);
    expect(high.params.ac.tinggi).toBe(6);
    expect(high.params.ac.penghuni).toBe(2);
    expect(high.params.ac.watt).toBe(0);
    expect(high.notice).toBe(INVALID_NOTICE);

    const low = decodeSimState('?mode=rab&luas=0');
    expect(low.params.rab.luas).toBe(1);
    expect(low.notice).toBe(INVALID_NOTICE);
  });

  it('nilai bukan angka, enum asing, toggle asing, dan kunci asing memicu notice', () => {
    expect(decodeSimState('?mode=ac&area=abc').params.ac.area).toBe(9);
    expect(decodeSimState('?mode=ac&area=abc').notice).toBe(INVALID_NOTICE);

    const en = decodeSimState('?mode=rab&bangunan=foo');
    expect(en.params.rab.bangunan).toBe('residensial');
    expect(en.notice).toBe(INVALID_NOTICE);

    const tg = decodeSimState('?mode=rab&desain=2');
    expect(tg.params.rab.desain).toBe(0);
    expect(tg.notice).toBe(INVALID_NOTICE);

    const unk = decodeSimState('?mode=ac&luas=10');
    expect(unk.params.ac.area).toBe(9);
    expect(unk.notice).toBe(INVALID_NOTICE);
  });

  it('menerima koma sebagai pemisah desimal dan frekuensi maintenance', () => {
    const s = decodeSimState('?mode=ac&tinggi=3,5');
    expect(s.params.ac.tinggi).toBe(3.5);
    expect(s.notice).toBeNull();

    const m = decodeSimState('?mode=maintenance&frekuensi=4');
    expect(m.params.maintenance.frekuensi).toBe('4');
    expect(m.notice).toBeNull();
  });

  it('path relatif & URL absolut dapat dipakai untuk berbagi', () => {
    const p = defaultParams();
    expect(encodeSimPath('hvac', p)).toBe('/simulasi?mode=hvac');
    expect(absoluteSimUrl('hvac', p, 'https://example.com/')).toBe('https://example.com/simulasi?mode=hvac');
    p.hvac.luas = 36;
    p.hvac.sistem = 'vrv';
    expect(encodeSimPath('hvac', p)).toBe('/simulasi?mode=hvac&sistem=vrv');
  });
});
