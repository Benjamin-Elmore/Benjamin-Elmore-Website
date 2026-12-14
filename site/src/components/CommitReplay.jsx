import { useEffect, useMemo, useRef, useState } from 'react';

// One real commit replayed as an edit: its hunks (from tools/commit_replay.py) start as the old code, then, line by
// line in diff order, removed lines are backspaced away and added lines are typed in. Driven by the slideshow:
// it runs while `active`, freezes while `paused`, and calls onDone after a short hold. `still` shows the result.
const HOLD = 2200; // ms the finished commit stays before onDone
const DEL_SPEED = 2.5; // deleting runs this much faster than typing

// Timeline for one hunk: each changed line gets a [start, end) range in "work units" (typed characters).
function plan(lines) {
  let t = 0;
  return lines.map((l) => {
    if (l.t === ' ') return { ...l, a: 0, b: 0 };
    const cost = l.t === '-' ? Math.max(1, l.s.length) / DEL_SPEED : Math.max(1, l.s.length);
    const r = { ...l, a: t, b: t + cost };
    t += cost;
    return r;
  });
}

export default function CommitReplay({ commit, active, paused, still, onDone }) {
  const hunks = useMemo(() => commit.hunks.map((h) => ({ ...h, plan: plan(h.lines) })), [commit]);
  const totals = hunks.map((h) => (h.plan.length ? Math.max(...h.plan.map((l) => l.b)) : 0));
  const sum = totals.reduce((x, y) => x + y, 0);
  // Speed scales with the size of the commit, so every commit takes about 8 seconds to replay.
  const cps = Math.min(140, Math.max(40, sum / 8));
  const [work, setWork] = useState(still ? sum : 0);
  const state = useRef({ paused, done: false });
  state.current.paused = paused;

  useEffect(() => {
    if (still) { setWork(sum); return undefined; }
    if (!active) { setWork(0); state.current.done = false; return undefined; }
    let raf = 0;
    let last = performance.now();
    let w = 0;
    let hold = HOLD;
    const tick = (now) => {
      const dt = Math.min(now - last, 100);
      last = now;
      if (!state.current.paused) {
        if (w < sum) { w = Math.min(sum, w + (dt / 1000) * cps); setWork(w); }
        else if (!state.current.done) { hold -= dt; if (hold <= 0) { state.current.done = true; onDone && onDone(); } }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, still, sum, cps, onDone]);

  // Which hunk is on screen, and how far into it the replay is.
  let hi = 0;
  let local = work;
  while (hi < hunks.length - 1 && local >= totals[hi]) { local -= totals[hi]; hi += 1; }
  const h = hunks[hi];
  const finished = work >= sum;

  return (
    <div className="commit-replay">
      <p className="commit-replay__meta">ARC <span aria-hidden="true">·</span> CPPDev <span aria-hidden="true">·</span> {commit.sha} <span aria-hidden="true">·</span> {commit.date}</p>
      <p className="commit-replay__subject">{commit.subject}</p>
      <p className="commit-replay__file">{h.file} <span>L{h.line}</span></p>
      <pre className="commit-replay__code">
        {h.plan.map((l, i) => {
          if (l.t === ' ') return <span key={i} className="cr-line">{'  ' + l.s + '\n'}</span>;
          if (l.t === '-') {
            if (local >= l.b) return null;
            const left = local > l.a ? Math.ceil(l.s.length * (1 - (local - l.a) / (l.b - l.a))) : l.s.length;
            return <span key={i} className={'cr-line cr-del' + (local > l.a ? ' is-going' : '')}>{'- ' + l.s.slice(0, left) + '\n'}</span>;
          }
          if (local < l.a) return null;
          const typing = local < l.b;
          const n = typing ? Math.floor(l.s.length * ((local - l.a) / (l.b - l.a))) : l.s.length;
          return <span key={i} className={'cr-line cr-add' + (typing && !finished ? ' is-typing' : '')}>{'+ ' + l.s.slice(0, n)}{typing && !finished && <span className="cr-caret" />}{'\n'}</span>;
        })}
      </pre>
    </div>
  );
}
