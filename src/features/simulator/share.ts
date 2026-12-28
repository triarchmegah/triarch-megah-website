import { MODE_META } from '@/data/rates';
import { buildSimConsultMessage, buildSimShareMessage, waLink, waShareLink } from '@/lib/wa';
import { trackEvent } from '@/lib/analytics';
import type { SimulationResult } from './types';

export function headlineSummary(r: SimulationResult): string {
  return `${r.headline.label}: ${r.headline.value}`;
}

/** Bagikan ke WhatsApp penerima bebas (tanpa nomor tujuan). */
export function shareWhatsApp(r: SimulationResult, url: string): void {
  const message = buildSimShareMessage({
    modeName: MODE_META[r.mode].name,
    headline: headlineSummary(r),
    url
  });
  window.open(waShareLink(message), '_blank', 'noopener,noreferrer');
  trackEvent('sim_share', { channel: 'whatsapp', mode: r.mode });
}

/** Konsultasikan hasil simulasi ke WhatsApp perusahaan. */
export function consultWhatsApp(r: SimulationResult, url: string): void {
  const message = buildSimConsultMessage({
    modeName: MODE_META[r.mode].name,
    code: r.code,
    headline: headlineSummary(r),
    url
  });
  window.open(waLink(message), '_blank', 'noopener,noreferrer');
  trackEvent('sim_share', { channel: 'consult', mode: r.mode });
}

export type NativeShareOutcome = 'shared' | 'cancelled' | 'unsupported';

/** Web Share API — hanya dipanggil bila `navigator.share` tersedia. */
export async function nativeShare(r: SimulationResult, url: string): Promise<NativeShareOutcome> {
  if (typeof navigator.share !== 'function') return 'unsupported';
  try {
    await navigator.share({
      title: `Simulasi ${MODE_META[r.mode].name} — PT TriArch Megah Indonesia`,
      text: headlineSummary(r),
      url
    });
    trackEvent('sim_share', { channel: 'native', mode: r.mode });
    return 'shared';
  } catch (error) {
    if ((error as DOMException | undefined)?.name === 'AbortError') return 'cancelled';
    throw error;
  }
}
