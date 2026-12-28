import { toPng } from 'html-to-image';
import QRCode from 'qrcode';
import { trackEvent } from '@/lib/analytics';
import type { SimMode } from '@/data/rates';

const LOGO_PATH = '/images/logo/triarch-mark.webp';
let logoCache: string | null = null;

async function logoDataUrl(): Promise<string> {
  if (logoCache) return logoCache;
  const response = await fetch(LOGO_PATH);
  if (!response.ok) throw new Error(`Logo request failed: ${response.status}`);
  const blob = await response.blob();
  logoCache = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error('Logo read failed'));
    reader.readAsDataURL(blob);
  });
  return logoCache;
}

function waitForImage(img: HTMLImageElement | null): Promise<void> {
  if (!img) return Promise.resolve();
  if (img.complete && img.naturalWidth > 0) return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => {
      img.removeEventListener('load', done);
      img.removeEventListener('error', done);
      resolve();
    };
    img.addEventListener('load', done);
    img.addEventListener('error', done);
  });
}

function waitForFonts(limitMs = 2000): Promise<void> {
  if (typeof document.fonts === 'undefined') return Promise.resolve();
  return Promise.race([
    document.fonts.ready.then(() => undefined),
    new Promise<void>((resolve) => window.setTimeout(resolve, limitMs))
  ]);
}

export interface PngRequest {
  card: HTMLElement;
  url: string;
  mode: SimMode;
  code: string;
}

/**
 * Merender kartu PNG 1080×1350 @2x (2160×2700) lalu memicu unduhan.
 * Logo & QR disematkan sebagai data URL, font ditunggu (maks. 2 dtk).
 */
export async function downloadResultPng({ card, url, mode, code }: PngRequest): Promise<void> {
  const qrImg = card.querySelector<HTMLImageElement>('[data-png-qr]');
  const logoImg = card.querySelector<HTMLImageElement>('[data-png-logo]');

  const [qr, logo] = await Promise.all([
    QRCode.toDataURL(url, {
      errorCorrectionLevel: 'M',
      margin: 0,
      width: 360,
      color: { dark: '#0a1628ff', light: '#ffffffff' }
    }),
    logoDataUrl().catch(() => null)
  ]);

  if (qrImg) qrImg.src = qr;
  if (logo && logoImg) logoImg.src = logo;

  await Promise.all([waitForImage(qrImg), waitForImage(logoImg), waitForFonts()]);

  const dataUrl = await toPng(card, {
    width: 1080,
    height: 1350,
    pixelRatio: 2,
    cacheBust: true,
    backgroundColor: '#0b0d11'
  });

  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `simulasi-${mode}-${code}.png`;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();

  trackEvent('sim_download_png', { mode });
}
