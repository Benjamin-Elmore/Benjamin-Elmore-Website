import { useCallback, useEffect, useRef, useState } from 'react';
import CommitReplay from './CommitReplay.jsx';

// Home header slideshow: photos, bench videos and real ARC commits replayed as edits, cross-fading in turn.
// slides: [{ kind: 'photo', src, w, h, alt, pos?, caption, ms }
//          | { kind: 'video', sources: [{ src, type }], poster, caption, ms }
//          | { kind: 'commit', caption }]  (each commit slide shows the next commit from `commits`)
// The server renders the first slide only (a photo), so the page is complete before hydration. The show starts in
// an effect; it has previous and next arrows and a pause button (WCAG 2.2.2), stops while off screen or in a
// background tab, and under reduced motion stays on the first slide until an arrow is clicked.
const FADE = 900;

export default function HeroShow({ slides, commits, className = '', buttonClassName = '' }) {
  const [pos, setPos] = useState({ idx: 0, round: 0 });
  const { idx, round } = pos;
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [reduce, setReduce] = useState(false);
  const run = useRef({ paused: false, visible: true });
  const box = useRef(null);
  const videos = useRef({});

  // Commit slides take commits in turn, newest first, continuing from round to round.
  const commitSlides = slides.map((s, i) => (s.kind === 'commit' ? i : -1)).filter((i) => i >= 0);
  const commitFor = (i) => commits[(round * commitSlides.length + commitSlides.indexOf(i)) % commits.length];

  const next = useCallback(() => {
    setPos((p) => {
      const n = (p.idx + 1) % slides.length;
      return { idx: n, round: n === 0 ? p.round + 1 : p.round };
    });
  }, [slides.length]);
  const prev = () => {
    setPos((p) => (p.idx === 0
      ? { idx: slides.length - 1, round: Math.max(p.round - 1, 0) }
      : { idx: p.idx - 1, round: p.round }));
  };

  useEffect(() => {
    const r = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReduce(r);
    setStarted(true);
    if (r) { setPlaying(false); run.current.paused = true; }
    const io = typeof IntersectionObserver === 'undefined' ? null
      : new IntersectionObserver((e) => { run.current.visible = e[e.length - 1].isIntersecting; });
    if (io && box.current) io.observe(box.current);
    return () => { if (io) io.disconnect(); };
  }, []);

  // Timed slides (photos, videos): count down while running; commit slides advance through onDone.
  useEffect(() => {
    if (!started) return undefined;
    const s = slides[idx];
    Object.entries(videos.current).forEach(([k, v]) => {
      if (!v) return;
      if (+k === idx && !run.current.paused) { v.currentTime = 0; const p = v.play(); if (p && p.catch) p.catch(() => {}); }
      else v.pause();
    });
    if (s.kind === 'commit') return undefined;
    let left = s.ms || 6000;
    let last = performance.now();
    let raf = 0;
    const tick = (now) => {
      const dt = Math.min(now - last, 100);
      last = now;
      const v = videos.current[idx];
      const live = !run.current.paused && run.current.visible && !document.hidden;
      if (v) { if (live && v.paused) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } else if (!live && !v.paused) v.pause(); }
      if (live) left -= dt;
      if (left <= 0) { next(); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [idx, started, slides, next]);

  const toggle = () => {
    run.current.paused = !run.current.paused;
    setPlaying(!run.current.paused);
  };
  const label = playing ? 'Pause the header slideshow' : 'Play the header slideshow';
  const current = slides[idx];

  return (
    <>
      <div ref={box} className={'hero-show ' + className} aria-hidden="true">
        {slides.map((s, i) => {
          // Before hydration only the first slide exists; afterwards every slide is mounted and cross-faded.
          if (!started && i !== 0) return null;
          const on = i === idx;
          const cls = 'hero-show__slide hero-show__slide--' + s.kind + (on ? ' is-on' : '');
          if (s.kind === 'photo') {
            return <div key={i} className={cls}><img src={s.src} width={s.w} height={s.h} alt="" decoding="async" loading={i === 0 ? 'eager' : 'lazy'} fetchPriority={i === 0 ? 'high' : undefined} style={s.pos ? { objectPosition: s.pos } : undefined} /></div>;
          }
          if (s.kind === 'video') {
            return (
              <div key={i} className={cls}>
                <video ref={(el) => { videos.current[i] = el; }} poster={s.poster} muted loop playsInline preload="none" tabIndex={-1}>
                  {s.sources.map((v) => <source key={v.src} src={v.src} type={v.type} />)}
                </video>
              </div>
            );
          }
          return (
            <div key={i} className={cls}>
              <CommitReplay commit={commitFor(i)} active={on && !reduce} still={reduce} paused={!playing} onDone={on ? next : undefined} />
            </div>
          );
        })}
        {current.kind !== 'commit' && (
          <p className="hero-show__caption" style={{ transitionDuration: FADE + 'ms' }}>
            <span className="hero-show__count">{String(idx + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}</span>
            {current.caption}
          </p>
        )}
      </div>
      <div hidden={!started} className={'hero-show__controls ' + buttonClassName}>
        <button type="button" className="bgvideo-toggle" onClick={prev} aria-label="Previous slide" title="Previous slide">
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
            <path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <button type="button" hidden={reduce} className="bgvideo-toggle" onClick={toggle} aria-label={label} title={label}>
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
            {playing
              ? <path d="M4 2h3v12H4zM9 2h3v12H9z" fill="currentColor" />
              : <path d="M4 2l10 6-10 6z" fill="currentColor" />}
          </svg>
        </button>
        <button type="button" className="bgvideo-toggle" onClick={next} aria-label="Next slide" title="Next slide">
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
            <path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </>
  );
}
