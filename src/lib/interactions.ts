import { trackEvent } from './analytics';

declare global {
  interface Window {
    triarchCopyText?: (text: string, okMessage?: string) => Promise<boolean>;
    triarchToast?: (message: string, tone?: 'default' | 'error') => void;
  }
}

let toastTimer: number | undefined;

export function showToast(message: string, tone: 'default' | 'error' = 'default'): void {
  let root = document.getElementById('toast-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'toast-root';
    root.className = 'toast-root';
    root.setAttribute('aria-live', 'polite');
    root.setAttribute('aria-atomic', 'true');
    document.body.appendChild(root);
  }
  let toast = root.querySelector<HTMLElement>('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    root.appendChild(toast);
  }
  toast.textContent = message;
  toast.dataset.tone = tone;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast?.classList.remove('is-visible'), 3600);
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* lanjut ke fallback */
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    area.style.pointerEvents = 'none';
    document.body.appendChild(area);
    area.select();
    area.setSelectionRange(0, area.value.length);
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

/** Inisialisasi perilaku global lintas halaman (tanpa framework). */
export function initInteractions(): void {
  if (document.documentElement.dataset.interactions === '1') return;
  document.documentElement.dataset.interactions = '1';

  if (typeof window !== 'undefined') {
    window.triarchToast = showToast;
    window.triarchCopyText = async (text: string, okMessage = 'Tersalin ke papan klip') => {
      const ok = await copyText(text);
      showToast(ok ? okMessage : 'Gagal menyalin — salin tautan secara manual.', ok ? 'default' : 'error');
      return ok;
    };
  }

  /* Pelacakan klik WhatsApp (tanpa data pribadi). */
  document.addEventListener('click', (event) => {
    const target = event.target as Element | null;
    const trigger = target?.closest<HTMLElement>('[data-wa-click]');
    if (!trigger) return;
    trackEvent('wa_click', { source: trigger.dataset.waClick || 'unknown' });
  });

  /* Anchor offset untuk header tetap saat Lenis tidak aktif. */
  const anchorTargetTop = (el: Element): number => {
    const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    return el.getBoundingClientRect().top + window.scrollY - (margin || 92);
  };

  document.addEventListener('click', (event) => {
    const target = event.target as Element | null;
    const link = target?.closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link) return;
    const hash = link.getAttribute('href');
    if (!hash || hash.length < 2) return;
    const el = document.getElementById(hash.slice(1));
    if (!el) return;
    if (window.__lenis) return;
    event.preventDefault();
    const top = anchorTargetTop(el);
    window.scrollTo({ top, behavior: 'smooth' });
    /* URL tetap bersih tanpa fragmen # untuk navigasi dalam halaman. */
    history.replaceState(null, '', window.location.pathname + window.location.search);
  });

  /* Kompatibilitas tautan lama berbasis #: gulir ke seksi lalu bersihkan URL. */
  const handleHash = () => {
    if (!window.location.hash) return;
    const el = document.getElementById(window.location.hash.slice(1));
    if (!el) return;
    const top = anchorTargetTop(el);
    if (window.__lenis) window.__lenis.scrollTo(top, { immediate: true, force: true });
    else window.scrollTo({ top, behavior: 'auto' });
    history.replaceState(null, '', window.location.pathname + window.location.search);
  };
  if (window.location.hash) window.setTimeout(handleHash, 60);
  window.addEventListener('hashchange', handleHash);
}
