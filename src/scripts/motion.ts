/**
 * Site motion: scroll reveals, hide-on-scroll header and the mobile menu.
 * All visual behaviour lives in global.css; this file only toggles classes.
 *
 * Reveal markup:
 *   data-reveal="up | rise | rule | wipe"  — the effect
 *   data-stagger="70" on a parent           — children start 70ms apart
 *   data-delay="120"                        — fixed delay in ms
 */

const INTRO_MS = 2000;

function setupReveals(root: ParentNode = document): void {
  const els = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
  if (!els.length) return;

  root.querySelectorAll<HTMLElement>('[data-stagger]').forEach((group) => {
    const step = Number(group.dataset.stagger) || 70;
    let i = 0;
    group.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
      // Only stagger the group's own items, not reveals nested in a nested group.
      if (el.closest('[data-stagger]') !== group) return;
      el.style.setProperty('--d', `${i * step}ms`);
      i += 1;
    });
  });
  els.forEach((el) => {
    if (el.dataset.delay) el.style.setProperty('--d', `${el.dataset.delay}ms`);
  });

  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }

  const targets = new WeakMap<Element, HTMLElement>();
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        (targets.get(entry.target) ?? (entry.target as HTMLElement)).classList.add('is-in');
        io.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -60px 0px', threshold: 0.12 },
  );

  els.forEach((el) => {
    // A fully clipped element has no visible area to intersect, so wipes watch their parent.
    if (el.dataset.reveal === 'wipe' && el.parentElement) {
      targets.set(el.parentElement, el);
      io.observe(el.parentElement);
    } else {
      io.observe(el);
    }
  });
}

function setupHeader(): void {
  const header = document.querySelector<HTMLElement>('[data-site-header]');
  if (!header) return;
  let last = window.scrollY;
  let ticking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const menuOpen = document.documentElement.classList.contains('menu-open');
        header.classList.toggle('is-hidden', y > last && y > 240 && !menuOpen);
        last = y;
        ticking = false;
      });
    },
    { passive: true },
  );
  // Never keep the header hidden while something inside it has keyboard focus.
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
}

function setupMenu(): void {
  const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const menu = document.querySelector<HTMLElement>('[data-mobile-menu]');
  const label = toggle?.querySelector<HTMLElement>('[data-menu-label]');
  if (!toggle || !menu) return;

  const setOpen = (open: boolean, returnFocus = false) => {
    menu.classList.toggle('is-open', open);
    document.documentElement.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (label) label.textContent = open ? 'Close' : 'Menu';
    if (open) {
      window.setTimeout(() => menu.querySelector<HTMLElement>('a')?.focus(), 60);
    } else if (returnFocus) {
      toggle.focus();
    }
  };

  toggle.addEventListener('click', () => setOpen(!menu.classList.contains('is-open')));
  menu.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) setOpen(false, true);
  });
  window.matchMedia('(min-width: 48rem)').addEventListener('change', (e) => {
    if (e.matches) setOpen(false);
  });
}

function setupProcess(): void {
  const lists = Array.from(document.querySelectorAll<HTMLElement>('[data-process]'));
  if (!lists.length) return;
  let ticking = false;
  const update = () => {
    ticking = false;
    const line = window.innerHeight * 0.6; // the step at 60% of the viewport is "current"
    lists.forEach((list) => {
      const rect = list.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (line - rect.top) / rect.height));
      list.style.setProperty('--p', p.toFixed(4));
      list.querySelectorAll<HTMLElement>('[data-process-step]').forEach((step) => {
        step.classList.toggle('is-reached', step.getBoundingClientRect().top + 12 <= line);
      });
    });
  };
  const onScroll = () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
}

export function initMotion(): void {
  setupHeader();
  setupMenu();
  setupProcess();
  const playingIntro = document.documentElement.getAttribute('data-intro') === 'playing';
  // Hold reveals until the intro cover clears, so the hero animates on view.
  window.setTimeout(() => setupReveals(), playingIntro ? INTRO_MS : 0);
}
