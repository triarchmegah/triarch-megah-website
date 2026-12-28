const LOCALE = 'id-ID';

export const nf0 = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 });
export const nf1 = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 1 });
export const nf2 = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 2 });

/** Angka umum dengan maksimal `maxFraction` desimal, locale id-ID. */
export function formatNumber(n: number, maxFraction = 2): string {
  return new Intl.NumberFormat(LOCALE, { maximumFractionDigits: maxFraction }).format(n);
}

export function ceilTo(n: number, step: number): number {
  return Math.ceil(n / step - 1e-9) * step;
}

export function floorTo(n: number, step: number): number {
  return Math.floor(n / step + 1e-9) * step;
}

/** BTU/hr dibulatkan ke atas kelipatan 100 lalu diformat (mis. "6.300"). */
export function formatBtu(n: number): string {
  return nf0.format(ceilTo(n, 100));
}

/** PK dengan maksimal dua desimal, locale id-ID (mis. "0,75"). */
export function formatPk(n: number): string {
  return nf2.format(n);
}

/**
 * Pembulatan nilai rupiah (satuan juta) untuk tampilan:
 * minimum dibulatkan ke bawah, maksimum ke atas. Di atas 1 jt pada 0,1 jt;
 * di bawah 1 jt pada 0,01 jt — agar estimasi kecil tetap masuk akal.
 */
export function roundRupiahJt(jt: number, dir: 'min' | 'max'): number {
  const step = jt < 1 ? 0.01 : 0.1;
  const r = dir === 'min' ? floorTo(jt, step) : ceilTo(jt, step);
  return Math.max(step, Math.round(r * 100) / 100);
}

/** Format ringkas rupiah dari satuan juta: "Rp 650 rb", "Rp 126 jt", "Rp 2,25 M". */
export function formatRupiahJt(jtRaw: number, dir: 'min' | 'max'): string {
  const jt = roundRupiahJt(jtRaw, dir);
  if (jt >= 1000) return `Rp ${nf2.format(jt / 1000)} M`;
  if (jt >= 1) return `Rp ${nf1.format(jt)} jt`;
  return `Rp ${nf0.format(jt * 1000)} rb`;
}

export function formatRupiahRange(minJt: number, maxJt: number): string {
  return `${formatRupiahJt(minJt, 'min')} – ${formatRupiahJt(maxJt, 'max')}`;
}

/** Rentang tarif per m² dalam juta rupiah, tanpa pembulatan kasar (maks. 2 desimal). */
export function formatPerM2(minJt: number, maxJt: number): string {
  return `Rp ${nf2.format(minJt)} – ${nf2.format(maxJt)} jt/m²`;
}

/**
 * Teks nilai untuk ditampilkan di kartu: spasi di dalam setiap segmen diubah menjadi
 * non-breaking space, sedangkan spasi di sekitar pemisah " – " tetap boleh dipakai
 * untuk pindah baris. Dengan begitu "Rp 15,6 jt / bulan" tidak terpotong menjadi "jt" saja.
 * Nilai asli (untuk pesan WhatsApp, URL, salin) tidak diubah.
 */
export function displayValue(text: string): string {
  return text
    .split(' – ')
    .map((part) => part.replace(/ /g, '\u00a0'))
    .join(' – ');
}

/** Tanggal & jam WIB, mis. "24 Des 2026, 20.15 WIB". */
export function formatWaktuWib(date: Date = new Date()): string {
  const datePart = new Intl.DateTimeFormat(LOCALE, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta'
  }).format(date);
  const timePart = new Intl.DateTimeFormat(LOCALE, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Jakarta'
  }).format(date);
  return `${datePart}, ${timePart} WIB`;
}
