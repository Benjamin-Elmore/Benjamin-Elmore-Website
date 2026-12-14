import { useEffect, useRef, useState } from 'react';

// Reading aids for the subpages: a thin scroll-progress bar on the sticky header bottom rule and, on wide screens,
// a section index in the left margin. Both are enhancements: the prerendered page renders them inert
// (empty bar, hidden index, no current section), and nothing here touches window during render.
// sections: [{ id, num, label }] for the index, by section-title id; with fewer than three, only the bar shows.
function Progress() {
  const bar = useRef(null);
  useEffect(() => {
    const el = bar.current;
    const header = document.querySelector('.site-header');
    // The 2px bar covers the 1px header rule: its bottom edge sits on the bottom edge of the header.
    // Set as a variable, so site.css can move the bar to the top edge while the header is hidden.
    const place = () => { if (header) el.style.setProperty('--bar-top', (header.offsetHeight - 2) + 'px'); };
    place();
    let ro;
    if (header && typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(place); ro.observe(header); }
    window.addEventListener('resize', place);
    // Browsers without scroll-driven animations get a plain scroll listener; reduced motion hides the bar in CSS.
    const native = window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()');
    let onScroll;
    if (!native) {
      onScroll = () => {
        const d = document.documentElement;
        const max = d.scrollHeight - d.clientHeight;
        el.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0) + ')';
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', place);
      if (onScroll) window.removeEventListener('scroll', onScroll);
    };
  }, []);
  return <div className="page-progress" ref={bar} aria-hidden="true" />;
}

// Content that can sit under the index: elements with their own text, media and framed blocks.
const SOLID = 'img, svg, video, pre, hr, button, figure, .diagram-frame, .stat-strip';
const hasText = (el) => {
  for (let n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.nodeValue.trim()) return true;
  return false;
};

function SectionIndex({ sections }) {
  const nav = useRef(null);
  const [current, setCurrent] = useState(null);

  useEffect(() => {
    const els = sections.map((s) => ({ id: s.id, el: document.getElementById(s.id) })).filter((s) => s.el)
      .map((s) => ({ id: s.id, el: s.el.closest('section') || s.el }));
    // The current section is the last one whose top has passed a line a third of the way down the viewport. The last
    // section is too short to reach that line, so at the bottom of the page it is current.
    let frame = 0;
    const check = () => {
      frame = 0;
      const d = document.documentElement;
      const line = window.innerHeight / 3;
      let hit = null;
      els.forEach((s) => { if (s.el.getBoundingClientRect().top <= line) hit = s.id; });
      if (els.length && Math.ceil(window.scrollY + window.innerHeight) >= d.scrollHeight - 2) hit = els[els.length - 1].id;
      setCurrent(hit);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(check); };
    check();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [sections]);

  // The index shows only while nothing on the page sits under it: hidden over the full-bleed hero, and hidden
  // whenever a wide block (or any text) scrolls through its box at the current window width.
  useEffect(() => {
    const el = nav.current;
    const pad = 16;
    let column = [];
    let frame = 0;
    // Width pass (on resize and layout changes): keep the elements whose horizontal span meets the index.
    const collect = () => {
      const r = el.getBoundingClientRect();
      column = [];
      if (!r.width) return;
      document.querySelectorAll('main *, .site-footer *').forEach((n) => {
        if (el.contains(n) || !(n.matches(SOLID) || hasText(n))) return;
        const b = n.getBoundingClientRect();
        if (b.width && b.left < r.right + pad && b.right > r.left - pad) column.push(n);
      });
    };
    // Scroll pass: show the index when none of those elements meets its box vertically.
    const check = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const clear = r.width > 0 && !column.some((n) => {
        const b = n.getBoundingClientRect();
        return b.height && b.top < r.bottom + pad && b.bottom > r.top - pad;
      });
      if (clear) el.setAttribute('data-shown', ''); else el.removeAttribute('data-shown');
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(check); };
    const relayout = () => { collect(); schedule(); };
    relayout();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', relayout);
    let ro;
    const main = document.getElementById('main');
    if (main && typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(relayout); ro.observe(main); }
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', relayout);
      if (ro) ro.disconnect();
      if (frame) cancelAnimationFrame(frame);
      el.removeAttribute('data-shown');
    };
  }, []);

  return (
    <nav className="page-index" ref={nav} aria-label="On this page">
      <ol>
        {sections.map((s) => (
          <li key={s.id}>
            <a href={'#' + s.id} {...(current === s.id ? { 'aria-current': 'true' } : {})}><span aria-hidden="true">{s.num} </span>{s.label}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export default function ReadingAids({ sections = [] }) {
  return (
    <>
      <Progress />
      {sections.length >= 3 && <SectionIndex sections={sections} />}
    </>
  );
}
