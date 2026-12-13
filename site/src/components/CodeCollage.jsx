import { useEffect, useRef, useState } from 'react';

// Hero background: real code snippets (from tools/code_snippets.py) typed out at random spots, held, then faded and
// replaced. Decorative (aria-hidden) with a pause/play button (WCAG 2.2.2). The server render is empty, so the random
// layout never causes a hydration mismatch. Under reduced motion a few snippets are shown fully typed and still.
// It stops while off screen or in a background tab.
const CPS = 70; // characters typed per second
const HOLD = [2200, 3800]; // ms a finished snippet stays
const GAP = [200, 1200]; // ms before a slot starts its next snippet
const rand = (a, b) => a + Math.random() * (b - a);

export default function CodeCollage({ snippets, className = '', buttonClassName = '' }) {
  const box = useRef(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(true);
  const paused = useRef(false);

  useEffect(() => {
    const root = box.current;
    if (!root || !snippets.length) return undefined;
    setReady(true);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wide = window.matchMedia('(min-width: 45em)').matches;
    // Cells keep the panels apart: a 3 x 2 grid on wide screens, 1 x 3 on phones; each panel takes a free cell.
    const cells = wide
      ? [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]].map(([c, r]) => ({ x: c / 3, y: r / 2, w: 1 / 3, h: 1 / 2 }))
      : [0, 1, 2].map((r) => ({ x: 0, y: r / 3, w: 1, h: 1 / 3 }));
    const slots = Math.min(wide ? 4 : 2, snippets.length);
    const busyCells = new Set();
    const busySnips = new Set();
    let visible = true;
    let stopped = false;
    let last = performance.now();
    let raf = 0;
    const live = [];

    const pick = (n, busy) => {
      const free = [...Array(n).keys()].filter((i) => !busy.has(i));
      return free[Math.floor(Math.random() * free.length)];
    };

    const spawn = (slot, full) => {
      const ci = pick(cells.length, busyCells);
      const si = pick(snippets.length, busySnips);
      busyCells.add(ci); busySnips.add(si);
      const c = cells[ci];
      const s = snippets[si];
      const el = document.createElement('figure');
      el.className = 'code-collage__panel';
      // The panel stays inside its cell (clipped), so panels never overlap each other.
      const dx = rand(0.01, c.w * 0.2);
      const dy = rand(0.03, c.h * 0.25);
      el.style.left = (c.x + dx) * 100 + '%';
      el.style.top = (c.y + dy) * 100 + '%';
      el.style.maxWidth = (c.w - dx - 0.01) * 100 + '%';
      el.style.maxHeight = (c.h - dy - 0.02) * 100 + '%';
      const cap = document.createElement('figcaption');
      cap.textContent = s.file + ' · L' + s.lines;
      const pre = document.createElement('pre');
      el.append(cap, pre);
      root.append(el);
      const p = { slot, ci, si, el, pre, code: s.code, typed: full ? s.code.length : 0, wait: 0, phase: full ? 'still' : 'type' };
      if (full) pre.textContent = s.code; else requestAnimationFrame(() => el.classList.add('is-in'));
      if (full) el.classList.add('is-in');
      live.push(p);
    };

    const retire = (p) => {
      busyCells.delete(p.ci); busySnips.delete(p.si);
      p.el.remove();
      live.splice(live.indexOf(p), 1);
    };

    if (reduce) {
      for (let i = 0; i < slots; i++) spawn(i, true);
      return () => { root.replaceChildren(); };
    }

    const tick = (now) => {
      raf = 0;
      const dt = Math.min(now - last, 100);
      last = now;
      if (!paused.current && visible && !document.hidden) {
        [...live].forEach((p) => {
          if (p.phase === 'type') {
            p.typed = Math.min(p.code.length, p.typed + (dt / 1000) * CPS);
            p.pre.textContent = p.code.slice(0, Math.floor(p.typed));
            if (p.typed >= p.code.length) { p.phase = 'hold'; p.wait = rand(...HOLD); p.el.classList.add('is-done'); }
          } else if (p.phase === 'hold') {
            p.wait -= dt;
            if (p.wait <= 0) { p.phase = 'out'; p.wait = 600; p.el.classList.remove('is-in'); }
          } else if (p.phase === 'out') {
            p.wait -= dt;
            if (p.wait <= 0) { p.phase = 'gap'; p.wait = rand(...GAP); p.el.remove(); busyCells.delete(p.ci); busySnips.delete(p.si); }
          } else if (p.phase === 'gap') {
            p.wait -= dt;
            if (p.wait <= 0) { live.splice(live.indexOf(p), 1); spawn(p.slot, false); }
          }
        });
      }
      if (!stopped) raf = requestAnimationFrame(tick);
    };

    // Stagger the first panels so they do not all start typing at once.
    for (let i = 0; i < slots; i++) live.push({ slot: i, phase: 'gap', wait: i * 900, el: document.createElement('i') });
    const io = typeof IntersectionObserver === 'undefined' ? null
      : new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; });
    if (io) io.observe(root);
    raf = requestAnimationFrame(tick);
    return () => {
      stopped = true;
      if (raf) cancelAnimationFrame(raf);
      if (io) io.disconnect();
      live.slice().forEach((p) => { if (p.el.isConnected) retire(p); });
      root.replaceChildren();
    };
  }, [snippets]);

  const toggle = () => { paused.current = !paused.current; setPlaying(!paused.current); };
  const label = playing ? 'Pause background animation' : 'Play background animation';
  return (
    <>
      <div ref={box} className={'code-collage ' + className} aria-hidden="true" />
      <button type="button" hidden={!ready} className={'bgvideo-toggle ' + buttonClassName} onClick={toggle} aria-label={label} title={label}>
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
          {playing
            ? <path d="M4 2h3v12H4zM9 2h3v12H9z" fill="currentColor" />
            : <path d="M4 2l10 6-10 6z" fill="currentColor" />}
        </svg>
      </button>
    </>
  );
}
