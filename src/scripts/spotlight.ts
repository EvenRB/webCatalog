import { town } from '../lib/minis.ts';

const el = <T extends Element = HTMLElement>(id: string): T | null => document.getElementById(id) as T | null;

const slides = el('slides')!;
const all = [...slides.children] as HTMLElement[];
const dots = [...el('dots')!.children] as HTMLElement[];
const calm = el('calm')!;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

let current = 0;
let still = reduced;

// ── Moving between finds ─────────────────────────────────────────

function mark(): void {
  const middle = slides.scrollLeft + slides.clientWidth / 2;
  let best = Infinity;
  all.forEach((s, i) => {
    const d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - middle);
    if (d < best) {
      best = d;
      current = i;
    }
  });
  all.forEach((s, i) => {
    s.classList.toggle('on', i === current);
    s.inert = i !== current;
  });
  dots.forEach((d, i) => d.setAttribute('aria-current', String(i === current)));
}

function go(i: number): void {
  const s = all[(i + all.length) % all.length]!;
  slides.scrollTo({ left: s.offsetLeft - (slides.clientWidth - s.offsetWidth) / 2, behavior: reduced ? 'auto' : 'smooth' });
}

slides.addEventListener('scroll', mark, { passive: true });
addEventListener('resize', mark);
el('prev')!.addEventListener('click', () => go(current - 1));
el('next')!.addEventListener('click', () => go(current + 1));
dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
slides.addEventListener('keydown', (e) => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (!step) return;
  e.preventDefault();
  go(current + step);
});

// ── Dragging with a mouse. Touch uses normal scrolling. ──────────

let startX: number | null = null;
let startScroll = 0;
let moved = 0;

slides.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'mouse' || e.button !== 0) return;
  startX = e.clientX;
  startScroll = slides.scrollLeft;
  moved = 0;
});
addEventListener('pointermove', (e) => {
  const s = e.target instanceof Element ? e.target.closest<HTMLElement>('.slide') : null;
  if (s) {
    const r = s.getBoundingClientRect();
    s.style.setProperty('--x', `${e.clientX - r.left}px`);
    s.style.setProperty('--y', `${e.clientY - r.top}px`);
  }
  if (startX === null) return;
  moved = e.clientX - startX;
  if (Math.abs(moved) > 6) {
    slides.classList.add('drag');
    slides.scrollLeft = startScroll - moved;
  }
});
function drop(): void {
  if (startX === null) return;
  startX = null;
  if (Math.abs(moved) <= 6) return;
  const short = Math.abs(moved) > 60 && Math.abs(slides.scrollLeft - startScroll) < all[0]!.offsetWidth / 2;
  go(Math.max(0, Math.min(all.length - 1, current + (short ? (moved < 0 ? 1 : -1) : 0))));
  setTimeout(() => slides.classList.remove('drag'), 450);
}
addEventListener('pointerup', drop);
addEventListener('pointercancel', drop);
slides.addEventListener('click', (e) => {
  if (Math.abs(moved) > 6) {
    e.preventDefault();
    e.stopPropagation();
  }
  moved = 0;
}, true);
slides.addEventListener('dragstart', (e) => e.preventDefault());

// ── Things to play with ──────────────────────────────────────────

function press(node: SVGElement | null, action: () => void): void {
  node?.addEventListener('click', action);
  node?.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    action();
  });
}

const pc = el<SVGElement>('pc');
press(pc, () => pc!.classList.toggle('packed'));
const map = el<SVGElement>('town');
press(map, () => {
  map!.innerHTML = town();
});

const pads = el<SVGElement>('pads');
let audio: AudioContext | undefined;

function note(pad: SVGElement): void {
  pad.setAttribute('aria-pressed', String(pad.getAttribute('aria-pressed') !== 'true'));
  try {
    audio ??= new AudioContext();
    void audio.resume();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const t = audio.currentTime;
    osc.type = 'triangle';
    osc.frequency.value = Number(pad.dataset['f']);
    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
    osc.connect(gain).connect(audio.destination);
    osc.start();
    osc.stop(t + 0.6);
  } catch {
    // No sound on this device. The square still changes colour.
  }
}

pads?.addEventListener('click', (e) => {
  if (e.target instanceof SVGElement && e.target.dataset['f']) note(e.target);
});
pads?.addEventListener('keydown', (e) => {
  const pad = e.target as SVGElement;
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    note(pad);
    return;
  }
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 }[e.key];
  if (!step) return;
  e.preventDefault();
  e.stopPropagation();
  const list = [...pads.children] as SVGElement[];
  const next = list[list.indexOf(pad) + step];
  if (!next) return;
  pad.setAttribute('tabindex', '-1');
  next.setAttribute('tabindex', '0');
  next.focus();
});

// ── Labels and motion ────────────────────────────────────────────

function label(): void {
  const en = document.documentElement.dataset['lang'] === 'en';
  slides.classList.toggle('still', still);
  const text = still ? (en ? 'Start motion' : 'Start bevegelse') : en ? 'Stop motion' : 'Stopp bevegelse';
  calm.querySelector('b')!.textContent = text;
  calm.setAttribute('aria-label', text);
  calm.classList.toggle('stopped', still);
  el('spotlight')!.setAttribute('aria-label', en ? 'New finds' : 'Nye funn');
  el('prev')!.setAttribute('aria-label', en ? 'Previous find' : 'Forrige funn');
  el('next')!.setAttribute('aria-label', en ? 'Next find' : 'Neste funn');
  map?.setAttribute('aria-label', en ? 'New town' : 'Ny by');
  pc?.setAttribute('aria-label', en ? 'Assemble or take apart' : 'Sett sammen eller ta fra hverandre');
}
if (reduced) calm.hidden = true;
calm.addEventListener('click', () => {
  still = !still;
  label();
});
document.addEventListener('langchange', label);
label();
mark();
