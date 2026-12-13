import { useEffect, useId, useRef, useState } from 'react';
import notes from '../arcDiagramNotes.js';

// Interactive version of assets/arc-software-cppdev.svg (same coordinates, strokes and text, drawn as inline SVG).
// Text uses system-ui, as the static SVG does when shown as an image (an image cannot load the site fonts), so the two look the same.
//
// v2:
// - Every block is one hit rect; frames react only on their header tab; edges, text and frame lines never take the pointer.
// - Hover or keyboard focus lights a block, its edges and its neighbours; everything else dims to 0.35 (never hidden).
//   Leaving a block waits a moment before clearing (at once when the pointer leaves the diagram), so crossing the gap to
//   the next block does not flash the whole diagram.
// - Click, Enter or Space selects a block (the panel shows it); clicking it again, clicking empty space, Close or Escape clears it.
// - Groups: a header tab (or a group button above the diagram) zooms the viewBox to that group. 02 ARC controller has two
//   sub-views, I²C and RS-485. Escape closes the innermost level and focus returns to the control that opened it.
// - Phones: in a group view the SVG takes the aspect ratio of the group, so the zoomed text is legible.
// Server render and first client render: full diagram, nothing active, nothing dimmed, only the hint in the panel.
// No window access during render: media queries and animation run in effects and handlers.

export const DIAGRAM_ALT = 'ARC system architecture on the CPPDev branch. Sensor hardware: I²C sensors, reached directly or through optional I²C multiplexers. ARC controller, a Seeed XIAO ESP32-S3 running ESP-IDF and FreeRTOS firmware: I2CBus provides I²C access to Sensor, which runs one task per sensor, holds its sensor type and offsets through SensorTypeConfig, and implements the RS485InterfaceSensor interface. LockGuard guards the bus mutex and is passed to register reads and writes. RS485Comm hands packets to RS485PacketComp, which dispatches read, staged configuration and reboot packets to RS485CommParser. Robot interface: an RS-485 transceiver links over half-duplex RS-485 to the V5 Brain, which sends read, configuration and reboot requests and receives sensor data.';

const B = (id, name, x, y, w, h, lines, frame) => ({ id, name, x, y, w, h, lines, frame });
const BLOCKS = [
  B('i2cSensors', 'I²C Sensors', 32, 200, 316, 156, ['Direct or via mux', 'Sensor registers'], 'hardware'),
  B('muxes', 'Optional I²C Muxes', 32, 450, 316, 190, ['Channel selection', 'Shared bus expansion', 'I²C: SDA / SCL'], 'hardware'),
  B('i2cBus', 'I2CBus<N>', 418, 280, 354, 258, ['Device registry', 'Mux selection', 'readRegister() /', 'writeRegister()', 'Error log per op'], 'controller'),
  B('sensor', 'Sensor<N>', 870, 280, 335, 292, ['Task per sensor', 'Read func + callbacks', 'Cached readings', 'setSensorType()', 'appendOffset()', 'SensorTypeConfig'], 'controller'),
  B('rs485Comm', 'RS485Comm', 1265, 280, 327, 224, ['Sensor ID registry', 'Receive state machine', 'Header / checksum', 'Packet dispatch'], 'controller'),
  B('lockGuard', 'LockGuard + Bus Mutex', 418, 662, 354, 224, ['Guards mux selection', 'and sensor transfer', 'Lock passed to', 'register reads / writes'], 'controller'),
  B('ifaceSensor', 'RS485InterfaceSensor', 870, 662, 335, 258, ['getID() / getName()', 'registerSensor()', 'getReadings()', 'setSensorType()', 'setOffsets() / reboot()'], 'controller'),
  B('packetComp', 'RS485PacketComp', 1265, 662, 327, 156, ['sendPkt()', 'compileReadData()'], 'controller'),
  B('parser', 'RS485CommParser', 1265, 880, 327, 224, ['parseRead()', 'parseResetStart /', '  Continue / End()', 'parseReboot()'], 'controller'),
  B('transceiver', 'RS-485 Transceiver', 1668, 300, 299, 156, ['UART: TX / RX / RTS', 'Physical interface'], 'robot'),
  B('v5', 'V5 Brain', 1668, 600, 299, 224, ['Requests: read /', 'configuration /', 'reboot', 'Receives sensor data'], 'robot'),
];
const byId = Object.fromEntries(BLOCKS.map((b) => [b.id, b]));

// Views. Top-level groups are the three frames; i2c and rs485 are sub-views of the controller.
// box: the tight area of the group in diagram units [x, y, w, h].
const VIEWS = {
  hardware: { name: '01 Sensor hardware', frame: 'hardware', box: [4, 125, 372, 580], hit: [14, 135, 340, 40] },
  controller: { name: '02 ARC controller', frame: 'controller', box: [370, 109, 1290, 1036], pad: 0, hit: [390, 142, 1230, 62], subs: ['i2c', 'rs485'] },
  robot: { name: '03 Robot interface', frame: 'robot', box: [1640, 125, 355, 745], hit: [1650, 135, 300, 40] },
  i2c: { name: 'I²C', parent: 'controller', frame: 'controller', box: [400, 262, 825, 676], members: ['i2cBus', 'sensor', 'lockGuard', 'ifaceSensor'] },
  rs485: { name: 'RS-485', parent: 'controller', frame: 'controller', box: [1247, 262, 363, 860], members: ['rs485Comm', 'packetComp', 'parser'] },
};
const GROUPS = ['hardware', 'controller', 'robot'];
Object.entries(VIEWS).forEach(([id, v]) => { if (!v.members) v.members = BLOCKS.filter((b) => b.frame === id).map((b) => b.id); });
const topOf = (view) => (view ? VIEWS[view].parent || view : null);
const viewLabel = (view) => (VIEWS[view].parent ? `${VIEWS[VIEWS[view].parent].name} / ${VIEWS[view].name}` : VIEWS[view].name);

const L = (pts, dash) => ({ k: 'line', pts, dash });
const H = (pts) => ({ k: 'head', pts });
const T = (x, y, t, anchor) => ({ k: 'text', x, y, t, anchor });
// Edges: label is the text drawn on the diagram (empty when the line is unlabeled); elements redraw the original connector.
const EDGES = [
  { id: 'hw', from: 'i2cSensors', to: 'muxes', label: 'I²C', elements: [L('190,356 190,450'), T(202, 412, 'I²C')] },
  { id: 'mux-bus', from: 'muxes', to: 'i2cBus', label: '', elements: [L('348,520 418,520')] },
  { id: 'access', from: 'i2cBus', to: 'sensor', label: 'I²C access', elements: [L('772,440 870,440'), T(821, 392, 'I²C', 'middle'), T(821, 424, 'access', 'middle')] },
  { id: 'sensor-comm', from: 'sensor', to: 'rs485Comm', label: '', elements: [L('1205,440 1265,440')] },
  { id: 'guards', from: 'lockGuard', to: 'i2cBus', label: 'guards', elements: [L('600,662 600,542', true), H('609,554 600,538 591,554'), T(588, 625, 'guards', 'end')] },
  { id: 'acquires', from: 'sensor', to: 'lockGuard', label: 'acquires', elements: [L('915,572 763.4591557864403,659.991457930454', true), H('769.3174034892829,646.182731202325 760,662 778.35584280224,661.7489322413068'), T(815, 602, 'acquires', 'end')] },
  { id: 'implements', from: 'sensor', to: 'ifaceSensor', label: 'implements', elements: [L('1030,572 1030,642', true), { k: 'tri', pts: '1030,662 1018,642 1042,642' }, T(1042, 625, 'implements')] },
  { id: 'uses', from: 'rs485Comm', to: 'ifaceSensor', label: 'uses', elements: [L('1310,504 1172.6527476851265,659.0061847553571', true), H('1173.87490644006,644.056056729894 1170,662 1187.3470750409524,655.9934213129634'), T(1258, 606, 'uses')] },
  { id: 'send', from: 'rs485Comm', to: 'packetComp', label: 'sendPkt()', elements: [L('1440,504 1440,658', true), H('1431,646 1440,662 1449,646'), T(1452, 625, 'sendPkt()')] },
  { id: 'dispatch', from: 'packetComp', to: 'parser', label: 'dispatch', elements: [L('1440,818 1440,876', true), H('1431,864 1440,880 1449,864'), T(1452, 858, 'dispatch')] },
  { id: 'uart', from: 'rs485Comm', to: 'transceiver', label: '', elements: [L('1592,400 1668,400')] },
  { id: 'rs485', from: 'transceiver', to: 'v5', label: 'RS-485 half-duplex', elements: [L('1800,456 1800,600'), T(1812, 520, 'RS-485'), T(1812, 552, 'half-duplex')] },
];

// What stays at full strength around a set of seed blocks: the seeds, every edge touching them and the far ends.
function litAround(seeds, frame) {
  const blocks = new Set(seeds);
  const edges = new Set();
  EDGES.forEach((e) => {
    if (seeds.includes(e.from) || seeds.includes(e.to)) { edges.add(e.id); blocks.add(e.from); blocks.add(e.to); }
  });
  return { blocks, edges, frames: new Set([frame]) };
}

// Connections of a block, or the edges that cross a view boundary: one entry per block on the other end,
// with the labels drawn on the diagram for those edges.
function linksOf(ids) {
  const out = [];
  EDGES.filter((e) => ids.includes(e.from) !== ids.includes(e.to)).forEach((e) => {
    const other = ids.includes(e.from) ? e.to : e.from;
    let it = out.find((x) => x.id === other);
    if (!it) { it = { id: other, via: [] }; out.push(it); }
    if (e.label) it.via.push(e.label);
  });
  return out.map((it) => ({ key: it.id, id: it.id, via: it.via.join(', ') }));
}

// The viewBox for a view. Wide screens keep the 2000:1250 shape (the box grows around the group, clamped to the drawing).
// Phones: the SVG takes the shape of the box. The scale aims at 14px block text, smaller only when the group is wider
// than the screen (I²C: about 11px at 360px), and the drawing stays under 62% of the screen height. The box keeps the
// height of the group and grows sideways around it (clamped to the drawing) to fill the width at that scale.
// sizeW / sizeH: the SVG width and the screen height in px.
const FULL = [0, 0, 2000, 1250];
const TEXT = 27; // block text size in diagram units
const NARROW_BOX = { i2c: [410, 262, 803, 676] }; // I²C on phones: the four blocks and their focus rings, no margin
function boxFor(view, narrow, sizeW, sizeH) {
  if (!view) return FULL;
  const [bx, by, bw, bh] = VIEWS[view].box;
  if (narrow) {
    const [nx, ny, nw, nh] = NARROW_BOX[view] || [bx - 8, by - 8, bw + 16, bh + 16];
    if (!sizeW || !sizeH) return [nx, ny, nw, nh];
    const s = Math.min(14 / TEXT, sizeW / nw, (0.62 * sizeH) / nh);
    const w = Math.min(Math.max(nw, sizeW / s), 2000);
    const x = Math.min(Math.max(nx + nw / 2 - w / 2, 0), 2000 - w);
    return [x, ny, w, nh];
  }
  const A = 2000 / 1250;
  const pad = VIEWS[view].pad ?? 20;
  let h = bh + 2 * pad;
  let w = bw + 2 * pad;
  if (w / h < A) w = h * A; else h = w / A;
  if (w > 2000) { w = 2000; h = 1250; }
  const cx = bx + bw / 2;
  const cy = by + bh / 2;
  const x = Math.min(Math.max(cx - w / 2, 0), 2000 - w);
  const y = Math.min(Math.max(cy - h / 2, 0), 1250 - h);
  return [x, y, w, h];
}
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const NARROW_MQ = '(max-width: 44.99875em)';

const Icon = ({ x, y }) => (
  <g>
    <rect x={x} y={y} width="26" height="17" fill="none" stroke="#ffffff" strokeWidth="1.3" />
    <rect x={x - 5} y={y + 3} width="10" height="4" fill="#000" stroke="#ffffff" strokeWidth="1.3" />
    <rect x={x - 5} y={y + 10} width="10" height="4" fill="#000" stroke="#ffffff" strokeWidth="1.3" />
  </g>
);

const keyActivate = (fn) => (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(e); } };

function Block({ b, cls, selected, focusable, h }) {
  return (
    <g
      className={`arc-d__item arc-d__block${cls}`}
      data-id={b.id}
      tabIndex={focusable ? 0 : -1}
      role="button"
      aria-label={b.name}
      aria-pressed={selected}
      onMouseEnter={() => h.enter(b.id)}
      onMouseLeave={h.leave}
      onFocus={(e) => h.focus(b.id, e)}
      onBlur={h.blur}
      onClick={(e) => h.pick(b.id, e)}
      onKeyDown={keyActivate((e) => h.pick(b.id, e))}
    >
      <rect className="arc-d__box" x={b.x} y={b.y} width={b.w} height={b.h} rx="9" fill="none" stroke="#ffffff" strokeWidth="1.6" />
      <Icon x={b.x + b.w - 40} y={b.y + 12} />
      <text x={b.x + 22} y={b.y + 46} fontSize="27">{b.name}</text>
      {b.lines.map((t, i) => <text key={t} x={b.x + 22} y={b.y + 96 + 34 * i} fontSize="27">{t}</text>)}
      <rect className="arc-d__hit" x={b.x} y={b.y} width={b.w} height={b.h} rx="9" fill="transparent" />
      <rect className="arc-d__ring" x={b.x - 8} y={b.y - 8} width={b.w + 16} height={b.h + 16} rx="13" fill="none" stroke="#ffffff" strokeWidth="3" />
    </g>
  );
}

function Edge({ e, cls }) {
  return (
    <g className={`arc-d__edge${cls}`}>
      {e.elements.map((el, i) => {
        if (el.k === 'line') return <polyline key={i} points={el.pts} fill="none" stroke="#ffffff" strokeWidth="2.4" strokeDasharray={el.dash ? '9 7' : undefined} />;
        if (el.k === 'head') return <polyline key={i} points={el.pts} fill="none" stroke="#ffffff" strokeWidth="2.4" />;
        if (el.k === 'tri') return <polygon key={i} points={el.pts} fill="#000" stroke="#ffffff" strokeWidth="2" />;
        return <text key={i} x={el.x} y={el.y} fontSize="26" textAnchor={el.anchor}>{el.t}</text>;
      })}
    </g>
  );
}

// The header tab of a frame: the only part of a frame that takes the pointer. Opens and closes the group view.
function FrameHeader({ id, cls, open, focusable, h, children }) {
  const [x, y, w, hh] = VIEWS[id].hit;
  return (
    <g
      className={`arc-d__item arc-d__fhead${cls}`}
      data-view={id}
      tabIndex={focusable ? 0 : -1}
      role="button"
      aria-label={VIEWS[id].name}
      aria-expanded={open}
      onMouseEnter={() => h.enter(id)}
      onMouseLeave={h.leave}
      onFocus={(e) => h.focus(id, e)}
      onBlur={h.blur}
      onClick={(e) => h.toggleView(id, e)}
      onKeyDown={keyActivate((e) => h.toggleView(id, e))}
    >
      {children}
      <rect className="arc-d__hit" x={x} y={y} width={w} height={hh} fill="transparent" />
      <rect className="arc-d__ring" x={x - 6} y={y - 6} width={w + 12} height={hh + 12} rx="6" fill="none" stroke="#ffffff" strokeWidth="3" />
    </g>
  );
}

export default function ArcDiagram() {
  const uid = useId();
  const titleId = `${uid}-title`;
  const descId = `${uid}-desc`;
  const [selected, setSelected] = useState(null);
  const [view, setView] = useState(null);
  const [hover, setHover] = useState(null);
  const [focus, setFocus] = useState(null);
  const [narrow, setNarrow] = useState(false);
  const svgRef = useRef(null);
  const rootRef = useRef(null);
  const vbRef = useRef(FULL);
  const leaveTimer = useRef(0);
  const revealTimer = useRef(0);
  const openers = useRef([]); // one element per open view level, focused again when that level closes
  const selOpener = useRef(null);

  // Phones: the media query is read only after hydration, so the server and first client render agree.
  // The window width is tracked too (the phone zoom depends on it); height-only resizes (a phone address bar) are ignored.
  const [winW, setWinW] = useState(0);
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia(NARROW_MQ);
    const sync = () => setNarrow(mq.matches);
    const onResize = () => setWinW(window.innerWidth);
    sync();
    onResize();
    mq.addEventListener('change', sync);
    window.addEventListener('resize', onResize);
    return () => {
      mq.removeEventListener('change', sync);
      window.removeEventListener('resize', onResize);
      clearTimeout(leaveTimer.current);
      clearTimeout(revealTimer.current);
    };
  }, []);

  // On phones the whole controller is too wide to read, so its view shows the I²C part (a selected block there moves
  // the view to its own part, see viewFor).
  const shown = narrow && view === 'controller' ? 'i2c' : view;

  // Zoom: animate the viewBox (and on phones the SVG shape) to the open view. Instant under reduced motion.
  const zoomEnd = useRef(0);
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return undefined;
    const target = boxFor(shown, narrow, svg.parentElement.clientWidth, document.documentElement.clientHeight);
    const from = vbRef.current;
    const apply = (b) => {
      vbRef.current = b;
      svg.setAttribute('viewBox', b.map((v) => Math.round(v * 100) / 100).join(' '));
      svg.style.aspectRatio = narrow ? `${b[2]} / ${b[3]}` : '';
    };
    const done = () => { zoomEnd.current = 0; apply(target); if (!shown) svg.style.aspectRatio = ''; };
    if (reducedMotion() || from.every((v, i) => Math.abs(v - target[i]) < 0.01)) { done(); return undefined; }
    let raf = 0;
    const t0 = performance.now();
    zoomEnd.current = t0 + 420;
    const step = (now) => {
      const t = Math.min(1, (now - t0) / 420);
      if (t >= 1) { done(); return; }
      const e = ease(t);
      apply(from.map((v, i) => v + (target[i] - v) * e));
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); zoomEnd.current = 0; };
  }, [shown, narrow, winW]);

  // A new selection: once the zoom has settled, scroll the page so the details card shows (on most screens the drawing
  // fills the window and the panel starts below it), without scrolling the selected block out of sight.
  const revealPending = useRef(false);
  useEffect(() => {
    if (!revealPending.current || !selected) return;
    revealPending.current = false;
    clearTimeout(revealTimer.current);
    const id = selected;
    revealTimer.current = setTimeout(() => {
      const root = rootRef.current;
      const card = root && root.querySelector('.arc-d__card');
      const box = root && root.querySelector(`.arc-d__block[data-id="${id}"] .arc-d__box`);
      if (!card || !box) return;
      const vh = window.innerHeight;
      const header = document.querySelector('.site-header');
      const top = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
      const c = card.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      // Aim to show the whole card; at least its first 160px.
      const want = Math.max(Math.min(vh - c.height - 16, vh - 160), top + 16);
      // The block keeps at least min(its height, 64px) below the header.
      const dy = Math.min(c.top - want, b.bottom - top - Math.min(b.height, 64));
      if (dy > 1) window.scrollBy({ top: dy, behavior: reducedMotion() ? 'instant' : 'smooth' });
    }, Math.max(0, zoomEnd.current - performance.now()) + 30);
  }, [selected, shown]);

  // Focus moves wait for the next commit, so the target is the element on screen after React updates.
  const pendingFocus = useRef(null);
  useEffect(() => {
    const pick = pendingFocus.current;
    pendingFocus.current = null;
    if (!pick) return;
    const el = pick();
    if (el && el.isConnected && typeof el.focus === 'function') el.focus({ preventScroll: true });
  });
  const focusEl = (el) => { pendingFocus.current = () => el; };
  // Closing a block: back to the control that selected it, or to the block itself when that control is gone.
  const focusAfterClose = (id) => {
    const el = selOpener.current;
    pendingFocus.current = () => (el && el.isConnected ? el : rootRef.current && rootRef.current.querySelector(`.arc-d__block[data-id="${id}"]`));
  };

  // Selecting a block outside the open view moves the view to the group (or controller sub-view) that holds it.
  // On phones the whole controller view is not shown (see shown), so a controller block goes to its own part.
  const viewFor = (id, cur) => {
    const sub = () => (VIEWS.i2c.members.includes(id) ? 'i2c' : 'rs485');
    if (!cur || VIEWS[cur].members.includes(id)) return narrow && cur === 'controller' ? sub() : cur;
    const top = byId[id].frame;
    if (top === 'controller' && (narrow || VIEWS[cur].parent === 'controller')) return sub();
    return top;
  };
  const select = (id, opener) => {
    if (selected === id) { setSelected(null); return; }
    selOpener.current = opener || null;
    revealPending.current = true;
    setSelected(id);
    const next = viewFor(id, view);
    if (next !== view) {
      // A sub-view swap inside the controller keeps the levels; a move to another group is one level below the full diagram.
      if (topOf(next) !== topOf(view)) openers.current = openers.current.slice(0, 1);
      setView(next);
    }
  };
  // A "Connected to" link selects the block on its other end. The link itself goes away with the old card (or the
  // group list), so focus moves to that block in the drawing instead of falling back to the page.
  const followLink = (id) => {
    select(id, null);
    pendingFocus.current = () => rootRef.current && rootRef.current.querySelector(`.arc-d__block[data-id="${id}"]`);
  };
  const openView = (id, opener) => {
    setSelected(null);
    if (!id) { const first = openers.current[0]; openers.current = []; setView(null); focusEl(first); return; }
    if (VIEWS[id].parent && topOf(view) === VIEWS[id].parent) openers.current = [...openers.current.slice(0, 1), opener];
    else openers.current = [opener];
    setView(id);
  };
  // Escape and the toggles close the innermost level.
  const closeLevel = () => {
    if (selected) {
      const panel = rootRef.current && rootRef.current.querySelector('.arc-d__card');
      const lost = panel && panel.contains(document.activeElement);
      setSelected(null);
      if (lost) focusAfterClose(selected);
      return true;
    }
    if (view) {
      const opener = openers.current.pop();
      setView(VIEWS[view].parent || null);
      focusEl(opener);
      return true;
    }
    return false;
  };

  // Escape closes the innermost level while focus is in the diagram, or on the page body (a click on empty diagram space
  // leaves focus there). Listening only while something is open keeps it out of the way of the rest of the page.
  const closeRef = useRef(closeLevel);
  closeRef.current = closeLevel;
  useEffect(() => {
    if (!view && !selected) return undefined;
    const onKey = (e) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      const t = e.target;
      if (t !== document.body && !(rootRef.current && rootRef.current.contains(t))) return;
      if (closeRef.current()) e.preventDefault();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [view, selected]);

  const h = {
    enter: (id) => { clearTimeout(leaveTimer.current); setHover(id); },
    leave: () => { clearTimeout(leaveTimer.current); leaveTimer.current = setTimeout(() => setHover(null), 280); },
    out: () => { clearTimeout(leaveTimer.current); setHover(null); },
    // Only keyboard focus lights things; a mouse click focuses the group too but hover already covers it.
    focus: (id, e) => {
      let kb = true;
      try { kb = e.currentTarget.matches(':focus-visible'); } catch (err) { kb = true; }
      if (kb) setFocus(id);
    },
    blur: () => setFocus(null),
    pick: (id, e) => select(id, e.currentTarget),
    toggleView: (id, e) => {
      if (topOf(view) === id) {
        if (VIEWS[view].parent) openView(id, e.currentTarget); // from a sub-view the header goes back to the whole group
        else openView(null);
      } else openView(id, e.currentTarget);
    },
  };

  // What is lit. A hovered, focused or selected block wins; then a hovered or focused header; then the open view.
  const hoverBlock = [hover, focus].find((x) => x && byId[x]);
  const hoverGroup = [hover, focus].find((x) => x && VIEWS[x]);
  const activeBlock = hoverBlock || selected;
  let lit = null;
  if (activeBlock) lit = litAround([activeBlock], byId[activeBlock].frame);
  else if (hoverGroup) lit = litAround(VIEWS[hoverGroup].members, hoverGroup);
  else if (view) lit = litAround(VIEWS[view].members, VIEWS[view].frame);

  const blockCls = (id) => {
    let c = '';
    if (id === selected) c += ' is-selected';
    if (!lit) return c;
    if (id === activeBlock) return `${c} is-active`;
    return c + (lit.blocks.has(id) || id === selected ? ' is-lit' : ' is-dim');
  };
  const frameCls = (id) => {
    let c = view === id ? ' is-open' : '';
    if (lit) c += lit.frames.has(id) ? ' is-lit' : ' is-dim';
    return c;
  };
  const edgeCls = (id) => (lit ? (lit.edges.has(id) ? ' is-lit' : ' is-dim') : '');
  const inView = (id) => !view || VIEWS[view].members.includes(id);

  const top = topOf(view);
  const sel = selected ? byId[selected] : null;
  const viewLinks = view ? linksOf(VIEWS[view].members) : [];
  const nameOf = (id) => byId[id].name;

  return (
    <div className="arc-d" ref={rootRef}>
      <p id={descId} hidden>{DIAGRAM_ALT}</p>

      <div className="arc-d__nav">
        <ul className="arc-d__chips arc-d__chips--groups">
          {GROUPS.map((g) => (
            <li key={g}>
              <button type="button" className="arc-d__chip" aria-pressed={top === g} onClick={(e) => (top === g && !VIEWS[view].parent ? openView(null) : openView(g, e.currentTarget))}>{VIEWS[g].name}</button>
            </li>
          ))}
          {view && (
            <li>
              <button type="button" className="arc-d__chip arc-d__back" onClick={() => openView(null)}><span aria-hidden="true">← </span>Back to full diagram</button>
            </li>
          )}
        </ul>
        {top === 'controller' && (
          <ul className="arc-d__chips arc-d__chips--subs">
            {VIEWS.controller.subs.map((s) => (
              <li key={s}>
                <button type="button" className="arc-d__chip" aria-pressed={view === s} onClick={(e) => (view === s ? openView('controller', openers.current[0]) : openView(s, e.currentTarget))}>{VIEWS[s].name}</button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="diagram-frame">
      <svg ref={svgRef} className="arc-d__svg" onMouseLeave={h.out} viewBox="0 0 2000 1250" width="2000" height="1250" role="group" aria-labelledby={titleId} aria-describedby={descId}>
        <title id={titleId}>ARC system architecture (CPPDev)</title>
        <rect className="arc-d__bg" width="2000" height="1250" fill="#000000" onClick={() => setSelected(null)} />
        <g fontFamily="system-ui, sans-serif" fill="#ffffff" xmlSpace="preserve">
          <text x="1000" y="58" fontSize="46" fontWeight="700" textAnchor="middle">ARC | System Architecture</text>
          <text x="1000" y="98" fontSize="27" fontWeight="600" textAnchor="middle">Sensor acquisition and V5 communication</text>

          {/* Frame bodies: drawing only, never a pointer target. */}
          <g className={`arc-d__frame${frameCls('hardware')}`}>
            <path d="M14 175 V143 Q14 135 22 135 H340 L354 175" fill="none" stroke="#ffffff" strokeWidth="2.6" />
            <rect x="14" y="175" width="352" height="520" rx="8" fill="none" stroke="#ffffff" strokeWidth="2.6" />
          </g>
          <g className={`arc-d__frame${frameCls('controller')}`}>
            <rect x="380" y="135" width="1250" height="1000" fill="none" stroke="#ffffff" strokeWidth="2.6" />
            <polyline points="380,135 396,119 1646,119 1646,1119 1630,1135" fill="none" stroke="#ffffff" strokeWidth="2.6" />
            <line x1="1630" y1="135" x2="1646" y2="119" stroke="#ffffff" strokeWidth="2.6" />
            <path d="M398 250 V218 Q398 210 406 210 H784 L798 250" fill="none" stroke="#ffffff" strokeWidth="2.6" />
            <rect x="398" y="250" width="1214" height="865" rx="8" fill="none" stroke="#ffffff" strokeWidth="2.6" />
            <text x="410" y="240" fontSize="26" fontWeight="700">ESP-IDF / FreeRTOS firmware</text>
          </g>
          <g className={`arc-d__frame${frameCls('robot')}`}>
            <path d="M1650 175 V143 Q1650 135 1658 135 H1936 L1950 175" fill="none" stroke="#ffffff" strokeWidth="2.6" />
            <rect x="1650" y="175" width="335" height="685" rx="8" fill="none" stroke="#ffffff" strokeWidth="2.6" />
          </g>

          {EDGES.map((e) => <Edge key={e.id} e={e} cls={edgeCls(e.id)} />)}

          {/* Interactive parts in reading order: each group header, then its blocks. */}
          {GROUPS.map((g) => (
            <g key={g}>
              <FrameHeader id={g} cls={frameCls(g)} open={top === g} focusable={!view || top === g} h={h}>
                {g === 'hardware' && <text x="26" y="165" fontSize="26" fontWeight="700">01  SENSOR HARDWARE</text>}
                {g === 'controller' && <text x="1005" y="186" fontSize="28" fontWeight="700" textAnchor="middle">02  ARC CONTROLLER  •  Seeed XIAO ESP32-S3</text>}
                {g === 'robot' && <text x="1662" y="165" fontSize="26" fontWeight="700">03  ROBOT INTERFACE</text>}
              </FrameHeader>
              {BLOCKS.filter((b) => b.frame === g).map((b) => (
                <Block key={b.id} b={b} cls={blockCls(b.id)} selected={selected === b.id} focusable={inView(b.id)} h={h} />
              ))}
            </g>
          ))}

          <rect x="150" y="1148" width="1700" height="48" rx="8" fill="none" stroke="#ffffff" strokeWidth="1.6" />
          <text x="1000" y="1181" fontSize="26" textAnchor="middle"><tspan fontWeight="700">Connection key</tspan>{'    Solid line: communication path   •   Dashed arrow: software dependency   •   Hollow triangle: interface implementation'}</text>
          <text x="1000" y="1232" fontSize="26" textAnchor="middle" fill="#bdb9b1">Based on the ARC CPPDev branch • Read path bench-verified</text>
        </g>
      </svg>
      </div>

      <div className="arc-d__panel" aria-live="polite">
        {view && (
          <div className="arc-d__group">
            <p className="arc-d__panel-name">{viewLabel(view)}</p>
            <p className="arc-d__panel-label">Contains:</p>
            <ul className="arc-d__chips arc-d__chips--blocks">
              {VIEWS[view].members.map((m) => (
                <li key={m}>
                  <button type="button" className="arc-d__chip" aria-pressed={selected === m} onClick={(e) => select(m, e.currentTarget)}>{nameOf(m)}</button>
                </li>
              ))}
            </ul>
            {!sel && viewLinks.length > 0 && (
              <>
                <p className="arc-d__panel-label">Connected to:</p>
                <ul className="arc-d__links">
                  {viewLinks.map((it) => (
                    <li key={it.key}><button type="button" className="arc-d__link" onClick={() => followLink(it.id)}>{nameOf(it.id)}</button>{it.via ? <span>{` (${it.via})`}</span> : null}</li>
                  ))}
                </ul>
              </>
            )}
            {!sel && notes[top] ? <p className="arc-d__panel-note">{notes[top]}</p> : null}
          </div>
        )}
        {sel && (
          <div className="arc-d__card">
            <p className="arc-d__panel-name">{sel.name}</p>
            <p className="arc-d__panel-label">Connected to:</p>
            <ul className="arc-d__links">
              {linksOf([sel.id]).map((it) => (
                <li key={it.key}><button type="button" className="arc-d__link" onClick={() => followLink(it.id)}>{nameOf(it.id)}</button>{it.via ? <span>{` (${it.via})`}</span> : null}</li>
              ))}
            </ul>
            {notes[sel.id] ? <p className="arc-d__panel-note">{notes[sel.id]}</p> : null}
            <p><button type="button" className="arc-d__chip arc-d__close" onClick={() => { const id = selected; setSelected(null); focusAfterClose(id); }}>Close</button></p>
          </div>
        )}
        {!view && !sel && <p className="arc-d__panel-hint">Select a block to see how it connects.</p>}
      </div>
    </div>
  );
}
