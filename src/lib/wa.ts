export const WA_NUMBER = '6282321257972';
export const WA_DISPLAY = '082321257972';

export function waLink(message: string, number: string = WA_NUMBER): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function waShareLink(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export interface ContactFormInput {
  nama: string;
  kebutuhan: string;
  luas?: string;
  lokasi?: string;
  pesan?: string;
}

export function buildContactMessage(input: ContactFormInput): string {
  const luas = input.luas?.trim() ? `${input.luas.trim()} m²` : '-';
  return [
    'Halo PT TriArch Megah Indonesia, saya ingin berkonsultasi:',
    `- Nama: ${input.nama.trim()}`,
    `- Kebutuhan: ${input.kebutuhan.trim()}`,
    `- Luas area: ${luas}`,
    `- Lokasi: ${input.lokasi?.trim() || '-'}`,
    `- Pesan: ${input.pesan?.trim() || '-'}`
  ].join('\n');
}

export function buildSurveyMessage(input: {
  nama: string;
  layanan: string;
  bangunan: string;
  luas?: string;
  lokasi: string;
  target: string;
  catatan?: string;
}): string {
  const luas = input.luas?.trim() ? `${input.luas.trim()} m²` : '-';
  return [
    'Halo PT TriArch Megah Indonesia, saya ingin menjadwalkan konsultasi/survei:',
    `- Nama: ${input.nama.trim()}`,
    `- Layanan: ${input.layanan}`,
    `- Jenis bangunan: ${input.bangunan}`,
    `- Luas area: ${luas}`,
    `- Lokasi: ${input.lokasi.trim()}`,
    `- Target waktu: ${input.target}`,
    `- Catatan: ${input.catatan?.trim() || '-'}`
  ].join('\n');
}

export function buildContextMessage(konteks: string): string {
  return `Halo PT TriArch Megah Indonesia, saya ingin berkonsultasi mengenai ${konteks}.`;
}

export function buildSimConsultMessage(input: {
  modeName: string;
  code: string;
  headline: string;
  url: string;
}): string {
  return [
    'Halo PT TriArch Megah Indonesia, saya ingin konsultasi hasil simulasi:',
    `- Mode: ${input.modeName}`,
    `- Kode: ${input.code}`,
    `- Ringkasan: ${input.headline}`,
    `- Link simulasi: ${input.url}`,
    'Mohon info lebih lanjut. Terima kasih.'
  ].join('\n');
}

export function buildSimShareMessage(input: { modeName: string; headline: string; url: string }): string {
  return ['Coba simulasi ' + input.modeName + ' dari PT TriArch Megah Indonesia:', input.headline, input.url].join('\n');
}
