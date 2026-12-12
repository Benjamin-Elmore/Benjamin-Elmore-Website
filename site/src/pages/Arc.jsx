import { useLayoutEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router';
import { BASE } from '../routes.js';
import CodeWindow from '../components/CodeWindow.jsx';
import { LOCKGUARD_CODE, SENSOR_EXAMPLE_CODE } from '../codeSamples.js';
import FigTag from '../components/FigTag.jsx';

// Open state of the Technical detail section per history entry, so Back to ARC (a fresh mount) reopens it
// before RouteEffects puts back the saved scroll position.
const openByKey = new Map();

export default function Arc() {
  const { key } = useLocation();
  const technical = useRef(null);
  useLayoutEffect(() => {
    const d = technical.current;
    if (!d) return undefined;
    if (openByKey.get(key)) d.open = true;
    else if (d.open) openByKey.set(key, true); // opened by the browser for a deep link before hydration
    const onToggle = () => openByKey.set(key, d.open);
    d.addEventListener('toggle', onToggle);
    return () => d.removeEventListener('toggle', onToggle);
  }, [key]);
  return (
    <>
      <div className="page-header">
        <p><Link className="back-link" to="/#work">← All work</Link></p>
        <p className="eyebrow">Project</p>
        <h1>ARC: Firmware for the ARSENAL</h1>
        <p className="page-header__meta">CBU1 VEX U Robotics · C++ · ESP32-S3 · ESP-IDF</p>
        <p className="page-header__summary">I built ARC (ARSENAL Runtime Code), C++ firmware for the ARSENAL, a custom CBU1 sensor board built around an ESP32-S3. It reads I²C sensors and sends their data to the VEX V5 Brain over RS-485. I am now integrating optical sensors and continuing hardware validation.</p>
      </div>
      <section className="section case-study" aria-labelledby="arc-title">
        <figure className="figure figure--diagram" id="arc-data-path">
          <picture>
            <source media="(max-width: 44.99875em)" srcSet={BASE + 'assets/arc-architecture-stacked.svg'} width="360" height="750" />
            <img src={BASE + 'assets/arc-architecture.svg'} width="1000" height="370" alt="Data path diagram: I²C sensors to an I²C multiplexer to the ESP32-S3 running ARC firmware, then half-duplex RS-485 to the V5 Brain." loading="lazy" decoding="async" />
          </picture>
          <figcaption className="figure__caption"><FigTag id="ARC-01" />Designed data path: sensors, I²C multiplexer, ESP32-S3, then RS-485 to the V5 Brain.</figcaption>
        </figure>
        <h2 id="arc-title" className="section__title">Overview</h2>
        <div className="case-study__block" id="arc-what">
          <h3>Operation</h3>
          <ul>
            <li>ARSENAL sensors sit on an I²C bus, either directly or behind I²C multiplexers.</li>
            <li>The current firmware registers two optical sensor slots with the same I²C address on separate multiplexer channels. Both start without a sensor type.</li>
            <li>ARC runs each sensor in its own FreeRTOS task. Each task selects the multiplexer channel for its sensor, reads the sensor registers and stores the latest reading.</li>
            <li>A separate RS-485 task listens for requests from the V5 Brain. It answers each read request with one packet that carries readings from the requested sensors.</li>
            <li>A ResetStart packet from the Brain selects each sensor type at runtime. When the type changes to optical after base setup, the type setup includes OTOS calibration under the bus lock; subsequent reset packets carry offsets.</li>
            <li>A reboot request restores the default offset values for the requested sensors and clears their stored readings.</li>
          </ul>
          <h3>Role</h3>
          <ul>
            <li>I am the sole author of the ARC firmware. I kept selected definitions, such as the sensor status codes, from the legacy team firmware.</li>
            <li>I co-designed the RS-485 protocol with the teammate who writes the V5 Brain software.</li>
            <li>The CBU electronics team designed the board.</li>
            <li>Development began in August 2026 in a private team repository and continues in the public ARC repository.</li>
          </ul>
        </div>
        <div className="case-study__block" id="arc-build">
          <h3>How it was built</h3>
          <h4>Plan</h4>
          <ul>
            <li>ARC was planned to hide the low-level firmware that a team does not need to touch when writing robot software.</li>
            <li>Each sensor is its own object.</li>
            <li>Three core components do the work: the sensor, the I²C bus and the RS-485 link. The bus and the link do not call each other directly; both work through the sensor object.</li>
          </ul>
          <h4>Prototype</h4>
          <ul>
            <li>Early sensor prototypes ran on Arduino.</li>
            <li>In September 2026, ARC moved to ESP-IDF, which is leaner and gives direct control over the I²C and RS-485 drivers and their error handling.</li>
          </ul>
          <h4>Bus layers and protocol</h4>
          <ul>
            <li>An I²C layer moves data to and from each sensor in a few calls.</li>
            <li>The RS-485 link runs in its own task, which keeps packet parsing separate from sensor reads.</li>
            <li>The RS-485 protocol is custom. A finite state machine parses each packet one byte at a time.</li>
            <li>Each packet type has its own response: configuration packets set up the requested sensors, read packets return their latest readings and reboot packets restore their defaults.</li>
          </ul>
        </div>
        <div className="case-study__block" id="arc-results">
          <h3>Verification</h3>
          <p>In a bench demonstration, I moved two optical sensors by hand and watched their position and heading readings change on the V5 Brain over the ARC RS-485 link. Both sensors used I²C address <code>0x70</code>, on multiplexer channels 0 and 7, with sensor IDs 1 and 5.</p>
          <p>During the recorded run, the Brain displayed approximately 110 reads per second and showed reply markers and checksum checks. One snapshot showed one bad packet and zero timeouts; this is an observation from the bench test, not a long-term reliability measurement.</p>
          <p>I also updated disconnected-sensor handling so the remaining sensors can continue; that behavior still needs hardware validation.</p>
        </div>
        <div className="case-study__block" id="arc-decisions">
          <h3>Engineering decisions</h3>
          <ul>
            <li><strong>Sensor abstraction.</strong> Every sensor uses one acquisition framework, the <code>{'Sensor<N>'}</code> template, so a new sensor needs no new class. A sensor type holds the parts shared by one kind of sensor, such as its offsets and read function, so those parts are written once for each kind of sensor instead of for each sensor. The code includes temperature and optical sensor types. <a href="#sensor-instances">Adding a sensor</a> shows an example.</li>
            <li><strong>Shared-bus ownership.</strong> Each sensor task holds the bus mutex across multiplexer channel selection and the register transaction, so no other task can switch channels mid-read. The held lock is passed to every register read and write. <a href="#arc-lock">Bus lock</a> shows the guard class.</li>
            <li><strong>Separate communication.</strong> A dedicated RS-485 task answers V5 requests from cached readings, so requests do not wait on sensor acquisition. <a href="#data-path">Packets and configuration</a> describes the packets.</li>
          </ul>
        </div>
        <div className="case-study__repo" id="arc-source">
          <p><a href="https://github.com/Benjamin-Elmore/ARC" rel="noopener" data-umami-event="repo-arc">View ARC on GitHub</a></p>
        </div>
        <details className="arc-technical" id="arc-technical" ref={technical}>
          <summary>Technical detail</summary>
          <div className="case-study__block" id="arc-architecture">
            <h3>Software architecture</h3>
            <figure className="photo-slot photo-slot--diagram" id="arc-software">
              <div className="diagram-frame"><img src={BASE + 'assets/arc-software-cppdev.svg'} width="2000" height="1250" loading="lazy" decoding="async" alt="ARC system architecture at the CPPDev branch, in three packages. 01 Sensor hardware: I²C sensors, reached directly or through optional I²C multiplexers. 02 ARC controller, a Seeed XIAO ESP32-S3 running ESP-IDF and FreeRTOS firmware: I2CBus provides I²C access to Sensor, which runs one task per sensor, holds sensor types and offsets that can be added per sensor, and implements the RS485InterfaceSensor interface. LockGuard guards the bus mutex and is passed to register reads and writes. RS485Comm hands packets to RS485PacketComp, which dispatches read, three-stage configuration and reboot packets to RS485CommParser. An SD logger exists separately but is not connected to the active firmware. 03 Robot interface: an RS-485 transceiver links over half-duplex RS-485 to the V5 Brain, which sends read, configuration and reboot requests and receives sensor data." /></div>
              <p className="photo-slot__link"><a href={BASE + 'assets/arc-software-cppdev.svg'}>Open full-size diagram</a></p>
              <figcaption className="figure__caption"><FigTag id="ARC-04" />ARC software architecture in three packages: the sensor hardware, the ARC controller classes and the RS-485 robot interface.</figcaption>
            </figure>
          </div>
          <div className="case-study__block" id="sensor-instances">
            <h3>Adding a sensor</h3>
            <p>The current setup uses the shared <code>{'Sensor<N>'}</code> template for both optical slots. They share an I²C address but use different multiplexer channels and start with type <code>NONE</code>.</p>
            <ol>
              <li>Construct each sensor with its name, bus, I²C address and ID, followed by the print flag, initial type and multiplexer channel. Optional task priority, callbacks, methods, variables, offsets and read function follow in that order.</li>
              <li>Call <code>setup()</code> on each sensor, then start RS-485. Setup registers the sensor with the communications layer, adds it to the bus and starts its task.</li>
              <li>The V5 Brain sends <code>ResetStart</code> to select the type at runtime. When the type changes, <code>setSensorType()</code> clears the previous type data and calls <code>SensorTypeConfig::addTypeData()</code> to attach the optical offsets, setup and read functions. After base setup, the optical setup runs under the bus lock and includes OTOS calibration. <code>setSensorTypeWoOffset()</code> only changes the stored type; it does not install the reader or offsets.</li>
              <li>Later reset packets carry offset values. The temperature and optical type implementations live in <code>SensorTypes/Temperature.h</code> and <code>SensorTypes/Optical.h</code>.</li>
            </ol>
            <figure className="photo-slot photo-slot--text" id="arc-sensor-example">
              <CodeWindow title="Optical sensor setup (condensed)" language="C++">{SENSOR_EXAMPLE_CODE}</CodeWindow>
              <figcaption className="figure__caption"><FigTag id="ARC-05" />The current optical slots in <code>src/main.cpp</code> and the optical type configuration in <code>SensorTypes/SensorTypeConfig.h</code>. Unrelated lines are omitted.</figcaption>
            </figure>
          </div>
          <div className="case-study__block" id="arc-lock">
            <h3>Bus lock</h3>
            <p>Because multiple sensor tasks share one I²C bus, every read executes under a lock. The RAII class below makes that lock difficult to misuse.</p>
            <figure className="photo-slot photo-slot--text" id="arc-lockguard">
              <CodeWindow title="lib/LockGuard.h (condensed)" language="C++">{LOCKGUARD_CODE}</CodeWindow>
              <figcaption className="figure__caption"><FigTag id="ARC-06" />LockGuard, condensed from <code>lib/LockGuard.h</code>.</figcaption>
            </figure>
            <ul>
              <li>The guard releases the lock automatically when it leaves scope, and only if it acquired the lock, so a failed acquisition never releases a lock held by another task.</li>
              <li>A register read or write without a held lock is refused, so sensor tasks cannot access the bus without acquiring it.</li>
              <li>After each read, the sensor task releases the lock, runs any loop callbacks and waits 10 ms before the next cycle.</li>
            </ul>
          </div>
          <div className="case-study__block" id="data-path">
            <h3>Packets and configuration</h3>
            <p>A byte-level state machine parses incoming packets and accepts six packet types: read, three configuration stages, reboot and failure. Read, configuration and reboot packets are dispatched to their own parsers.</p>
            <ul>
              <li>A read reply is a single packet containing two timestamps, up to 15 sensor IDs and six bytes of data per sensor, with DE AD BE EF frame markers around the checksum.</li>
              <li>Configuration runs in stages: the first packet sets each sensor type, the following packets carry up to three offset vectors per sensor and the final packet writes those offsets to the sensor registers.</li>
              <li>A reboot request restores the default offset values for each requested sensor and clears its readings.</li>
              <li>ARC replies to every request it receives. A damaged or failed read request returns a read reply with 0xFFFF in every sensor slot. A failed configuration or reboot request, or an unrecognized header, receives a failure packet.</li>
            </ul>
          </div>
          <div className="case-study__block" id="arc-numbers">
            <h3>Specifications</h3>
            <table className="status-table">
              <caption>Interface specifications</caption>
              <tbody>
                <tr><th scope="row">RS-485 UART</th><td>115200 baud, 8 data bits, no parity, 1 stop bit (8N1)</td></tr>
                <tr><th scope="row">Sensor IDs</th><td>1 to 15</td></tr>
                <tr><th scope="row">Packet types</th><td>6</td></tr>
                <tr><th scope="row">Packet buffer</th><td>128 bytes</td></tr>
                <tr><th scope="row">Sensor task delay</th><td>10 ms between cycles</td></tr>
              </tbody>
            </table>
            <p>An SD logger is implemented separately, but the active firmware does not start it.</p>
          </div>
        </details>
        <p className="next-project"><Link to="/MarketTesting/">Next project: MarketTesting →</Link></p>
      </section>
    </>
  );
}
