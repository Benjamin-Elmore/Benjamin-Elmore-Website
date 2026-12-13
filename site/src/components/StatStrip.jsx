import { useEffect, useRef } from 'react';

// A row of big numbers with small mono labels. The server render and the first client render show the final
// values, so the no-JS page and hydration agree. After mount, numbers that are still below the first screen
// are set to 0 and count up once (about 900 ms, ease-out) when they scroll into view. Reduced motion: no count.
const DURATION = 900;
const fmt = (v, d) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default function StatStrip({ stats }) {
  const root = useRef(null);
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === 'undefined' || !window.matchMedia) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const nums = Array.from(el.querySelectorAll('[data-stat]')).filter((n) => n.getBoundingClientRect().top >= vh);
    if (!nums.length) return;
    const frames = new Set();
    const run = (n) => {
      const to = parseFloat(n.dataset.stat);
      const d = parseInt(n.dataset.decimals, 10) || 0;
      const t0 = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - t0) / DURATION);
        n.textContent = fmt(to * (1 - Math.pow(1 - t, 3)), d);
        if (t < 1) frames.add(requestAnimationFrame(step)); else n.textContent = fmt(to, d);
      };
      frames.add(requestAnimationFrame(step));
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        run(e.target);
      });
    }, { threshold: 0.6 });
    nums.forEach((n) => { n.textContent = fmt(0, parseInt(n.dataset.decimals, 10) || 0); io.observe(n); });
    return () => { io.disconnect(); frames.forEach(cancelAnimationFrame); nums.forEach((n) => { n.textContent = fmt(parseFloat(n.dataset.stat), parseInt(n.dataset.decimals, 10) || 0); }); };
  }, []);

  if (!stats || !stats.length) return null;
  return (
    <ul className="stat-strip" ref={root} role="list">
      {stats.map((s) => {
        const d = s.decimals || 0;
        return (
          <li className="stat-strip__item" key={s.label}>
            <span className="stat-strip__value"><span className="visually-hidden">{fmt(s.value, d)}</span><span className="stat-strip__num" aria-hidden="true" data-stat={s.value} data-decimals={d}>{fmt(s.value, d)}</span>{s.unit ? <span className="stat-strip__unit">{s.unit}</span> : null}</span>
            <span className="stat-strip__label">{s.label}</span>
          </li>
        );
      })}
    </ul>
  );
}
