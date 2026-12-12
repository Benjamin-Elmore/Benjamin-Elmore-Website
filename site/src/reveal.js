// Quiet scroll reveal: blocks that start below the first screen rise 16px and fade in once as they scroll into view.
// Progressive enhancement: the prerendered HTML is fully visible. Only after hydration does this mark blocks that
// are not yet in view with data-rv="hide", then "in" once shown (site.css styles that, only for screen + motion allowed). Without
// IntersectionObserver, or with reduced motion, nothing is ever hidden. Browser-only: call from an effect.
const UNITS = '.figure, .work-row, .exp-row, .case-study__block, .role-section';
// Once shown, the marker is dropped so the 600 ms transition does not linger on elements with their own hover styles.
const done = (el) => el.removeAttribute('data-rv');
const show = (el, instant) => {
  if (el.getAttribute('data-rv') !== 'hide') return;
  if (instant) {
    el.style.transition = 'none';
    done(el);
    void el.offsetHeight;
    el.style.transition = '';
  } else {
    el.setAttribute('data-rv', 'in'); // the CSS transition on [data-rv] animates hide -> in
    el.addEventListener('transitionend', () => done(el), { once: true });
  }
};

export function setupReveal() {
  const main = document.getElementById('main');
  if (!main) return () => {};
  main.querySelectorAll('[data-rv]').forEach((el) => el.removeAttribute('data-rv'));
  if (typeof IntersectionObserver === 'undefined' || !window.matchMedia) return () => {};
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};

  const vh = window.innerHeight || document.documentElement.clientHeight;
  const sections = Array.from(main.querySelectorAll('.section'));
  const all = new Set([...main.querySelectorAll(UNITS), ...sections.filter((s) => !s.querySelector(UNITS))]);
  // Outermost units only (no nested fades), never already in view or above it.
  const targets = Array.from(all).filter((el) => {
    for (let p = el.parentElement; p && p !== main; p = p.parentElement) if (all.has(p)) return false;
    return el.getBoundingClientRect().top >= vh;
  });
  if (!targets.length) return () => {};

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const el = e.target;
      const r = e.boundingClientRect;
      let go = false;
      if (e.isIntersecting) {
        const seen = r.height * e.intersectionRatio;
        go = e.intersectionRatio >= 0.1 || seen >= vh * 0.12; // tall blocks need not be 10% visible
      } else go = r.bottom <= 0; // scrolled or jumped past
      if (go) { show(el, !e.isIntersecting); io.unobserve(el); }
    });
  }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20), rootMargin: '0px 0px -8% 0px' });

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
    main.querySelectorAll('[data-rv]').forEach((el) => el.removeAttribute('data-rv'));
  };
}
