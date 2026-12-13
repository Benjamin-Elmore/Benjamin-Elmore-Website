import { useEffect, useRef, useState } from 'react';

// Decorative looping video with a pause/play button (WCAG 2.2.2). Renders only the poster on the server
// and before hydration; playback starts in an effect, and not at all under prefers-reduced-motion.
// sources: optional [{ src, type }] in order of preference (for example a WebM loop with the MP4 as fallback);
// when given, src is ignored.
export default function BgVideo({ src, sources, poster, className = '', buttonClassName = '' }) {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const userPaused = useRef(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return undefined;
    setReady(true);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    v.addEventListener('play', onPlay);
    v.addEventListener('pause', onPause);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const saveData = !!(navigator.connection && navigator.connection.saveData);
    let visible = false;
    const tryPlay = () => {
      if (reduce.matches || saveData || !visible || userPaused.current) return;
      const p = v.play();
      if (p && p.catch) p.catch(() => setPlaying(false));
    };
    if (reduce.matches || saveData) setPlaying(false);
    const io = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      if (visible) tryPlay(); else v.pause();
    });
    if (io) io.observe(v); else { visible = true; tryPlay(); }
    const onReduce = () => { if (reduce.matches) v.pause(); };
    reduce.addEventListener('change', onReduce);
    return () => {
      if (io) io.disconnect();
      reduce.removeEventListener('change', onReduce);
      v.removeEventListener('play', onPlay);
      v.removeEventListener('pause', onPause);
    };
  }, []);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) {
      userPaused.current = false;
      const p = v.play();
      if (p && p.catch) p.catch(() => setPlaying(false));
    } else {
      userPaused.current = true;
      v.pause();
    }
  };

  const label = playing ? 'Pause background video' : 'Play background video';
  return (
    <>
      <video ref={ref} className={className} src={sources ? undefined : src} poster={poster} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1}>
        {sources && sources.map((s) => <source key={s.src} src={s.src} type={s.type} />)}
      </video>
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
