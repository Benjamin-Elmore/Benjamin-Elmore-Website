import { useEffect } from 'react';

// Header text split into words that rise in one after the other (.hero__word in site.css; --i sets each word's turn:
// `start` is the turn of the first word and `step` the gap to the next). `joined` keeps the space inside each word,
// so the underline of a link runs unbroken. A lone "/" is a separator and is hidden from screen readers.
export function Words({ text, start = 0, step = 1, joined = false }) {
  const words = text.split(' ');
  return words.map((w, i) => {
    const style = { '--i': +(start + i * step).toFixed(2) };
    const hide = w === '/' ? { 'aria-hidden': 'true' } : {};
    if (joined) return <span key={i} className="hero__word hero__word--joined" style={style} {...hide}>{i < words.length - 1 ? w + ' ' : w}</span>;
    return <span key={i}>{i ? ' ' : ''}<span className="hero__word" style={style} {...hide}>{w}</span></span>;
  });
}

export const wordCount = (text) => text.split(' ').length;

// Turns for a title block: the title words go first (one turn each), then the small lines follow in the order given,
// at a quicker step. Returns the `start` of each small line; pass SMALL_STEP as their `step`.
export const SMALL_STEP = 0.55;
export function turns(titleWords, ...lines) {
  let t = titleWords + 1;
  return lines.map((line) => { const start = t; t += wordCount(line) * SMALL_STEP; return +start.toFixed(2); });
}

// Title block that slides away on scroll (site.css): sets --hero-p on the hero from 0 (top of the page) to 1 once
// the page has scrolled a quarter of the hero height. The CSS slides the block off to the left and fades it.
// Not run under reduced motion, where the block stays put.
export function useTitleSlide(ref) {
  useEffect(() => {
    const hero = ref.current;
    if (!hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      const span = Math.max(120, hero.offsetHeight * 0.25);
      const p = Math.min(1, Math.max(0, window.scrollY / span));
      hero.style.setProperty('--hero-p', p.toFixed(3));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
      hero.style.removeProperty('--hero-p');
    };
  }, [ref]);
}
