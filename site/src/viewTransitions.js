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
  let pending = null; // commit of a transition whose update callback has not run yet
  let active = null; // the running transition, if any
  const wrapped = Object.create(history);
  wrapped.listen = (fn) => history.listen((update) => {
    // Keep updates in order: commit a still-waiting transition before handling a newer navigation.
    if (pending) pending();
    // A running cross-fade ends at once, so a restored or hash scroll position is never moved under it.
    if (active) active.skipTransition();
    const next = update.location.pathname;
    const from = path;
    path = next;
    // Back and forward (POP) stay plain: Chrome then drifts the restored scroll position while a transition runs.
    const canAnimate = update.action === 'PUSH'
      && next !== from
      && typeof document.startViewTransition === 'function'
      && window.matchMedia
      && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canAnimate) { fn(update); return; }
    // flushSync commits the route and runs its layout effects (scroll to top, head sync) before the new snapshot.
    let done = false;
    const commit = () => {
      if (done) return;
      done = true;
      if (pending === commit) pending = null;
      flushSync(() => fn(update));
    };
    pending = commit;
    const t = document.startViewTransition(commit);
    active = t;
    t.finished.then(() => { if (active === t) active = null; }, () => { if (active === t) active = null; });
    // A newer navigation skips the running transition; that rejects these promises, which is not an error.
    [t.ready, t.finished, t.updateCallbackDone].forEach((pr) => pr && pr.catch(() => {}));
  });
  return wrapped;
}
