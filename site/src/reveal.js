// Quiet scroll reveal: pieces that start below the first screen rise 16px and fade in once as they scroll into view.
// A piece is one item of a section: its title, a paragraph, a list item, a figure, a row, a table. Pieces that come
// into view together follow each other 70 ms apart, so a section builds up piece by piece.
// Progressive enhancement: the prerendered HTML is fully visible. Only after hydration does this mark blocks that
// are not yet in view with data-rv="hide", then "in" once shown (site.css styles that, only for screen + motion allowed). Without
// IntersectionObserver, or with reduced motion, nothing is ever hidden. Browser-only: call from an effect.
// Kept whole: figures (with their own controls), rows with hover styles, tables, disclosure blocks, definition pairs.
const ATOMIC = 'figure, .figure, .work-row, .exp-row, table, details, pre, dl > div, .featured';
const CONTAINERS = new Set(['DIV', 'SECTION', 'ARTICLE', 'UL', 'OL', 'DL', 'HEADER', 'FOOTER', 'NAV']);
const STEP = 70; // ms between pieces that enter together
const MAX_STEPS = 8;
const isBlock = (el) => !getComputedStyle(el).display.startsWith('inline');
// Walks down from a section to its pieces: a container with block children is opened, anything else is a piece.
function collect(el, out) {
  if (el.matches(ATOMIC) || !CONTAINERS.has(el.tagName)) { out.push(el); return; }
  const kids = Array.from(el.children).filter((k) => getComputedStyle(k).display !== 'none');
  if (!kids.some(isBlock)) { if (kids.length || el.textContent.trim()) out.push(el); return; }
  kids.forEach((k) => collect(k, out));
}
// Once shown, the marker is dropped so the 600 ms transition does not linger on elements with their own hover styles.
const done = (el) => el.removeAttribute('data-rv');
const show = (el, instant) => {
  if (!el.hasAttribute('data-rv')) return;
  if (instant) {
    el.style.transition = 'none';
    el.style.transitionDelay = '';
    done(el);
    void el.offsetHeight;
    el.style.transition = '';
  } else {
    el.setAttribute('data-rv', 'in'); // the CSS transition on [data-rv] animates hide -> in
    const end = (ev) => {
      if (ev.target !== el) return;
      el.removeEventListener('transitionend', end);
      el.style.transitionDelay = '';
      done(el);
    };
    el.addEventListener('transitionend', end);
  }
};

export function setupReveal() {
  const main = document.getElementById('main');
  if (!main) return () => {};
  main.querySelectorAll('[data-rv]').forEach((el) => el.removeAttribute('data-rv'));
  if (typeof IntersectionObserver === 'undefined' || !window.matchMedia) return () => {};
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};

  const vh = window.innerHeight || document.documentElement.clientHeight;
  // Outermost sections only; their pieces never nest. Never a piece already in view or above it.
  const sections = Array.from(main.querySelectorAll('.section')).filter((s) => !s.parentElement.closest('.section'));
  const pieces = [];
  sections.forEach((s) => collect(s, pieces));
  const targets = pieces.filter((el) => {
    const r = el.getBoundingClientRect();
    return (r.width || r.height) && r.top >= vh;
  });
  if (!targets.length) return () => {};

  const io = new IntersectionObserver((entries) => {
    let turn = 0;
    // Reading order: top to bottom, then left to right.
    const ordered = entries.slice().sort((x, y) => (x.boundingClientRect.top - y.boundingClientRect.top) || (x.boundingClientRect.left - y.boundingClientRect.left));
    ordered.forEach((e) => {
      const el = e.target;
      const r = e.boundingClientRect;
      let go = false;
      if (e.isIntersecting) {
        const seen = r.height * e.intersectionRatio;
        go = e.intersectionRatio >= 0.1 || seen >= vh * 0.06; // tall blocks need not be 10% visible
      } else go = r.bottom <= 0; // scrolled or jumped past
      if (go) {
        if (e.isIntersecting) { el.style.transitionDelay = `${Math.min(turn, MAX_STEPS) * STEP}ms`; turn += 1; }
        show(el, !e.isIntersecting);
        io.unobserve(el);
      }
    });
  }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20), rootMargin: '0px' });

  targets.forEach((el) => { el.setAttribute('data-rv', 'hide'); io.observe(el); });

  // In-page links and hash changes: the target and everything around it must be visible at once.
  const land = () => {
    let id = location.hash.slice(1);
    try { id = decodeURIComponent(id); } catch (e) {}
    const t = id && document.getElementById(id);
    if (!t) return;
    targets.forEach((el) => { if (el.contains(t) || t.contains(el)) { show(el, true); io.unobserve(el); } });
  };
  land();
  window.addEventListener('hashchange', land);
  const onClick = (ev) => {
    const a = ev.target.closest && ev.target.closest('a[href*="#"]');
    if (a) setTimeout(land, 0);
  };
  document.addEventListener('click', onClick);
  const onFocus = (ev) => {
    targets.forEach((el) => { if (el.contains(ev.target)) { show(el, true); io.unobserve(el); } });
  };
  main.addEventListener('focusin', onFocus);
  return () => {
    io.disconnect();
    window.removeEventListener('hashchange', land);
    document.removeEventListener('click', onClick);
    main.removeEventListener('focusin', onFocus);
    main.querySelectorAll('[data-rv]').forEach((el) => { el.removeAttribute('data-rv'); el.style.transitionDelay = ''; });
  };
}
