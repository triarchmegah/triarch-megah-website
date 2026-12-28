import { describe, expect, it } from 'vitest';
import { createChat, choose, submitText, buildSurveyWaMessage, TOPIC_CHIPS } from '@/features/chatbot/engine';
import { matchTopic, normalizeText, isMenuCommand } from '@/features/chatbot/keywords';

describe('chatbot keywords', () => {
  it('menormalkan huruf, aksen, dan spasi', () => {
    expect(normalizeText('  Biaya   RENOVASI  ')).toBe('biaya renovasi');
    expect(normalizeText('Konsültasi')).toBe('konsultasi');
  });

  it('memetakan pertanyaan ke topik yang tepat', () => {
    expect(matchTopic('Berapa biaya renovasi?')).toBe('estimasi');
    expect(matchTopic('Saya mau tanya soal AC')).toBe('layanan');
    expect(matchTopic('Di mana alamat kantor?')).toBe('kontak');
    expect(matchTopic('Portofolio proyeknya apa saja?')).toBe('portofolio');
    expect(matchTopic('Bisa jadwalkan survei?')).toBe('survei');
    expect(matchTopic('Profil dan legalitas perusahaan')).toBe('profil');
    expect(matchTopic('Brand apa saja yang didukung?')).toBe('klien');
    expect(matchTopic('Apakah melayani Karawang?')).toBe('wilayah');
    expect(matchTopic('Halo apa kabar')).toBeNull();
    expect(matchTopic('')).toBeNull();
  });

  it('mengenali perintah menu', () => {
    expect(isMenuCommand('Menu')).toBe(true);
    expect(isMenuCommand('kembali')).toBe(true);
    expect(isMenuCommand('mulai')).toBe(false);
  });
});

describe('chatbot engine', () => {
  it('sapaan awal berisi 8 topik', () => {
    const state = createChat();
    expect(state.transcript).toHaveLength(2);
    expect(state.chips).toHaveLength(8);
    expect(TOPIC_CHIPS.map((c) => c.id)).toEqual([
      'topic-layanan',
      'topic-estimasi',
      'topic-portofolio',
      'topic-survei',
      'topic-profil',
      'topic-klien',
      'topic-wilayah',
      'topic-kontak'
    ]);
  });

  it('pertanyaan biaya mengarah ke alur Estimasi RAB dengan tautan simulasi terisi', () => {
    const state = createChat();
    submitText(state, 'Berapa biaya bangun ruko?');
    expect(state.nodeId).toBe('estimasi');

    choose(state, 'opt:est-rab-luas');
    expect(state.nodeId).toBe('est-rab-luas');
    expect(state.input?.field).toBe('est_rab_luas');

    submitText(state, 'abc');
    expect(state.nodeId).toBe('est-rab-luas');
    expect(state.transcript[state.transcript.length - 1].text).toContain('angka luas area');

    submitText(state, '120');
    expect(state.nodeId).toBe('est-rab-bangunan');
    choose(state, 'opt:est-rab-jenis:komersial');
    expect(state.data.est_bangunan).toBe('komersial');
    choose(state, 'opt:est-rab-result:baru');

    expect(state.nodeId).toBe('est-rab-result');
    const nav = state.chips.find((c) => c.kind === 'nav');
    expect(nav?.href).toBe('/simulasi?mode=rab&luas=120&bangunan=komersial&jenis=baru');
  });

  it('alur survei 7 langkah mengumpulkan data, menampilkan ringkasan, dan mengirim ke WhatsApp', () => {
    const state = createChat();
    choose(state, 'topic-survei');
    expect(state.nodeId).toBe('survey-nama');

    submitText(state, 'A');
    expect(state.nodeId).toBe('survey-nama');
    expect(state.transcript[state.transcript.length - 1].text).toBe('Nama minimal 2 karakter.');

    submitText(state, 'Budi Santoso');
    expect(state.nodeId).toBe('survey-layanan');
    choose(state, 'opt:survey-bangunan:konstruksi-sipil');
    expect(state.nodeId).toBe('survey-bangunan');
    expect(state.data.layanan).toBe('konstruksi-sipil');

    choose(state, 'opt:survey-luas:komersial');
    expect(state.nodeId).toBe('survey-luas');
    submitText(state, '120');
    expect(state.nodeId).toBe('survey-lokasi');

    submitText(state, 'Bekasi');
    expect(state.nodeId).toBe('survey-target');
    choose(state, 'opt:survey-catatan:sebulan');
    expect(state.nodeId).toBe('survey-catatan');

    submitText(state, 'Renovasi lantai 2');
    expect(state.nodeId).toBe('survey-summary');
    expect(state.summary?.rows).toEqual([
      { label: 'Nama', value: 'Budi Santoso' },
      { label: 'Layanan', value: 'Konstruksi & Sipil' },
      { label: 'Jenis bangunan', value: 'Komersial' },
      { label: 'Luas area', value: '120 m²' },
      { label: 'Lokasi', value: 'Bekasi' },
      { label: 'Target waktu', value: 'Sebulan ke depan' },
      { label: 'Catatan', value: 'Renovasi lantai 2' }
    ]);
    expect(state.chips.map((c) => c.id)).toEqual(['survey-send', 'survey-back', 'survey-cancel']);

    choose(state, 'survey-send');
    const last = state.transcript[state.transcript.length - 1];
    expect(last.link?.href.startsWith('https://wa.me/6282321257972?text=')).toBe(true);
    const decoded = decodeURIComponent(last.link?.href.split('text=')[1] ?? '');
    expect(decoded).toContain('- Nama: Budi Santoso');
    expect(decoded).toContain('- Layanan: Konstruksi & Sipil');
    expect(buildSurveyWaMessage(state.data)).toContain('- Lokasi: Bekasi');
  });

  it('langkah opsional dapat dilewati dan pembatalan saat mengisi meminta konfirmasi', () => {
    const state = createChat();
    choose(state, 'topic-survei');
    submitText(state, 'Siti');
    choose(state, 'opt:survey-bangunan:belum');
    choose(state, 'opt:survey-luas:residensial');
    expect(state.nodeId).toBe('survey-luas');
    choose(state, 'skip');
    expect(state.nodeId).toBe('survey-lokasi');
    expect(state.data.luas).toBe('');

    submitText(state, 'menu');
    expect(state.pending).not.toBeNull();
    expect(state.chips.map((c) => c.id)).toEqual(['cancel-yes', 'cancel-no']);

    choose(state, 'cancel-no');
    expect(state.pending).toBeNull();
    expect(state.nodeId).toBe('survey-lokasi');
    expect(state.input?.field).toBe('lokasi');
  });

  it('fallback untuk pertanyaan tak dikenal menyertakan chip WhatsApp', () => {
    const state = createChat();
    submitText(state, 'xyzabc');
    const last = state.transcript[state.transcript.length - 1];
    expect(last.role).toBe('bot');
    expect(last.text).toContain('belum menemukan info');
    expect(state.chips.some((c) => c.kind === 'wa')).toBe(true);
  });
});
