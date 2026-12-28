import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

let started = false;

/**
 * Inisialisasi motion sesuai design_system.md:
 * GSAP + ScrollTrigger (masked heading reveal, clip image reveal, fade-stagger, KPI counter,
 * parallax halus) dan Lenis (hanya pointer halus & non-touch).
 * Semua efek dimatikan di bawah prefers-reduced-motion.
 */
export function initMotion(): void {
  if (started) return;
  started = true;
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduce) {
    root.classList.remove('js');
    return;
  }

  try {
    setup(root);
  } catch (error) {
    console.warn('[motion] inisialisasi gagal, konten ditampilkan tanpa animasi.', error);
    root.classList.remove('js');
  }
}

function setup(root: HTMLElement): void {
  gsap.registerPlugin(ScrollTrigger);
  root.classList.add('motion-ready');

  /* ---------- Lenis: hanya pointer halus, non-touch ---------- */
  const finePointer =
    window.matchMedia('(hover: hover) and (pointer: fine)').matches && navigator.maxTouchPoints === 0;
  if (finePointer) {
    const lenis = new Lenis({ lerp: 0.08, smoothWheel: true, wheelMultiplier: 1 });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    document.addEventListener('click', (event) => {
      const target = event.target as Element | null;
      const link = target?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      if (!link) return;
      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;
      const el = document.querySelector(hash);
      if (!el) return;
      event.preventDefault();
      /* Lenis sudah menambahkan scroll-margin + scroll-padding; pakai target numerik
         agar offset header konsisten dengan navigasi non-Lenis. */
      const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
      const top = el.getBoundingClientRect().top + window.scrollY - (margin || 92);
      lenis.scrollTo(top, { duration: 1.2 });
      /* URL tetap bersih tanpa fragmen # untuk navigasi dalam halaman. */
      history.replaceState(null, '', window.location.pathname + window.location.search);
    });
  }

  /* ---------- Masked line reveals ---------- */
  gsap.utils.toArray<HTMLElement>('.reveal-lines').forEach((el) => {
    const inner = el.querySelectorAll<HTMLElement>('.line-inner');
    if (!inner.length) return;
    if (el.dataset.revealDone === 'true') return;
    /* Reset dulu: CSS gating memakai translateY(112%) yang dibaca GSAP sebagai `y` px,
       sehingga `y` harus dinolkan agar tween `yPercent → 0` benar-benar menampilkan baris. */
    gsap.set(inner, { y: 0, yPercent: 112 });
    gsap.to(inner, {
      yPercent: 0,
      duration: 1,
      ease: 'expo.out',
      stagger: 0.08,
      scrollTrigger: { trigger: el, start: 'top 92%', once: true }
    });
  });

  /* ---------- Fade + stagger reveals ---------- */
  const fadeEls = gsap.utils.toArray<HTMLElement>('[data-reveal="fade"]');
  if (fadeEls.length) {
    gsap.set(fadeEls, { opacity: 0, y: 24 });
    ScrollTrigger.batch(fadeEls, {
      start: 'top 90%',
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          duration: 0.85,
          ease: 'power3.out',
          stagger: 0.07,
          overwrite: true
        })
    });
  }

  /* ---------- Clip-path image reveals ---------- */
  gsap.utils.toArray<HTMLElement>('[data-reveal="clip"]').forEach((el) => {
    const img = el.querySelector<HTMLElement>('img');
    gsap.set(el, { clipPath: 'inset(100% 0% 0% 0%)' });
    if (img) gsap.set(img, { scale: 1.08 });
    const tl = gsap.timeline({
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
    tl.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'power3.out' }, 0);
    if (img) tl.to(img, { scale: 1, duration: 1.4, ease: 'power3.out' }, 0);
  });

  /* ---------- Subtle parallax ---------- */
  gsap.utils.toArray<HTMLElement>('.parallax-media').forEach((img) => {
    const wrap = img.parentElement;
    if (!wrap) return;
    gsap.fromTo(
      img,
      { yPercent: -6, scale: 1.1 },
      {
        yPercent: 6,
        scale: 1.1,
        ease: 'none',
        scrollTrigger: { trigger: wrap, start: 'top bottom', end: 'bottom top', scrub: true }
      }
    );
  });

  /* ---------- Animated line-art drawings ---------- */
  gsap.utils.toArray<HTMLElement>('[data-line-draw]').forEach((svg) => {
    const shapes = Array.from(
      svg.querySelectorAll<SVGGeometryElement>('path, line, polyline, polygon, rect, circle, ellipse')
    ).filter((shape) => !shape.closest('[data-static]'));
    if (!shapes.length) return;
    const trigger = svg.closest<HTMLElement>('[data-line-group]') ?? (svg as unknown as HTMLElement);
    const tl = gsap.timeline({
      scrollTrigger: { trigger, start: 'top 82%', once: true }
    });
    shapes.forEach((shape, i) => {
      if (typeof shape.getTotalLength !== 'function') return;
      let length = 0;
      try {
        length = shape.getTotalLength();
      } catch {
        return;
      }
      if (!length || !Number.isFinite(length)) return;
      gsap.set(shape, { strokeDasharray: length, strokeDashoffset: length });
      tl.to(shape, { strokeDashoffset: 0, duration: 1.35, ease: 'power2.inOut' }, i * 0.05);
    });
  });

  /* ---------- Scroll timeline: progress line + active step ---------- */
  gsap.utils.toArray<HTMLElement>('[data-timeline]').forEach((timeline) => {
    const fill = timeline.querySelector<HTMLElement>('[data-timeline-fill]');
    if (fill) {
      gsap.fromTo(
        fill,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: timeline,
            start: 'top 68%',
            end: 'bottom 72%',
            scrub: 0.4
          }
        }
      );
    }
    timeline.querySelectorAll<HTMLElement>('[data-timeline-step]').forEach((step) => {
      ScrollTrigger.create({
        trigger: step,
        start: 'top 72%',
        onEnter: () => step.classList.add('is-active'),
        onLeaveBack: () => step.classList.remove('is-active')
      });
    });
  });

  /* ---------- Scroll-scrub word highlight (PRISMA statement) ---------- */
  gsap.utils.toArray<HTMLElement>('[data-scrub-text]').forEach((el) => {
    const words = el.querySelectorAll<HTMLElement>('.scrub-word');
    if (!words.length) return;
    gsap.set(words, { opacity: 0.22 });
    gsap.to(words, {
      opacity: 1,
      duration: 0.45,
      ease: 'none',
      stagger: 0.08,
      scrollTrigger: {
        trigger: el,
        start: 'top 82%',
        end: 'bottom 52%',
        scrub: 0.5
      }
    });
  });

  /* ---------- Footer wordmark: scroll-linked grayscale tone shift ---------- */
  const footerWord = document.querySelector<SVGTextElement>('[data-footer-word]');
  if (footerWord) {
    const footer = footerWord.closest<HTMLElement>('.site-footer') ?? footerWord;
    gsap.fromTo(
      footerWord,
      { fill: 'rgba(255, 255, 255, 0)', stroke: 'rgba(255, 255, 255, 0.055)' },
      {
        fill: 'rgba(255, 255, 255, 0.028)',
        stroke: 'rgba(255, 255, 255, 0.19)',
        ease: 'none',
        scrollTrigger: {
          trigger: footer,
          start: 'top 94%',
          end: 'bottom bottom',
          scrub: 0.7
        }
      }
    );
  }

  /* ---------- KPI counters (1.8s, power3.out, once) ---------- */
  gsap.utils.toArray<HTMLElement>('[data-counter]').forEach((el) => {
    const target = Number(el.dataset.counter || '0');
    if (!Number.isFinite(target) || target <= 0) return;
    const state = { v: 0 };
    el.textContent = '0';
    gsap.to(state, {
      v: target,
      duration: 1.8,
      ease: 'power3.out',
      snap: { v: 1 },
      onUpdate: () => {
        el.textContent = String(Math.round(state.v));
      },
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
  });

  /* ---------- Hemat daya saat tab tidak terlihat ---------- */
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) gsap.globalTimeline.pause();
    else gsap.globalTimeline.resume();
  });

  /* ---------- Refresh setelah font & gambar siap ---------- */
  const refresh = () => ScrollTrigger.refresh();
  if (document.fonts?.ready) document.fonts.ready.then(refresh).catch(() => {});
  window.addEventListener('load', refresh, { once: true });
}
