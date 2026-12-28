import { describe, expect, it } from 'vitest';
import {
  WA_NUMBER,
  buildContactMessage,
  buildContextMessage,
  buildSimConsultMessage,
  buildSimShareMessage,
  buildSurveyMessage,
  waLink,
  waShareLink
} from '@/lib/wa';

describe('builder WhatsApp', () => {
  it('nomor perusahaan & format tautan', () => {
    expect(WA_NUMBER).toBe('6282321257972');
    expect(waLink('Halo dunia')).toBe('https://wa.me/6282321257972?text=Halo%20dunia');
    expect(waShareLink('a & b')).toBe('https://wa.me/?text=a%20%26%20b');
  });

  it('buildContactMessage mengisi field kosong dengan tanda hubung', () => {
    const msg = buildContactMessage({ nama: 'Budi', kebutuhan: 'Sistem Tata Udara (HVAC) & ME' });
    expect(msg).toBe(
      [
        'Halo PT TriArch Megah Indonesia, saya ingin berkonsultasi:',
        '- Nama: Budi',
        '- Kebutuhan: Sistem Tata Udara (HVAC) & ME',
        '- Luas area: -',
        '- Lokasi: -',
        '- Pesan: -'
      ].join('\n')
    );
  });

  it('buildContactMessage menyertakan luas, lokasi, dan pesan yang diisi', () => {
    const msg = buildContactMessage({
      nama: ' Siti ',
      kebutuhan: 'Konstruksi & Sipil',
      luas: '120',
      lokasi: 'Bekasi',
      pesan: 'Renovasi ruko'
    });
    expect(msg).toContain('- Nama: Siti');
    expect(msg).toContain('- Luas area: 120 m²');
    expect(msg).toContain('- Lokasi: Bekasi');
    expect(msg).toContain('- Pesan: Renovasi ruko');
  });

  it('buildSurveyMessage memuat 7 baris kategori', () => {
    const msg = buildSurveyMessage({
      nama: 'Budi',
      layanan: 'Sistem Tata Udara (HVAC) & ME',
      bangunan: 'Industri',
      luas: '',
      lokasi: 'Karawang',
      target: '1–3 bulan',
      catatan: ''
    });
    expect(msg.split('\n')[0]).toBe('Halo PT TriArch Megah Indonesia, saya ingin menjadwalkan konsultasi/survei:');
    expect(msg).toContain('- Layanan: Sistem Tata Udara (HVAC) & ME');
    expect(msg).toContain('- Luas area: -');
    expect(msg).toContain('- Catatan: -');
    expect(msg.split('\n')).toHaveLength(8);
  });

  it('pesan simulasi mengikuti format Lampiran B.3', () => {
    const consult = buildSimConsultMessage({
      modeName: 'Estimasi RAB',
      code: 'SIM-RAB-ABC123',
      headline: 'Perkiraan biaya konstruksi: Rp 126 jt – Rp 198 jt',
      url: 'https://example.com/simulasi?mode=rab'
    });
    expect(consult).toBe(
      [
        'Halo PT TriArch Megah Indonesia, saya ingin konsultasi hasil simulasi:',
        '- Mode: Estimasi RAB',
        '- Kode: SIM-RAB-ABC123',
        '- Ringkasan: Perkiraan biaya konstruksi: Rp 126 jt – Rp 198 jt',
        '- Link simulasi: https://example.com/simulasi?mode=rab',
        'Mohon info lebih lanjut. Terima kasih.'
      ].join('\n')
    );

    const share = buildSimShareMessage({
      modeName: 'Kapasitas AC',
      headline: 'Kebutuhan pendinginan: ± 6.300 BTU/hr',
      url: 'https://example.com/simulasi?mode=ac'
    });
    expect(share).toBe(
      [
        'Coba simulasi Kapasitas AC dari PT TriArch Megah Indonesia:',
        'Kebutuhan pendinginan: ± 6.300 BTU/hr',
        'https://example.com/simulasi?mode=ac'
      ].join('\n')
    );
  });

  it('buildContextMessage dan waLink menghasilkan tautan terenkode', () => {
    const msg = buildContextMessage('layanan Konstruksi & Sipil');
    expect(msg).toBe('Halo PT TriArch Megah Indonesia, saya ingin berkonsultasi mengenai layanan Konstruksi & Sipil.');
    const href = waLink(msg);
    expect(href.startsWith('https://wa.me/6282321257972?text=')).toBe(true);
    expect(decodeURIComponent(href.split('text=')[1])).toBe(msg);
  });
});
