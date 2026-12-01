import { useEffect, useRef } from 'react';
import { Hero } from '../../design-system/components/Hero';
import type { HeroProps } from '../../design-system/components/Hero';

/*
 * Seasonal hero: the usual gradient and signature build, and the festive background (public/festas/festas.js)
 * is cut in by one continuous 45° wipe, in the same direction as the signature's colour sweep but not locked to it.
 * It only runs from Dec 1 to Jan 6 (visitor's date); outside the season nothing is added and festas.js is never downloaded.
 * Test outside the season with ?festas=1 (force on) or ?festas=0 (force off).
 * The design system is a read-only copy, so the layer is injected into its .ds-hero from here.
 */

interface Festas { destroy(): void }
interface FestasOptions { logo: boolean; respiro: { x: number; y: number; rx: number; ry: number } }
type MontarFestas = (container: HTMLElement, options: FestasOptions) => Festas;

const SCRIPT_SRC = `${import.meta.env.BASE_URL}festas/festas.js`;
const WIPE_AT = 1750;       // ms from mount: about when the signature's colour starts (250 delay + 1500)
const WIPE_DURATION = 1300; // ms

function inSeason(now: Date) {
  const flag = new URLSearchParams(window.location.search).get('festas');
  if (flag === '1') return true;
  if (flag === '0') return false;
  return now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() <= 6);
}

let scriptPromise: Promise<MontarFestas> | null = null;
function loadFestas(): Promise<MontarFestas> {
  const existing = (window as unknown as { montarFestas?: MontarFestas }).montarFestas;
  if (existing) return Promise.resolve(existing);
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const tag = document.createElement('script');
      tag.src = SCRIPT_SRC;
      tag.async = true;
      tag.onload = () => resolve((window as unknown as { montarFestas: MontarFestas }).montarFestas);
      tag.onerror = () => { scriptPromise = null; reject(new Error('festas.js did not load')); };
      document.head.appendChild(tag);
    });
  }
  return scriptPromise;
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
// Gentle in-out: the front is already off-screen at both ends (it travels corner to corner), so it never looks stalled.
const ease = (q: number) => q * q * (3 - 2 * q);

export function FestiveHero(props: HeroProps) {
  const wrapper = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hero = wrapper.current?.querySelector<HTMLElement>('.ds-hero');
    if (!hero || !inSeason(new Date())) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    let cancelled = false, raf = 0, festas: Festas | null = null, wipeStart = 0;

    const layer = document.createElement('div');
    layer.setAttribute('aria-hidden', 'true');
    layer.style.cssText = 'position:absolute;inset:0;z-index:-1;pointer-events:none';
    layer.style.clipPath = 'polygon(0 0, 0 0, 0 0)'; // closed until the wipe
    hero.classList.add('ds-hero-festivo');
    hero.insertBefore(layer, hero.firstChild);

    // Where the signature sits, as fractions of the hero: festas thins the lights behind it (same formula as its own logo).
    const respiro = {
      get x() { return this.box().x; },
      get y() { return this.box().y; },
      get rx() { return this.box().rx; },
      get ry() { return this.box().ry; },
      box() {
        const h = hero.getBoundingClientRect();
        const l = hero.querySelector('.ds-hero-logo')?.getBoundingClientRect();
        if (!l || !h.width || !h.height) return { x: 0.5, y: 0.46, rx: 0.22, ry: 0.2 };
        return {
          x: (l.left + l.width / 2 - h.left) / h.width,
          y: (l.top + l.height / 2 - h.top) / h.height,
          rx: (l.width * 0.58) / h.width,
          ry: (l.height * 0.85) / h.height
        };
      }
    };

    // The front is the line x - y + H = s (hero coordinates), moving to the top-right, like the signature's sweep.
    const cut = (s: number) => {
      const H = layer.clientHeight;
      layer.style.clipPath = `polygon(-10000px -${H}px, ${s - 2 * H}px -${H}px, ${s + H}px ${2 * H}px, -10000px ${2 * H}px)`;
    };

    const step = (now: number) => {
      if (cancelled) return;
      if (!festas || now - start < WIPE_AT) { raf = requestAnimationFrame(step); return; } // waiting for the script or the moment
      if (!wipeStart) wipeStart = now;
      const q = clamp01((now - wipeStart) / WIPE_DURATION);
      if (q >= 1) { layer.style.clipPath = ''; return; }
      cut(ease(q) * (layer.clientWidth + layer.clientHeight));
      raf = requestAnimationFrame(step);
    };

    loadFestas().then((montar) => {
      if (cancelled) return;
      festas = montar(layer, { logo: false, respiro });
      if (reduced) layer.style.clipPath = '';
    }).catch(() => { /* no script: the hero stays as it is */ });

    if (!reduced) raf = requestAnimationFrame(step);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      if (festas) festas.destroy();
      layer.remove();
      hero.classList.remove('ds-hero-festivo');
    };
  }, []);

  return (
    <div ref={wrapper} style={{ display: 'contents' }}>
      <Hero {...props} />
    </div>
  );
}
