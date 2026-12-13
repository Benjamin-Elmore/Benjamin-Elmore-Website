import { useEffect, useRef, useState } from 'react';

// Reading aids for the ARC page: a thin scroll-progress bar under the sticky header and, on wide screens,
// a section index in the left margin. Both are enhancements: the prerendered page renders them inert
// (empty bar, no current section), and nothing here touches window during render.
const SECTIONS = [
  { id: 'arc-title', num: '01', label: 'Overview' },
  { id: 'arc-role-title', num: '02', label: 'Role' },
  { id: 'arc-process-title', num: '03', label: 'Development process' },
  { id: 'arc-contact-title', num: '04', label: 'Contact' },
];

function Progress() {
  const bar = useRef(null);
  useEffect(() => {
    const el = bar.current;
    const header = document.querySelector('.site-header');
    const place = () => { if (header) el.style.top = header.getBoundingClientRect().height + 'px'; };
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
  return <div className="arc-progress" ref={bar} aria-hidden="true" />;
}

function SectionIndex() {
  const [current, setCurrent] = useState(null);
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean).map((h) => h.closest('section') || h);
    // A section is current while it crosses a line a third of the way down the viewport.
    const live = new Set();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) live.add(e.target); else live.delete(e.target); });
      const hit = els.filter((el) => live.has(el)).pop();
      if (hit) setCurrent(SECTIONS[els.indexOf(hit)].id);
    }, { rootMargin: '-33% 0px -66% 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <nav className="arc-index" aria-label="On this page">
      <ol>
        {SECTIONS.map((s) => (
          <li key={s.id}>
            <a href={'#' + s.id} {...(current === s.id ? { 'aria-current': 'true' } : {})}><span aria-hidden="true">{s.num} </span>{s.label}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export default function ArcReadingAids() {
  return (
    <>
      <Progress />
      <SectionIndex />
    </>
  );
}
