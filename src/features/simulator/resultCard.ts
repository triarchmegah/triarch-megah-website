import { MODE_META } from '@/data/rates';
import { displayValue } from './format';
import type { SimulationResult } from './types';

function setText(root: ParentNode, selector: string, value: string): void {
  const node = root.querySelector<HTMLElement>(selector);
  if (node) node.textContent = value;
}

function fillList(root: ParentNode, selector: string, tag: string, className: string, items: string[]): void {
  const box = root.querySelector<HTMLElement>(selector);
  if (!box) return;
  box.textContent = '';
  for (const item of items) {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = item;
    box.appendChild(node);
  }
}

export interface CardSnapshot {
  result: SimulationResult;
  time: string;
}

/**
 * Memperbarui kartu PNG tersembunyi (1080×1350) dari `SimulationResult`.
 * Isi kartu identik dengan kartu hasil di halaman: headline, metrik, ringkasan input,
 * asumsi utama (maks. 3), acuan, kode + waktu, QR, disclaimer, dan kontak WhatsApp.
 */
export function updateResultCard(card: HTMLElement, snap: CardSnapshot): void {
  const { result: r, time } = snap;
  setText(card, '[data-png="mode"]', MODE_META[r.mode].name);
  setText(card, '[data-png="label"]', r.headline.label);
  setText(card, '[data-png="value"]', displayValue(r.headline.value));
  setText(card, '[data-png="sub"]', displayValue(r.subline));
  setText(card, '[data-png="ref"]', `Acuan: ${r.references.join(' ')}`);
  setText(card, '[data-png="code"]', r.code);
  setText(card, '[data-png="stamp"]', time);

  const metrics = card.querySelector<HTMLElement>('[data-png="metrics"]');
  if (metrics) {
    metrics.textContent = '';
    r.metrics.slice(0, 3).forEach((m) => {
      const box = document.createElement('div');
      box.className = 'sim-png-metric';
      const label = document.createElement('div');
      label.className = 'sim-png-metric__label';
      label.textContent = m.label;
      const value = document.createElement('div');
      value.className = 'sim-png-metric__value';
      value.textContent = m.value;
      box.append(label, value);
      metrics.appendChild(box);
    });
  }

  const inputs = card.querySelector<HTMLElement>('[data-png="inputs"]');
  if (inputs) {
    inputs.textContent = '';
    r.summary.slice(0, 6).forEach((row) => {
      const box = document.createElement('div');
      box.className = 'sim-png-input';
      const label = document.createElement('span');
      label.className = 'sim-png-input__label';
      label.textContent = row.label;
      const value = document.createElement('span');
      value.className = 'sim-png-input__value';
      value.textContent = row.value;
      box.append(label, value);
      inputs.appendChild(box);
    });
  }

  fillList(card, '[data-png="assumptions"]', 'li', '', r.assumptions.slice(0, 3));
}
