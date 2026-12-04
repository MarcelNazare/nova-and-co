// All page movement lives here. Content is fully visible without it, and it
// stands down for visitors who ask their device to reduce motion.
const still = matchMedia('(prefers-reduced-motion: reduce)');
const fine = matchMedia('(hover: hover) and (pointer: fine)');
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

let cleanups: (() => void)[] = [];
let onFrame: (() => void)[] = [];
let queued = false;
function schedule() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; onFrame.forEach((f) => f()); });
}
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', schedule);

function listen(target: EventTarget, type: string, fn: (e: any) => void) {
  target.addEventListener(type, fn);
  cleanups.push(() => target.removeEventListener(type, fn));
}

function header() {
  const head = document.querySelector<HTMLElement>('.header')!;
  const bar = document.querySelector<HTMLElement>('.progress')!;
  onFrame.push(() => {
    head.classList.toggle('solid', scrollY > 30);
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  });
}

// Champagne dust that drifts outward from a single bright point, like a nova.
function dust(canvas: HTMLCanvasElement, hero: HTMLElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let w = 0, h = 0, raf = 0, visible = true;
  const make = () => ({ a: Math.random() * Math.PI * 2, d: Math.random(), s: 0.0004 + Math.random() * 0.0012, r: 0.4 + Math.random() * 1.5 });
  const dots = Array.from({ length: innerWidth < 700 ? 70 : 170 }, make);
  const size = () => {
    const ratio = Math.min(devicePixelRatio, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * ratio; canvas.height = h * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  };
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    const cx = w * 0.7, cy = h * 0.44, reach = Math.hypot(w, h) * 0.75;
    ctx.fillStyle = '#d6b77d';
    for (const p of dots) {
      p.d += p.s * (0.35 + p.d);
      if (p.d > 1) p.d = 0.02;
      ctx.globalAlpha = Math.sin(p.d * Math.PI) * 0.8;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(p.a) * p.d * reach, cy + Math.sin(p.a) * p.d * reach, p.r, 0, 7);
      ctx.fill();
    }
    if (visible && !still.matches) raf = requestAnimationFrame(draw);
  };
  size();
  draw();
  listen(window, 'resize', () => { size(); if (still.matches) draw(); });
  const io = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(raf);
    visible = e.isIntersecting;
    if (visible) draw();
  });
  io.observe(hero);
  cleanups.push(() => { visible = false; cancelAnimationFrame(raf); io.disconnect(); });
}

function hero() {
  const el = document.querySelector<HTMLElement>('[data-hero]');
  if (!el) return;
  dust(el.querySelector('canvas')!, el);
  if (still.matches) return;
  const items = [...el.querySelectorAll<HTMLElement>('[data-depth]')];
  let x = 0, y = 0;
  const place = () => {
    const sc = Math.min(scrollY, el.offsetHeight);
    for (const item of items) {
      const d = Number(item.dataset.depth);
      item.style.transform = `translate3d(${x * d * 46}px, ${y * d * 34 - sc * d * 0.45}px, 0) rotate(${x * d * 7 + sc * d * 0.025}deg)`;
    }
  };
  onFrame.push(place);
  if (fine.matches) listen(el, 'pointermove', (e: PointerEvent) => {
    x = e.clientX / innerWidth - 0.5;
    y = e.clientY / innerHeight - 0.5;
    el.style.setProperty('--mx', `${e.clientX}px`);
    el.style.setProperty('--my', `${e.clientY + scrollY - el.offsetTop}px`);
    schedule();
  });
}

function statement() {
  const p = document.querySelector<HTMLElement>('[data-light]');
  if (!p || still.matches) return;
  const words = p.textContent!.trim().split(/\s+/).map((word) => Object.assign(document.createElement('span'), { textContent: word }));
  p.replaceChildren(...words.flatMap((s) => [s, document.createTextNode(' ')]));
  onFrame.push(() => {
    const r = p.getBoundingClientRect();
    const t = clamp((innerHeight * 0.88 - r.top) / (r.height + innerHeight * 0.38));
    words.forEach((w, i) => (w.style.opacity = String(0.16 + 0.84 * clamp(t * words.length - i))));
  });
}

// Vertical scrolling moves the categories sideways on wide screens.
function reel() {
  const el = document.querySelector<HTMLElement>('[data-reel]');
  if (!el) return;
  const track = el.querySelector<HTMLElement>('.reel-track')!;
  const bar = el.querySelector<HTMLElement>('.reel-bar i')!;
  const wide = matchMedia('(min-width: 861px) and (min-height: 600px)');
  let travel = 0;
  const measure = () => {
    const on = wide.matches && !still.matches;
    el.classList.toggle('pinned', on);
    travel = on ? Math.max(0, track.scrollWidth - document.documentElement.clientWidth) : 0;
    el.style.height = on ? `${travel + innerHeight}px` : '';
    if (!on) track.style.transform = '';
    schedule();
  };
  onFrame.push(() => {
    if (!el.classList.contains('pinned')) return;
    const t = clamp(-el.getBoundingClientRect().top / (travel || 1));
    track.style.transform = `translate3d(${-t * travel}px,0,0)`;
    bar.style.transform = `scaleX(${t})`;
  });
  // Keyboard users: bring the focused category into view.
  listen(track, 'focusin', (e: FocusEvent) => {
    const card = (e.target as HTMLElement).closest<HTMLElement>('.scene');
    if (!card || !travel || !(e.target as HTMLElement).matches(':focus-visible')) return;
    const t = clamp((card.offsetLeft - 40) / travel);
    scrollTo({ top: el.offsetTop + t * travel, behavior: 'instant' });
  });
  listen(window, 'resize', measure);
  measure();
}

function opening() {
  const el = document.querySelector<HTMLElement>('[data-open]');
  if (!el || still.matches) return;
  onFrame.push(() => {
    const t = clamp((innerHeight - el.getBoundingClientRect().top) / (innerHeight * 0.75));
    el.style.setProperty('--open', String(t));
  });
}

function steps() {
  const el = document.querySelector<HTMLElement>('[data-line]');
  if (!el || still.matches) return;
  onFrame.push(() => {
    const t = clamp((innerHeight * 0.95 - el.getBoundingClientRect().top) / (innerHeight * 0.55));
    [...el.children].forEach((li, i) => (li as HTMLElement).style.setProperty('--draw', String(clamp(t * el.children.length - i))));
  });
}

function rise() {
  if (still.matches) return;
  const io = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e, i) => {
      io.unobserve(e.target);
      const el = e.target as HTMLElement;
      el.classList.remove('waiting');
      el.animate([{ opacity: 0, translate: '0 60px' }, { opacity: 1, translate: '0 0' }], { duration: 800, delay: i * 90, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    });
  }, { threshold: 0.08 });
  document.querySelectorAll<HTMLElement>('[data-rise]').forEach((el) => {
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add('waiting');
    io.observe(el);
  });
  cleanups.push(() => io.disconnect());
}

function pointerEffects() {
  if (still.matches || !fine.matches) return;
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((card) => {
    listen(card, 'pointermove', (e: PointerEvent) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -9}deg`);
      card.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 11}deg`);
    });
    listen(card, 'pointerleave', () => { card.style.removeProperty('--rx'); card.style.removeProperty('--ry'); });
  });
  document.querySelectorAll<HTMLElement>('[data-magnet]').forEach((b) => {
    listen(b, 'pointermove', (e: PointerEvent) => {
      const r = b.getBoundingClientRect();
      b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.18}px ${(e.clientY - r.top - r.height / 2) * 0.3}px`;
    });
    listen(b, 'pointerleave', () => (b.style.translate = ''));
  });
}

function marquee() {
  const button = document.querySelector<HTMLButtonElement>('.marquee .pause');
  if (!button) return;
  listen(button, 'click', () => {
    const paused = button.parentElement!.classList.toggle('paused');
    button.setAttribute('aria-pressed', String(paused));
    button.textContent = paused ? 'Play' : 'Pause';
  });
}

// Full-screen menu on small screens.
function menu() {
  const head = document.querySelector<HTMLElement>('.header')!;
  const button = head.querySelector<HTMLButtonElement>('.burger')!;
  const small = matchMedia('(max-width: 760px)');
  const behind = () => document.querySelectorAll<HTMLElement>('main, footer, .announce, .skip');
  const set = (open: boolean) => {
    if (open) head.style.setProperty('--menu-top', `${head.getBoundingClientRect().bottom}px`);
    head.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
    document.documentElement.style.overflow = open ? 'hidden' : '';
    behind().forEach((el) => (el.inert = open));
  };
  const isOpen = () => head.classList.contains('open');
  listen(button, 'click', () => set(!isOpen()));
  listen(head, 'click', (e: Event) => { if (isOpen() && (e.target as Element).closest('a')) set(false); });
  listen(document, 'keydown', (e: KeyboardEvent) => {
    if (e.key === 'Escape' && isOpen()) { set(false); button.focus(); }
  });
  listen(small, 'change', () => set(false));
  cleanups.push(() => set(false));
}

export function flyToBag(img: HTMLImageElement | null) {
  const target = document.querySelector('[data-bag-count]');
  if (!img || !target || still.matches) return;
  const a = img.getBoundingClientRect(), b = target.getBoundingClientRect();
  const ghost = img.cloneNode() as HTMLImageElement;
  ghost.alt = '';
  Object.assign(ghost.style, { position: 'fixed', left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`, zIndex: '60', pointerEvents: 'none' });
  document.body.append(ghost);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  ghost.animate(
    [{ transform: 'none' }, { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 110}px) scale(.45) rotate(-12deg)`, offset: 0.55 }, { transform: `translate(${dx}px, ${dy}px) scale(.04)`, opacity: 0.4 }],
    { duration: 850, easing: 'cubic-bezier(.45,0,.3,1)' },
  ).onfinish = () => {
    ghost.remove();
    target.animate([{ scale: 1 }, { scale: 1.7 }, { scale: 1 }], { duration: 400 });
  };
}

document.addEventListener('astro:page-load', () => {
  [header, menu, hero, statement, reel, opening, steps, rise, pointerEffects, marquee].forEach((f) => f());
  schedule();
});
document.addEventListener('astro:before-swap', () => {
  cleanups.forEach((f) => f());
  cleanups = [];
  onFrame = [];
});
