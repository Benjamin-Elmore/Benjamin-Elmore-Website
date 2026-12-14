import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router';
import ResumeLink, { HAS_RESUME } from './ResumeLink.jsx';

const LABELS = { work: 'Work', experience: 'Experience', contact: 'Contact' };

// Hide on scroll down, show on scroll up: sets data-header-hidden on <html> (site.css slides the header up and moves
// the progress bar to the top edge). The header always shows near the top of the page, while it holds keyboard
// focus, and after a route change. Small scroll jitter (under 6px) is ignored.
function useHideOnScroll(ref, pathname) {
  useEffect(() => {
    const root = document.documentElement;
    const show = () => root.removeAttribute('data-header-hidden');
    let last = window.scrollY;
    let frame = 0;
    const check = () => {
      frame = 0;
      const y = window.scrollY;
      const dy = y - last;
      const header = ref.current;
      const h = header ? header.offsetHeight : 60;
      if (y <= h + 40 || (header && header.contains(document.activeElement))) { show(); last = y; return; }
      if (Math.abs(dy) < 6) return;
      if (dy > 0) root.setAttribute('data-header-hidden', ''); else show();
      last = y;
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(check); };
    const header = ref.current;
    window.addEventListener('scroll', onScroll, { passive: true });
    if (header) header.addEventListener('focusin', show);
    show();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (header) header.removeEventListener('focusin', show);
      if (frame) cancelAnimationFrame(frame);
      show();
    };
  }, [ref, pathname]);
}

export default function Header() {
  const { pathname } = useLocation();
  const ref = useRef(null);
  useHideOnScroll(ref, pathname);
  const home = pathname === '/';
  const aboutPage = pathname === '/About/' || pathname === '/About';
  const galleryPage = /^\/Gallery(\/|$)/.test(pathname);
  const frag = (id) => (home ? <a href={`#${id}`}>{LABELS[id]}</a> : <Link to={`/#${id}`}>{LABELS[id]}</Link>);
  return (
    <header className="site-header" ref={ref}>
      {home
        ? <a className="site-header__name" href="#top">Benjamin Elmore</a>
        : <Link className="site-header__name" to="/">Benjamin Elmore</Link>}
      <nav className="site-nav" aria-label="Sections">
        <ul className="site-nav__list">
          <li><Link to="/About/" {...(aboutPage ? { 'aria-current': 'page' } : {})}>About</Link></li>
          <li>{frag('work')}</li>
          <li>{frag('experience')}</li>
          <li><Link to="/Gallery/" {...(galleryPage ? { 'aria-current': 'page' } : {})}>Gallery</Link></li>
          <li>{frag('contact')}</li>
          {HAS_RESUME && <li><ResumeLink /></li>}
        </ul>
      </nav>
    </header>
  );
}
