import './chat.css';
import {
  createChat,
  choose,
  submitText,
  buildSurveyWaUrl,
  type ChatState,
  type Turn
} from './engine';
import type { Chip, Summary } from './flows';
import { buildContextMessage, waLink } from '@/lib/wa';

const ICON_WA =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>';

const ICON_RESTART =
  '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/></svg>';
const ICON_CLOSE =
  '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
const ICON_SEND =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>';

let state: ChatState | null = null;
let panel: HTMLElement | null = null;
let logEl: HTMLElement | null = null;
let chipsEl: HTMLElement | null = null;
let formEl: HTMLFormElement | null = null;
let inputEl: HTMLInputElement | null = null;
let launchBtn: HTMLButtonElement | null = null;

let built = false;
let isOpen = false;
let busy = false;
let locked = false;
let lastFocus: HTMLElement | null = null;
let closeTimer: number | undefined;
let summaryShown: Summary | null = null;

function prefersReduced(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, prefersReduced() ? 0 : ms));
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  attrs?: Record<string, string>
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  }
  return node;
}

function ensureBuilt(): boolean {
  if (built) return true;
  const root = document.getElementById('chat-root');
  if (!root) return false;
  launchBtn = document.getElementById('chat-launcher') as HTMLButtonElement | null;

  panel = el('section', 'chat-panel', {
    id: 'chat-panel',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-label': 'TriArch Assistant',
    tabindex: '-1',
    'data-lenis-prevent': ''
  });
  panel.hidden = true;

  const head = el('header', 'chat-head');
  const titles = el('div', 'chat-head__titles');
  const title = el('p', 'chat-head__title');
  title.textContent = 'TriArch Assistant';
  const sub = el('p', 'chat-head__sub');
  sub.textContent = 'Panduan layanan & estimasi proyek';
  titles.append(title, sub);

  const actions = el('div', 'chat-head__actions');
  const waBtn = el('a', 'chat-iconbtn chat-iconbtn--wa chat-head__wa', {
    href: waLink(buildContextMessage('kebutuhan proyek saya')),
    target: '_blank',
    rel: 'noopener noreferrer',
    'aria-label': 'Chat via WhatsApp',
    title: 'Chat via WhatsApp',
    'data-wa-click': 'chat-header'
  });
  waBtn.innerHTML = ICON_WA;
  const restartBtn = el('button', 'chat-iconbtn', {
    type: 'button',
    'aria-label': 'Mulai ulang percakapan',
    title: 'Mulai ulang'
  });
  restartBtn.innerHTML = ICON_RESTART;
  const closeBtn = el('button', 'chat-iconbtn', {
    type: 'button',
    'aria-label': 'Tutup TriArch Assistant',
    title: 'Tutup'
  });
  closeBtn.innerHTML = ICON_CLOSE;
  actions.append(waBtn, restartBtn, closeBtn);
  head.append(titles, actions);

  logEl = el('div', 'chat-log', {
    role: 'log',
    'aria-live': 'polite',
    'aria-relevant': 'additions text',
    tabindex: '0'
  });

  chipsEl = el('div', 'chat-chips', { role: 'group', 'aria-label': 'Pilihan jawaban' });

  formEl = el('form', 'chat-input-row', { novalidate: '' });
  const label = el('label', 'chat-sr-only', { for: 'chat-input' });
  label.textContent = 'Tulis pertanyaan atau jawaban';
  inputEl = el('input', 'chat-input', {
    id: 'chat-input',
    type: 'text',
    autocomplete: 'off',
    enterkeyhint: 'send',
    placeholder: 'Tulis pesan…'
  });
  const sendBtn = el('button', 'chat-send', { type: 'submit', 'aria-label': 'Kirim pesan' });
  sendBtn.innerHTML = ICON_SEND;
  formEl.append(label, inputEl, sendBtn);

  panel.append(head, logEl, formEl);
  root.appendChild(panel);
  built = true;

  /* Scroll di dalam percakapan tidak boleh membawa halaman ikut bergulir. */
  panel.addEventListener(
    'wheel',
    (event) => {
      if (logEl && event.target instanceof Node && logEl.contains(event.target)) return;
      event.preventDefault();
    },
    { passive: false }
  );

  restartBtn.addEventListener('click', () => {
    resetChat();
    inputEl?.focus({ preventScroll: true });
  });
  closeBtn.addEventListener('click', () => closeChat());

  chipsEl.addEventListener('click', (event) => {
    const target = (event.target as Element | null)?.closest<HTMLButtonElement>('[data-chip-id]');
    if (!target || !state) return;
    const chip = state.chips.find((c) => c.id === target.dataset.chipId);
    if (chip) void onChip(chip);
  });

  formEl.addEventListener('submit', (event) => {
    event.preventDefault();
    void onSubmit();
  });

  panel.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') trapFocus(event);
  });

  /* Esc bekerja selama panel terbuka, termasuk saat fokus jatuh ke body
     setelah tombol chip yang diklik diganti oleh pilihan berikutnya. */
  document.addEventListener(
    'keydown',
    (event) => {
      if (!isOpen || event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      closeChat();
    },
    true
  );

  window.addEventListener('resize', () => {
    if (isOpen && window.innerWidth >= 768) unlockScroll();
  });

  return true;
}

function focusables(): HTMLElement[] {
  if (!panel) return [];
  return Array.from(
    panel.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
    )
  ).filter((node) => !node.hidden && node.offsetParent !== null);
}

function trapFocus(event: KeyboardEvent): void {
  const items = focusables();
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement as HTMLElement | null;
  if (event.shiftKey && (active === first || active === panel)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
  }
}

function lockScroll(): void {
  if (locked) return;
  locked = true;
  document.documentElement.style.overflow = 'hidden';
  window.__lenis?.stop();
}

function unlockScroll(): void {
  if (!locked) return;
  locked = false;
  document.documentElement.style.overflow = '';
  window.__lenis?.start();
}

function appendBubble(turn: Turn): void {
  if (!logEl) return;
  const bubble = el('div', `chat-bubble chat-bubble--${turn.role}`);
  bubble.textContent = turn.text;
  if (turn.link) {
    const anchor = el('a', undefined, {
      href: turn.link.href,
      target: '_blank',
      rel: 'noopener noreferrer'
    });
    anchor.textContent = turn.link.label;
    bubble.append(' ', anchor);
  }
  logEl.appendChild(bubble);
  if (turn.role === 'bot') {
    const last = logEl.lastElementChild as HTMLElement | null;
    if (last) last.dataset.turnIndex = String(state ? state.transcript.length - 1 : '');
  }
}

function scrollBottom(): void {
  if (logEl) logEl.scrollTop = logEl.scrollHeight;
}

function showTyping(show: boolean): void {
  if (!logEl) return;
  let typing = logEl.querySelector<HTMLElement>('.chat-typing');
  if (show) {
    if (!typing) {
      typing = el('div', 'chat-typing', { 'aria-hidden': 'true' });
      typing.append(el('span'), el('span'), el('span'));
    }
    logEl.appendChild(typing);
    scrollBottom();
  } else if (typing) {
    typing.remove();
  }
}

function updateComposer(): void {
  if (!inputEl || !state) return;
  inputEl.disabled = busy;
  const sendBtn = formEl?.querySelector<HTMLButtonElement>('.chat-send');
  if (sendBtn) sendBtn.disabled = busy;
  inputEl.removeAttribute('inputmode');

  if (state.input) {
    inputEl.placeholder = state.input.placeholder || 'Tulis jawaban…';
    inputEl.setAttribute('aria-label', state.input.ariaLabel);
    inputEl.setAttribute('inputmode', state.input.kind === 'number' ? 'decimal' : 'text');
    inputEl.maxLength = state.input.maxLength ?? 500;
  } else {
    inputEl.setAttribute('aria-label', 'Tulis pertanyaan atau jawaban');
    inputEl.maxLength = 500;
    if (state.nodeId === 'menu') inputEl.placeholder = 'Tulis pertanyaan atau pilih topik…';
    else if (state.summary) inputEl.placeholder = "Pilih tindakan di atas atau ketik 'menu'…";
    else inputEl.placeholder = "Pilih opsi di atas atau ketik 'menu'…";
  }
}

function renderSummary(summary: Summary): void {
  if (!logEl) return;
  const card = el('div', 'chat-summary');
  const title = el('div', 'chat-summary__title');
  title.textContent = summary.title;
  card.appendChild(title);
  for (const row of summary.rows) {
    const line = el('div', 'chat-summary__row');
    const label = el('span', 'chat-summary__label');
    label.textContent = row.label;
    const value = el('span', 'chat-summary__value');
    value.textContent = row.value;
    line.append(label, value);
    card.appendChild(line);
  }
  logEl.appendChild(card);
}

function renderControls(): void {
  if (!state || !chipsEl || !logEl) return;

  /* Ringkasan (hanya sekali per state.summary) */
  if (state.summary) {
    if (summaryShown !== state.summary) {
      renderSummary(state.summary);
      summaryShown = state.summary;
      scrollBottom();
    }
  } else {
    summaryShown = null;
    logEl.querySelector('.chat-summary')?.remove();
  }

  const focusWasInChips = chipsEl.contains(document.activeElement);
  chipsEl.innerHTML = '';
  for (const chip of state.chips) {
    const btn = el('button', 'chat-chip' + (chip.primary ? ' chat-chip--primary' : ''), {
      type: 'button',
      'data-chip-id': chip.id
    });
    btn.textContent = chip.label;
    chipsEl.appendChild(btn);
  }
  chipsEl.hidden = state.chips.length === 0;
  /* Rekomendasi langkah berikutnya mengikuti alur percakapan di dalam log. */
  logEl.appendChild(chipsEl);
  if (focusWasInChips && isOpen) {
    const next = chipsEl.querySelector<HTMLButtonElement>('.chat-chip');
    (next ?? panel)?.focus({ preventScroll: true });
  }
  updateComposer();
}

function renderAll(): void {
  if (!state || !logEl) return;
  logEl.innerHTML = '';
  summaryShown = null;
  state.transcript.forEach(appendBubble);
  renderControls();
  scrollBottom();
}

function resetChat(): void {
  state = createChat();
  busy = false;
  renderAll();
}

async function reveal(fromIndex: number, focusComposer = false): Promise<void> {
  if (!state || !logEl) return;
  busy = true;
  updateComposer();
  if (chipsEl) chipsEl.style.pointerEvents = 'none';

  const turns = state.transcript.slice(fromIndex);
  let i = 0;
  while (i < turns.length) {
    const turn = turns[i];
    if (turn.role === 'user') {
      appendBubble(turn);
      scrollBottom();
      i += 1;
      continue;
    }
    const bots: Turn[] = [];
    while (i < turns.length && turns[i].role === 'bot') {
      bots.push(turns[i]);
      i += 1;
    }
    const reduce = prefersReduced();
    if (!reduce) {
      showTyping(true);
      await wait(340);
      showTyping(false);
    }
    bots.forEach(appendBubble);
    scrollBottom();
  }

  renderControls();
  busy = false;
  if (chipsEl) chipsEl.style.pointerEvents = '';
  updateComposer();
  if (focusComposer && state.input) inputEl?.focus({ preventScroll: true });
}

async function onChip(chip: Chip): Promise<void> {
  if (!state || busy) return;
  if (chip.kind === 'nav' && chip.href) {
    window.location.href = chip.href;
    return;
  }
  const start = state.transcript.length;
  choose(state, chip.id);

  if (chip.kind === 'wa' && chip.href) {
    window.open(chip.href, '_blank', 'noopener,noreferrer');
  } else if (chip.kind === 'wa-survey') {
    window.open(buildSurveyWaUrl(state.data), '_blank', 'noopener,noreferrer');
  }
  await reveal(start);
}

async function onSubmit(): Promise<void> {
  if (!state || !inputEl || busy) return;
  const value = inputEl.value;
  if (!value.trim()) {
    inputEl.focus();
    return;
  }
  inputEl.value = '';
  const start = state.transcript.length;
  submitText(state, value);
  await reveal(start, true);
}

function openChat(): void {
  if (!ensureBuilt() || !panel) return;
  launchBtn = launchBtn ?? (document.getElementById('chat-launcher') as HTMLButtonElement | null);
  window.clearTimeout(closeTimer);

  if (!state) resetChat();

  if (!isOpen) {
    lastFocus = document.activeElement as HTMLElement | null;
    isOpen = true;
    panel.hidden = false;
    /* pastikan transisi berjalan */
    requestAnimationFrame(() => {
      panel?.classList.add('is-open');
      panel?.focus({ preventScroll: true });
    });
    launchBtn?.setAttribute('aria-expanded', 'true');
    launchBtn?.setAttribute('aria-hidden', 'true');
    if (window.matchMedia('(max-width: 767px)').matches) lockScroll();
  }
}

function closeChat(): void {
  if (!panel || !isOpen) return;
  isOpen = false;
  panel.classList.remove('is-open');
  launchBtn?.setAttribute('aria-expanded', 'false');
  launchBtn?.removeAttribute('aria-hidden');
  unlockScroll();
  window.clearTimeout(closeTimer);
  closeTimer = window.setTimeout(() => {
    if (panel && !isOpen) panel.hidden = true;
  }, 200);
  const target = launchBtn ?? lastFocus;
  target?.focus({ preventScroll: true });
}

export { openChat, closeChat };
