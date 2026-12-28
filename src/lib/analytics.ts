type EventData = Record<string, string | number | boolean | undefined>;

/**
 * Event kustom Vercel Web Analytics (opsional; no-op bila skrip analytics tidak aktif).
 * Tidak mengirim data pribadi — hanya nama event dan metadata teknis.
 */
export function trackEvent(name: string, data?: EventData): void {
  try {
    const w = window as unknown as { va?: (...args: unknown[]) => void };
    if (typeof w.va === 'function') {
      w.va('event', { name, ...(data ?? {}) });
    }
  } catch {
    /* analytics tidak tersedia — abaikan */
  }
}
