import { useEffect, useRef, useState } from 'react';

// Decorative looping video with a pause/play button (WCAG 2.2.2). Renders only the poster on the server
// and before hydration; playback starts in an effect, and not at all under prefers-reduced-motion.
export default function BgVideo({ src, poster, className = '', buttonClassName = '' }) {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return undefined;
    setReady(true);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    v.addEventListener('play', onPlay);
    v.addEventListener('pause', onPause);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduce.matches) {
      setPlaying(false);
    } else {
      const p = v.play();
      if (p && p.catch) p.catch(() => setPlaying(false));
    }
    return () => {
      v.removeEventListener('play', onPlay);
      v.removeEventListener('pause', onPause);
    };
  }, []);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) {
      const p = v.play();
      if (p && p.catch) p.catch(() => setPlaying(false));
    } else {
      v.pause();
    }
  };

  const label = playing ? 'Pause background video' : 'Play background video';
  return (
    <>
      <video ref={ref} className={className} src={src} poster={poster} muted loop playsInline preload="metadata" aria-hidden="true" tabIndex={-1} />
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
