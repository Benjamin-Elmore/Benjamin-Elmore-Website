import { useId, useState } from 'react';
import notes from '../arcDiagramNotes.js';

// Interactive version of assets/arc-software-cppdev.svg (same coordinates and strokes, drawn as inline SVG).
// Text uses system-ui, as the static SVG does when shown as an image (an image cannot load the site fonts), so the two look the same.
// Hover or focus lights a block, its edges and its neighbours; click, Enter or Space selects it and fills the panel.
// Server render and first client render: nothing active, nothing dimmed, only the hint in the panel.

export const DIAGRAM_ALT = 'ARC system architecture on the CPPDev branch. Sensor hardware: I²C sensors, reached directly or through optional I²C multiplexers. ARC controller, a Seeed XIAO ESP32-S3 running ESP-IDF and FreeRTOS firmware: I2CBus provides I²C access to Sensor, which runs one task per sensor, holds its sensor type and offsets through SensorTypeConfig, and implements the RS485InterfaceSensor interface. LockGuard guards the bus mutex and is passed to register reads and writes. RS485Comm hands packets to RS485PacketComp, which dispatches read, staged configuration and reboot packets to RS485CommParser. Robot interface: an RS-485 transceiver links over half-duplex RS-485 to the V5 Brain, which sends read, configuration and reboot requests and receives sensor data.';

const B = (id, name, x, y, w, h, lines, frame, dashed) => ({ id, name, x, y, w, h, lines, frame, dashed });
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

const FRAMES = [
  { id: 'hardware', name: '01 Sensor hardware', hit: [14, 135, 340, 40] },
  { id: 'controller', name: '02 ARC controller', hit: [650, 150, 710, 48] },
  { id: 'robot', name: '03 Robot interface', hit: [1650, 135, 300, 40] },
];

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

const byId = Object.fromEntries(BLOCKS.map((b) => [b.id, b]));
const frameById = Object.fromEntries(FRAMES.map((f) => [f.id, f]));
const membersOf = (fid) => BLOCKS.filter((b) => b.frame === fid).map((b) => b.id);

// What is lit for an active id (block or frame).
function litFor(active) {
  const blocks = new Set();
  const edges = new Set();
  const frames = new Set();
  if (!active) return { blocks, edges, frames };
  const seeds = frameById[active] ? membersOf(active) : [active];
  seeds.forEach((s) => blocks.add(s));
  EDGES.forEach((e) => {
    if (seeds.includes(e.from) || seeds.includes(e.to)) {
      edges.add(e.id);
      blocks.add(e.from);
      blocks.add(e.to);
    }
  });
  blocks.forEach((b) => frames.add(byId[b].frame));
  if (frameById[active]) frames.add(active);
  return { blocks, edges, frames };
}

function connections(id) {
  if (frameById[id]) return { label: 'Contains', items: membersOf(id).map((m) => ({ key: m, name: byId[m].name, via: '' })) };
  const items = EDGES.filter((e) => e.from === id || e.to === id).map((e) => {
    const other = e.from === id ? e.to : e.from;
    return { key: e.id, name: byId[other].name, via: e.label };
  });
  return { label: 'Connected to', items };
}

const Icon = ({ x, y }) => (
  <g className="arc-d__icon">
    <rect x={x} y={y} width="26" height="17" fill="none" stroke="#ffffff" strokeWidth="1.3" />
    <rect x={x - 5} y={y + 3} width="10" height="4" fill="#000" stroke="#ffffff" strokeWidth="1.3" />
    <rect x={x - 5} y={y + 10} width="10" height="4" fill="#000" stroke="#ffffff" strokeWidth="1.3" />
  </g>
);

function Block({ b, cls, selected, onEnter, onLeave, onFocus, onBlur, onToggle }) {
  return (
    <g
      className={`arc-d__item arc-d__block${cls}`}
      tabIndex={0}
      role="button"
      aria-label={b.name}
      aria-pressed={selected}
      onMouseEnter={() => onEnter(b.id)}
      onMouseLeave={onLeave}
      onFocus={(e) => onFocus(b.id, e)}
      onBlur={onBlur}
      onClick={() => onToggle(b.id)}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onToggle(b.id); } }}
    >
      <rect className="arc-d__box" x={b.x} y={b.y} width={b.w} height={b.h} rx="9" fill="none" stroke="#ffffff" strokeWidth="1.6" strokeDasharray={b.dashed ? '10 7' : undefined} />
      <Icon x={b.x + b.w - 40} y={b.y + 12} />
      <text x={b.x + 22} y={b.y + 46} fontSize="27">{b.name}</text>
      {b.lines.map((t, i) => <text key={t} x={b.x + 22} y={b.y + 96 + 34 * i} fontSize="27">{t}</text>)}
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

function FrameHeader({ f, selected, cls, handlers, children }) {
  const [x, y, w, h] = f.hit;
  return (
    <g
      className={`arc-d__item arc-d__fhead${cls}`}
      tabIndex={0}
      role="button"
      aria-label={f.name}
      aria-pressed={selected}
      onMouseEnter={() => handlers.onEnter(f.id)}
      onMouseLeave={handlers.onLeave}
      onFocus={(e) => handlers.onFocus(f.id, e)}
      onBlur={handlers.onBlur}
      onClick={() => handlers.onToggle(f.id)}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handlers.onToggle(f.id); } }}
    >
      {children}
      <rect x={x} y={y} width={w} height={h} fill="transparent" />
      <rect className="arc-d__ring" x={x - 6} y={y - 6} width={w + 12} height={h + 12} rx="6" fill="none" stroke="#ffffff" strokeWidth="3" />
    </g>
  );
}

export default function ArcDiagram() {
  const uid = useId();
  const titleId = `${uid}-title`;
  const descId = `${uid}-desc`;
  const [selected, setSelected] = useState(null);
  const [hover, setHover] = useState(null);
  const [focus, setFocus] = useState(null);

  const active = hover || focus || selected;
  const lit = litFor(active);
  const dimming = Boolean(active);
  const name = (id) => (byId[id] || frameById[id]).name;

  const toggle = (id) => setSelected((cur) => (cur === id ? null : id));
  const handlers = {
    onEnter: setHover,
    onLeave: () => setHover(null),
    // Only keyboard focus lights things; a mouse click focuses the group too but hover already covers it.
    onFocus: (id, e) => {
      let kb = true;
      try { kb = e.currentTarget.matches(':focus-visible'); } catch (err) { kb = true; }
      if (kb) setFocus(id);
    },
    onBlur: () => setFocus(null),
    onToggle: toggle,
  };

  const blockCls = (id) => {
    if (!dimming) return '';
    if (id === active) return ' is-active is-lit';
    return lit.blocks.has(id) ? ' is-lit' : ' is-dim';
  };
  const frameCls = (id) => {
    if (!dimming) return '';
    if (id === active) return ' is-active is-lit';
    return lit.frames.has(id) ? ' is-lit' : ' is-dim';
  };
  const edgeCls = (id) => (dimming ? (lit.edges.has(id) ? ' is-lit' : ' is-dim') : '');

  const info = selected ? connections(selected) : null;

  return (
    <div className="arc-d" onKeyDown={(e) => { if (e.key === 'Escape') setSelected(null); }}>
      <p id={descId} hidden>{DIAGRAM_ALT}</p>
      <div className="diagram-frame">
      <svg className="arc-d__svg" viewBox="0 0 2000 1250" width="2000" height="1250" role="group" aria-labelledby={titleId} aria-describedby={descId}>
        <title id={titleId}>ARC system architecture (CPPDev)</title>
        <rect width="2000" height="1250" fill="#000000" />
        <g fontFamily="system-ui, sans-serif" fill="#ffffff" xmlSpace="preserve">
          <text x="1000" y="58" fontSize="46" fontWeight="700" textAnchor="middle">ARC | System Architecture</text>
          <text x="1000" y="98" fontSize="27" fontWeight="600" textAnchor="middle">Sensor acquisition and V5 communication</text>

          {/* Frame 01 */}
          <g className={`arc-d__frame${frameCls('hardware')}`}>
            <rect className="arc-d__fbox" x="14" y="175" width="352" height="520" rx="8" fill="none" stroke="#ffffff" strokeWidth="2.6" />
          </g>
          <FrameHeader f={frameById.hardware} selected={selected === 'hardware'} cls={frameCls('hardware')} handlers={handlers}>
            <path className="arc-d__fbox" d="M14 175 V143 Q14 135 22 135 H340 L354 175" fill="none" stroke="#ffffff" strokeWidth="2.6" />
            <text x="26" y="165" fontSize="26" fontWeight="700">01  SENSOR HARDWARE</text>
          </FrameHeader>

          {/* Frame 02 */}
          <g className={`arc-d__frame${frameCls('controller')}`}>
            <rect className="arc-d__fbox" x="380" y="135" width="1250" height="1000" fill="none" stroke="#ffffff" strokeWidth="2.6" />
            <polyline className="arc-d__fbox" points="380,135 396,119 1646,119 1646,1119 1630,1135" fill="none" stroke="#ffffff" strokeWidth="2.6" />
            <line className="arc-d__fbox" x1="1630" y1="135" x2="1646" y2="119" stroke="#ffffff" strokeWidth="2.6" />
            <path className="arc-d__fbox" d="M398 250 V218 Q398 210 406 210 H784 L798 250" fill="none" stroke="#ffffff" strokeWidth="2.6" />
            <rect className="arc-d__fbox" x="398" y="250" width="1214" height="865" rx="8" fill="none" stroke="#ffffff" strokeWidth="2.6" />
            <text x="410" y="240" fontSize="26" fontWeight="700">ESP-IDF / FreeRTOS firmware</text>
          </g>
          <FrameHeader f={frameById.controller} selected={selected === 'controller'} cls={frameCls('controller')} handlers={handlers}>
            <text x="1005" y="186" fontSize="28" fontWeight="700" textAnchor="middle">02  ARC CONTROLLER  •  Seeed XIAO ESP32-S3</text>
          </FrameHeader>

          {/* Frame 03 */}
          <g className={`arc-d__frame${frameCls('robot')}`}>
            <rect className="arc-d__fbox" x="1650" y="175" width="335" height="685" rx="8" fill="none" stroke="#ffffff" strokeWidth="2.6" />
          </g>
          <FrameHeader f={frameById.robot} selected={selected === 'robot'} cls={frameCls('robot')} handlers={handlers}>
            <path className="arc-d__fbox" d="M1650 175 V143 Q1650 135 1658 135 H1936 L1950 175" fill="none" stroke="#ffffff" strokeWidth="2.6" />
            <text x="1662" y="165" fontSize="26" fontWeight="700">03  ROBOT INTERFACE</text>
          </FrameHeader>

          {EDGES.map((e) => <Edge key={e.id} e={e} cls={edgeCls(e.id)} />)}
          {BLOCKS.map((b) => <Block key={b.id} b={b} cls={blockCls(b.id)} selected={selected === b.id} {...handlers} />)}

          <rect x="150" y="1148" width="1700" height="48" rx="8" fill="none" stroke="#ffffff" strokeWidth="1.6" />
          <text x="1000" y="1181" fontSize="26" textAnchor="middle"><tspan fontWeight="700">Connection key</tspan>{'    Solid line: communication path   •   Dashed arrow: software dependency   •   Hollow triangle: interface implementation'}</text>
          <text x="1000" y="1232" fontSize="26" textAnchor="middle" fill="#bdb9b1">Based on the ARC CPPDev branch • Read path bench-verified</text>
        </g>
      </svg>
      </div>

      <ul className="arc-d__chips">
        {BLOCKS.map((b) => (
          <li key={b.id}>
            <button type="button" className="arc-d__chip" aria-pressed={selected === b.id} onClick={() => toggle(b.id)}>{b.name}</button>
          </li>
        ))}
      </ul>

      <div className="arc-d__panel" aria-live="polite">
        {info ? (
          <>
            <p className="arc-d__panel-name">{name(selected)}</p>
            {info.items.length > 0 && (
              <p className="arc-d__panel-links">
                {info.label}:{' '}
                {info.items.map((it, i) => (
                  <span key={it.key}>{i > 0 ? ', ' : ''}{it.name}{it.via ? ` (${it.via})` : ''}</span>
                ))}
              </p>
            )}
            {notes[selected] ? <p className="arc-d__panel-note">{notes[selected]}</p> : null}
          </>
        ) : (
          <p className="arc-d__panel-hint">Select a block to see how it connects.</p>
        )}
      </div>
    </div>
  );
}
