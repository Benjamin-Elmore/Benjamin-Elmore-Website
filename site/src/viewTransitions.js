import { flushSync } from 'react-dom';
import { UNSAFE_createBrowserHistory as createBrowserHistory } from 'react-router';

// Short cross-fade between routes with the View Transitions API. react-router's declarative BrowserRouter has no
// viewTransition option, so this wraps the history listener: when the path changes on a client-side navigation
// the router state update is applied inside document.startViewTransition. Skipped (plain update) when the API is
// missing, under reduced motion, for same-page hash changes, and for the first load (no listener call at all).
// Browser-only: call from entry-client, never during render.
export function createTransitionHistory() {
  const history = createBrowserHistory({ v5Compat: true });
  let path = history.location.pathname;
  const wrapped = Object.create(history);
  wrapped.listen = (fn) => history.listen((update) => {
    const next = update.location.pathname;
    const from = path;
    path = next;
    const canAnimate = next !== from
      && typeof document.startViewTransition === 'function'
      && window.matchMedia
      && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canAnimate) { fn(update); return; }
    // flushSync commits the route and runs its layout effects (scroll to top, head sync) before the new snapshot.
    document.startViewTransition(() => { flushSync(() => fn(update)); });
  });
  return wrapped;
}
