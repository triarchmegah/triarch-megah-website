import './simulator.css';
import { RATES, type SimMode } from '@/data/rates';
import { computeSimulation, type SimParams } from './engines';
import { decodeSimState, encodeSimState, absoluteSimUrl, MODES } from './urlState';
import { formatWaktuWib, nf0, nf1, displayValue } from './format';
import { updateResultCard } from './resultCard';
import { consultWhatsApp, nativeShare, shareWhatsApp } from './share';
import { downloadResultPng } from './download';
import { trackEvent } from '@/lib/analytics';
import type { SimulationResult } from './types';

type FieldKind = 'number' | 'integer' | 'select' | 'toggle';

interface FieldSpec {
  key: string;
  kind: FieldKind;
  min?: number;
  max?: number;
  label: string;
  unit?: string;
}

const SPECS: Record<SimMode, FieldSpec[]> = {
  ac: [
    { key: 'area', kind: 'number', min: 1, max: 1000, label: 'Luas ruangan', unit: 'm²' },
    { key: 'tinggi', kind: 'number', min: 2.5, max: 6, label: 'Tinggi plafon', unit: 'm' },
    { key: 'penghuni', kind: 'integer', min: 0, max: 500, label: 'Jumlah penghuni', unit: 'orang' },
    { key: 'watt', kind: 'number', min: 0, max: 50000, label: 'Beban peralatan', unit: 'W' },
    { key: 'tipe', kind: 'select', label: 'Tipe penggunaan' },
    { key: 'matahari', kind: 'select', label: 'Paparan matahari' }
  ],
  rab: [
    { key: 'luas', kind: 'number', min: 1, max: 50000, label: 'Luas lantai bangunan', unit: 'm²' },
    { key: 'bangunan', kind: 'select', label: 'Tipe bangunan' },
    { key: 'jenis', kind: 'select', label: 'Jenis pekerjaan' },
    { key: 'kelas', kind: 'select', label: 'Kelas kualitas' },
    { key: 'desain', kind: 'toggle', label: 'Jasa desain' }
  ],
  hvac: [
    { key: 'luas', kind: 'number', min: 1, max: 50000, label: 'Luas area dilayani', unit: 'm²' },
    { key: 'sistem', kind: 'select', label: 'Sistem tata udara' },
    { key: 'kondisi', kind: 'select', label: 'Kondisi gedung' }
  ],
  maintenance: [
    { key: 'luas', kind: 'number', min: 1, max: 50000, label: 'Luas area dikelola', unit: 'm²' },
    { key: 'cakupan', kind: 'select', label: 'Cakupan layanan' },
    { key: 'frekuensi', kind: 'select', label: 'Frekuensi kunjungan' }
  ]
};

function boundFmt(n: number): string {
  return Number.isInteger(n) ? nf0.format(n) : nf1.format(n);
}

function parseNumber(raw: string): number | null {
  const s = raw.trim().replace(/\s+/g, '').replace(',', '.');
  if (!/^\d+\.?\d*$/.test(s)) return null;
  const n = Number(s.endsWith('.') ? s.slice(0, -1) : s);
  return Number.isFinite(n) ? n : null;
}

function query<T extends Element>(parent: ParentNode, selector: string): T | null {
  return parent.querySelector<T>(selector);
}

function initSimulator(): void {
  const rootEl = query<HTMLElement>(document, '[data-sim-root]');
  if (!rootEl) return;
  const root: HTMLElement = rootEl;

  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-sim-tab]'));
  const panels: Partial<Record<SimMode, HTMLElement>> = {};
  root.querySelectorAll<HTMLElement>('[data-sim-panel]').forEach((panel) => {
    const id = panel.dataset.simPanel as SimMode | undefined;
    if (id) panels[id] = panel;
  });

  const resultEl = query<HTMLElement>(root, '[data-sim-result]');
  const liveEl = query<HTMLElement>(root, '[data-sim-live]');
  const pngCard = query<HTMLElement>(root, '[data-png-card]');
  const nativeBtn = query<HTMLButtonElement>(root, '[data-sim-action="native-share"]');
  const canNativeShare = typeof navigator.share === 'function';

  const decoded = decodeSimState(window.location.search);
  let mode: SimMode = decoded.mode;
  let params: SimParams = decoded.params;
  let current: SimulationResult | null = null;
  let validNow = false;
  let busy = false;
  let urlTimer: number | undefined;
  let liveTimer: number | undefined;

  /* ---------- Pesan error ---------- */
  function setFieldError(panel: HTMLElement, spec: FieldSpec, message: string | null): void {
    const field = query<HTMLElement>(panel, `[data-sim-field="${spec.key}"]`);
    const error = query<HTMLElement>(panel, `[data-error-for="${spec.key}"]`);
    if (error) {
      error.textContent = message ?? '';
      error.hidden = !message;
    }
    if (field) {
      if (message) field.setAttribute('aria-invalid', 'true');
      else field.removeAttribute('aria-invalid');
    }
  }

  function setActionError(message: string | null): void {
    const box = query<HTMLElement>(root, '[data-sim-action-error]');
    if (!box) return;
    box.textContent = message ?? '';
    box.hidden = !message;
  }

  function refreshActions(): void {
    root.querySelectorAll<HTMLButtonElement>('[data-sim-action]').forEach((btn) => {
      const isNative = btn.dataset.simAction === 'native-share';
      if (isNative) btn.hidden = !canNativeShare || !validNow;
      btn.disabled = !validNow || busy;
    });
  }

  function setBusy(value: boolean): void {
    busy = value;
    refreshActions();
  }

  /* ---------- Baca & validasi input ---------- */
  function readMode(m: SimMode, panel: HTMLElement): { data: Record<string, string | number>; valid: boolean } {
    const out: Record<string, string | number> = {};
    let valid = true;
    for (const spec of SPECS[m]) {
      const field = query<HTMLInputElement | HTMLSelectElement>(panel, `[data-sim-field="${spec.key}"]`);
      if (!field) {
        valid = false;
        continue;
      }
      let value: string | number = 0;
      let error: string | null = null;

      if (spec.kind === 'toggle') {
        value = (field as HTMLInputElement).checked ? 1 : 0;
      } else if (spec.kind === 'select') {
        const allowed = Array.from((field as HTMLSelectElement).options).map((o) => o.value);
        if (allowed.includes(field.value)) value = field.value;
        else error = `Pilih ${spec.label.toLowerCase()} yang tersedia.`;
      } else {
        const raw = field.value.trim();
        const min = spec.min ?? 0;
        const max = spec.max ?? 0;
        const range = `${boundFmt(min)} dan ${boundFmt(max)}${spec.unit ? ` ${spec.unit}` : ''}`;
        if (!raw) {
          error = `${spec.label} wajib diisi.`;
        } else if (spec.kind === 'integer') {
          const s = raw.replace(/\s+/g, '');
          if (!/^\d+$/.test(s)) error = `${spec.label} harus bilangan bulat.`;
          else if (Number(s) < min || Number(s) > max) error = `${spec.label} harus antara ${range}.`;
          else value = Number(s);
        } else {
          const n = parseNumber(raw);
          if (n === null) error = `${spec.label} harus berupa angka yang valid.`;
          else if (n < min || n > max) error = `${spec.label} harus antara ${range}.`;
          else value = n;
        }
      }

      if (error) valid = false;
      setFieldError(panel, spec, error);
      out[spec.key] = value;
    }
    return { data: out, valid };
  }

  function syncForm(m: SimMode): void {
    const panel = panels[m];
    if (!panel) return;
    const values = params[m] as unknown as Record<string, string | number>;
    for (const spec of SPECS[m]) {
      const field = query<HTMLInputElement | HTMLSelectElement>(panel, `[data-sim-field="${spec.key}"]`);
      if (!field) continue;
      const value = values[spec.key];
      if (spec.kind === 'toggle') (field as HTMLInputElement).checked = Number(value) === 1;
      else field.value = String(value);
      setFieldError(panel, spec, null);
    }
  }

  /* ---------- URL ---------- */
  function getUrl(): string {
    return absoluteSimUrl(mode, params, window.location.origin);
  }

  function writeUrl(immediate = false): void {
    window.clearTimeout(urlTimer);
    const apply = () => {
      const next = encodeSimState(mode, params);
      if (window.location.search !== next) {
        window.history.replaceState(null, '', `${window.location.pathname}${next}${window.location.hash}`);
      }
    };
    if (immediate) apply();
    else urlTimer = window.setTimeout(apply, 150);
  }

  /* ---------- Render hasil ---------- */
  function setOut(name: string, value: string): void {
    const node = query<HTMLElement>(root, `[data-out="${name}"]`);
    if (node) node.textContent = value;
  }

  function announce(text: string): void {
    if (!liveEl) return;
    window.clearTimeout(liveTimer);
    liveEl.textContent = '';
    liveTimer = window.setTimeout(() => {
      liveEl.textContent = text;
    }, 480);
  }

  function renderResult(result: SimulationResult, time: string): void {
    current = result;
    if (resultEl) resultEl.dataset.valid = 'true';
    setOut('code', result.code);
    setOut('label', result.headline.label);
    setOut('value', displayValue(result.headline.value));
    setOut('subline', displayValue(result.subline));
    setOut('references', result.references.join(' '));
    setOut('disclaimer', result.disclaimer);
    setOut('stamp', `Kode ${result.code} · ${time}`);

    const metrics = query<HTMLElement>(root, '[data-out="metrics"]');
    if (metrics) {
      metrics.textContent = '';
      result.metrics.slice(0, 3).forEach((m) => {
        const row = document.createElement('div');
        row.className = 'sim-metric';
        const dt = document.createElement('dt');
        dt.textContent = m.label;
        const dd = document.createElement('dd');
        dd.textContent = m.value;
        row.append(dt, dd);
        metrics.appendChild(row);
      });
    }

    const assumptions = query<HTMLElement>(root, '[data-out="assumptions"]');
    if (assumptions) {
      assumptions.textContent = '';
      result.assumptions.forEach((text) => {
        const li = document.createElement('li');
        li.textContent = text;
        assumptions.appendChild(li);
      });
    }

    if (pngCard) updateResultCard(pngCard, { result, time });
  }

  function updateResult(shouldAnnounce = true): boolean {
    const panel = panels[mode];
    if (!panel) return false;
    const { data, valid } = readMode(mode, panel);
    if (valid) {
      params = { ...params, [mode]: data } as unknown as SimParams;
      const time = formatWaktuWib(new Date());
      const result = computeSimulation(mode, { ...params });
      renderResult(result, time);
      validNow = true;
      refreshActions();
      if (shouldAnnounce) {
        announce(`Hasil diperbarui. ${result.headline.label}: ${result.headline.value}. ${result.subline}.`);
      }
      return true;
    }
    validNow = false;
    if (resultEl) resultEl.dataset.valid = 'false';
    refreshActions();
    announce('Input belum valid. Periksa pesan kesalahan pada formulir.');
    return false;
  }

  /* ---------- Mode / tab ---------- */
  function applyModeUI(m: SimMode): void {
    tabs.forEach((tab) => {
      const active = tab.dataset.simTab === m;
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.tabIndex = active ? 0 : -1;
    });
    (Object.keys(panels) as SimMode[]).forEach((key) => {
      const panel = panels[key];
      if (panel) panel.hidden = key !== m;
    });
  }

  function switchMode(next: SimMode): void {
    if (next === mode) return;
    mode = next;
    applyModeUI(next);
    setActionError(null);
    updateResult();
    writeUrl(true);
    trackEvent('sim_run', { mode: next });
  }

  /* ---------- Reset ---------- */
  function resetMode(m: SimMode): void {
    if (m === 'ac') params.ac = { ...RATES.ac.defaults };
    else if (m === 'rab') params.rab = { ...RATES.rab.defaults };
    else if (m === 'hvac') params.hvac = { ...RATES.hvac.defaults };
    else params.maintenance = { ...RATES.maintenance.defaults };
    syncForm(m);
    if (m === mode) {
      setActionError(null);
      updateResult();
      writeUrl(true);
    }
  }

  /* ---------- Event: tab ---------- */
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      const next = tab.dataset.simTab as SimMode | undefined;
      if (next) switchMode(next);
    });
    tab.addEventListener('keydown', (event) => {
      let nextIndex = -1;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = tabs.length - 1;
      if (nextIndex < 0) return;
      event.preventDefault();
      tabs[nextIndex].focus();
      const next = tabs[nextIndex].dataset.simTab as SimMode | undefined;
      if (next) switchMode(next);
    });
  });

  /* ---------- Event: input ---------- */
  MODES.forEach((m) => {
    const panel = panels[m];
    if (!panel) return;
    const handleEdit = () => {
      if (m !== mode) return;
      setActionError(null);
      updateResult();
      if (validNow) writeUrl();
    };
    panel.addEventListener('input', handleEdit);
    panel.addEventListener('change', handleEdit);
    panel.addEventListener('submit', (event) => event.preventDefault());

    const resetBtn = query<HTMLButtonElement>(root, `[data-sim-reset="${m}"]`);
    resetBtn?.addEventListener('click', () => {
      resetMode(m);
      const first = query<HTMLElement>(panel, '[data-sim-field]');
      first?.focus({ preventScroll: true });
    });
  });

  /* ---------- Event: aksi hasil ---------- */
  const action = (name: string) => query<HTMLButtonElement>(root, `[data-sim-action="${name}"]`);

  action('png')?.addEventListener('click', async () => {
    if (!current || !validNow || busy || !pngCard) return;
    setBusy(true);
    setActionError(null);
    try {
      await downloadResultPng({ card: pngCard, url: getUrl(), mode, code: current.code });
      window.triarchToast?.('Gambar simulasi diunduh.');
    } catch (error) {
      console.warn('[simulasi] gagal membuat PNG', error);
      setActionError('Gagal membuat gambar. Gunakan Salin Link Simulasi atau screenshot kartu hasil.');
      window.triarchToast?.('Gagal membuat gambar — gunakan Salin Link atau screenshot kartu.', 'error');
    } finally {
      setBusy(false);
    }
  });

  action('copy')?.addEventListener('click', () => {
    if (!current || !validNow) return;
    const url = getUrl();
    if (window.triarchCopyText) {
      void window.triarchCopyText(url, 'Link simulasi disalin');
    } else if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(url)
        .then(() => window.triarchToast?.('Link simulasi disalin'))
        .catch(() => window.triarchToast?.('Gagal menyalin link.', 'error'));
    }
  });

  action('wa-share')?.addEventListener('click', () => {
    if (!current || !validNow) return;
    setActionError(null);
    shareWhatsApp(current, getUrl());
  });

  action('wa-consult')?.addEventListener('click', () => {
    if (!current || !validNow) return;
    setActionError(null);
    consultWhatsApp(current, getUrl());
  });

  nativeBtn?.addEventListener('click', async () => {
    if (!current || !validNow) return;
    setActionError(null);
    try {
      await nativeShare(current, getUrl());
    } catch (error) {
      console.warn('[simulasi] gagal membagikan', error);
      window.triarchToast?.('Gagal membagikan. Gunakan Salin Link Simulasi.', 'error');
    }
  });

  /* ---------- Inisialisasi ---------- */
  MODES.forEach((m) => syncForm(m));
  applyModeUI(mode);
  if (decoded.notice) {
    const notice = query<HTMLElement>(root, '[data-sim-notice]');
    if (notice) {
      notice.textContent = decoded.notice;
      notice.hidden = false;
    }
  }
  updateResult(false);
  writeUrl(true);
  trackEvent('sim_run', { mode });
}

initSimulator();
