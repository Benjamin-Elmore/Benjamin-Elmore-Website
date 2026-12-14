import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { BASE } from '../routes.js';
import FigTag from '../components/FigTag.jsx';
import ArcDiagram from '../components/ArcDiagram.jsx';
import BgVideo from '../components/BgVideo.jsx';
import ReadingAids from '../components/ReadingAids.jsx';
import StatStrip from '../components/StatStrip.jsx';
import { arcStats } from '../arcStats.js';
import ContactSection from '../components/ContactSection.jsx';

const SECTIONS = [
  { id: 'arc-title', num: '01', label: 'Overview' },
  { id: 'arc-role-title', num: '02', label: 'Role' },
  { id: 'arc-process-title', num: '03', label: 'Development process' },
  { id: 'arc-contact-title', num: '04', label: 'Contact' },
];

const TITLE = 'ARC: Firmware for the ARSENAL';

// Title block on the picture (64em and up, site.css): sets --hero-p on the hero from 0 (top of the page) to 1 once the
// page has scrolled a quarter of the hero height. The CSS slides the block off to the left and fades it with its
// veil. Not run under reduced motion, where the block stays on the picture.
function useTitleSlide(ref) {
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

// ARC page rebuilt from approved copy only (2026-12-12). Every line added needs Ben's approval first.
export default function Arc() {
  const heroRef = useRef(null);
  useTitleSlide(heroRef);
  return (
    <>
      <ReadingAids sections={SECTIONS} />
      <div className="page-header hero hero--still hero--wide" id="arc-render" ref={heroRef}>
        {/* Wide (2.4:1) render of the ARSENAL, shown whole. The title lies on it and slides away on scroll. */}
        <img className="hero__media" src={BASE + 'assets/photos/arsenal-dawn-of-man-wide-1920.jpg'}
          srcSet={`${BASE}assets/photos/arsenal-dawn-of-man-wide-960.jpg 960w, ${BASE}assets/photos/arsenal-dawn-of-man-wide-1920.jpg 1920w, ${BASE}assets/photos/arsenal-dawn-of-man-wide.jpg 3840w`}
          sizes="100vw" width="1920" height="800" decoding="async" fetchPriority="high"
          alt="Render of the ARSENAL board seen from one end, dark against an orange sky, with the sun rising over two of its ports and a crescent moon above." />
        <div className="hero__veil" aria-hidden="true" />
        <div className="hero__inner">
          <p><Link className="back-link" to="/#work">← All work</Link></p>
          <p className="eyebrow">Project 01</p>
          <h1 className="hero__title--motion">{TITLE.split(' ').map((w, i) => <span key={i}>{i ? ' ' : ''}<span className="hero__word" style={{ '--i': i }}>{w}</span></span>)}</h1>
          <p className="page-header__meta">CBU1 VEX U Robotics · C++ · ESP32-S3 · ESP-IDF · FreeRTOS</p>
        </div>
      </div>
      <div className="hero-lede">
        <p className="hero__jump"><a href="#arc-bench-video">See it running on the bench <span aria-hidden="true">↓</span></a></p>
        <p className="hero__credit"><FigTag id="ARC-05" />Render of the ARSENAL board, after the sunrise shot that opens 2001: A Space Odyssey.</p>
      </div>
      <section className="section case-study page-wide arc-wide--overview" aria-labelledby="arc-title">
        <h2 id="arc-title" className="section__title"><span aria-hidden="true">01 / </span>Overview</h2>
        <p className="arc-summary">ARC (ARSENAL Runtime Code) is the C++ firmware for the ARSENAL, a custom sensor board built for the CBU1 VEX U team. It reads I²C sensors and sends their readings to the VEX V5 Brain over RS-485. ARC is built to be mutable: the team can add new sensors and change how each one behaves without rewriting the low-level firmware.</p>
        <figure className="figure figure--diagram" id="arc-data-path">
          <picture>
            <source media="(max-width: 44.99875em)" srcSet={BASE + 'assets/arc-architecture-stacked.svg'} width="360" height="750" />
            <img src={BASE + 'assets/arc-architecture.svg'} width="1000" height="370" alt="Data path diagram: I²C sensors to an I²C multiplexer to the ESP32-S3 running ARC firmware, then half-duplex RS-485 to the V5 Brain." loading="lazy" decoding="async" />
          </picture>
          <figcaption className="figure__caption"><FigTag id="ARC-01" />Designed data path: sensors, I²C multiplexer, ESP32-S3, then RS-485 to the V5 Brain.</figcaption>
        </figure>
        <div className="case-study__block" id="arc-overview">
          <ul className="wide-list">
            <li>Each sensor on the ARSENAL is its own object with its own FreeRTOS task.</li>
            <li>Sensors share an I²C bus, either directly or behind I²C multiplexers.</li>
            <li>Each sensor task locks the bus, selects its multiplexer channel, reads the sensor and stores the latest reading.</li>
            <li>A separate RS-485 task answers requests from the V5 Brain with the stored readings, so a request never waits on a sensor read.</li>
            <li>The V5 Brain sets each sensor's type and offsets over RS-485, and it can send a reboot request to reset sensors to their defaults.</li>
          </ul>
        </div>
      </section>
      <section className="section case-study page-wide" aria-labelledby="arc-role-title">
        <h2 id="arc-role-title" className="section__title"><span aria-hidden="true">02 / </span>Role</h2>
        <div className="case-study__block" id="arc-role">
          <ul className="wide-list">
            <li>Serving as the Responsible Engineer for the ARSENAL's firmware on CBU Robotics.</li>
            <li>Designed and implemented ARC, including the sensor framework, the I²C bus layer and the RS-485 communication link.</li>
            <li>Co-designed the RS-485 protocol with the teammate responsible for the V5 Brain software.</li>
            <li>Coordinating with the CBU Robotics Electronics team, which designed and built the ARSENAL board, so the firmware fits the hardware.</li>
            <li>Testing the firmware on ARSENAL hardware against the V5 Brain software.</li>
            <li>Presenting firmware status updates to the team.</li>
          </ul>
        </div>
      </section>
      <section className="section case-study page-wide" aria-labelledby="arc-process-title">
        <h2 id="arc-process-title" className="section__title"><span aria-hidden="true">03 / </span>Development process</h2>
        <div className="case-study__block" id="arc-process">
          <div className="arc-sub arc-sub--plan">
            <h3>Plan</h3>
            <ul className="wide-list">
              <li>ARC was planned to hide the low-level firmware a team should not have to handle when writing robot software.</li>
              <li>It was also planned to be mutable, so the same firmware can be reused as the robot, its sensors and the team change from season to season.</li>
              <li>Each sensor is its own object. The I²C bus and the RS-485 link both work through that object instead of calling each other, so either side can change without rewriting the other.</li>
              <li>ARC supports more than one I²C bus. The ARSENAL runs a multiplexer bus and a direct bus, each with its own port, mutex and sensor registry, and each sensor is assigned to the bus it sits on.</li>
              <li>The RS-485 link reaches sensors only through the <code>RS485InterfaceSensor</code> interface, so it is not tied to the <code>Sensor</code> class.</li>
              <li>A sensor's behavior is built from parts that can be added without writing a new class: a read function, setup and loop functions, extra methods and variables, and offsets.</li>
              <li>Each offset carries its own register address and byte layout, so a sensor with a different register map needs only new offset entries.</li>
              <li><code>{'Sensor<N>'}</code> and <code>{'I2CBus<N>'}</code> are templates on the number of multiplexers on the bus, so the same code works on boards with more or fewer multiplexers.</li>
              <li>Sensor types bundle those parts for one kind of sensor, so supporting a new kind of sensor means writing one type instead of changing ARC's core.</li>
              <li>Every sensor type runs through the same <code>Sensor</code> class, I²C bus and RS-485 link, so each kind of sensor is supported the same way.</li>
              <li>The V5 Brain sets each sensor's type and offsets at runtime, so the robot software can reconfigure sensors without reflashing the firmware.</li>
            </ul>
          </div>
          <figure className="photo-slot photo-slot--diagram" id="arc-software">
            <ArcDiagram />
            <p className="photo-slot__link"><a href={BASE + 'assets/arc-software-cppdev.svg'}>Open full-size diagram</a></p>
            <figcaption className="figure__caption"><FigTag id="ARC-02" />ARC software architecture: the sensor hardware, the ARC controller classes and the RS-485 robot interface.</figcaption>
          </figure>
          <div className="arc-subs wide-grid">
            <div className="arc-sub">
              <h3>Sensor class</h3>
              <ul>
                <li>Development started with the <code>Sensor</code> class. Each sensor runs in its own FreeRTOS task with a configurable priority.</li>
                <li>Setup and loop functions can be appended to a sensor, along with extra methods and variables, so new behavior does not need a new class.</li>
                <li>Only the read function runs while the bus is locked. Loop functions run after the lock is released, so one slow callback cannot hold up the bus.</li>
              </ul>
            </div>
            <div className="arc-sub">
              <h3>I²C bus and multiplexers</h3>
              <ul>
                <li>The <code>I2CBus</code> class owns the ESP-IDF I²C master driver and the multiplexer channel selection.</li>
                <li>Sensors register with the bus by reference and are reached by name, so a sensor does not need to know its multiplexer address.</li>
                <li><code>LockGuard</code>, an RAII class, holds the bus mutex across channel selection and the register read, so no other task can switch channels mid-read.</li>
              </ul>
            </div>
            <div className="arc-sub">
              <h3>RS-485 link</h3>
              <ul>
                <li>The RS-485 link runs in its own FreeRTOS task, at a higher priority than the sensor tasks, so requests from the V5 Brain are answered first.</li>
                <li>A byte-level state machine parses each incoming packet: the header, timestamps, the requested sensor IDs and a checksum.</li>
                <li>Replies are built from the latest stored readings and framed with start and end markers.</li>
                <li>The link was validated over RS-485 against the V5 Brain software with several packet formats.</li>
              </ul>
            </div>
            <div className="arc-sub">
              <h3>Error handling</h3>
              <ul>
                <li>Every layer returns a status to its caller instead of failing silently. The sensor status codes were carried over from the legacy team firmware.</li>
                <li>Bus errors are logged with the operation that caused them, and a failed mutex acquisition is caught and retried.</li>
              </ul>
            </div>
            <div className="arc-sub">
              <h3>Configuration and reboot</h3>
              <ul>
                <li>Offsets were rewritten to be fully appendable per sensor, each with its own register and byte layout.</li>
                <li>Configuration runs in stages: the first packet sets each sensor's type, the next packets carry its offsets, and the last packet writes them to the sensor registers.</li>
                <li>A reboot packet resets the requested sensors to their default offsets and clears their readings.</li>
              </ul>
            </div>
            <div className="arc-sub">
              <h3>Sensor types</h3>
              <ul>
                <li>A sensor type attaches the read function, the setup function and the offsets for one kind of sensor, so they are written once per kind instead of once per sensor.</li>
                <li>The type is now set by the V5 Brain during configuration, not when the firmware is built.</li>
              </ul>
            </div>
          </div>
          <div className="arc-bench">
            <div className="arc-sub">
              <h3>Bench validation</h3>
              <ul>
                <li>ARC ran on the ARSENAL with its on-board TMP117 temperature sensors. It returned correct readings, and the V5 Brain parsed every reply.</li>
                <li>After that test, failure replies were added for every packet type, so ARC answers every request it receives.</li>
              </ul>
              <StatStrip stats={arcStats} />
            </div>
            <div className="arc-bench__videos">
              <figure className="figure figure--video" id="arc-bench-video">
                <div className="figure-video">
                  <BgVideo className="figure-video__video" src={BASE + 'assets/videos/arc-dual-otos-screen-closeup-web.mp4'} poster={BASE + 'assets/videos/arc-dual-otos-screen-closeup-board.jpg'} buttonClassName="figure-video__toggle" />
                </div>
                <figcaption className="figure__caption"><FigTag id="ARC-03" />The V5 Brain test program reading two optical sensors through ARC, on multiplexer channels 0 and 7, at about 110 reads per second. Each reply is checked for its start and end markers and its checksum.</figcaption>
              </figure>
              <figure className="figure figure--video" id="arc-plugin-video">
                <div className="figure-video">
                  <BgVideo className="figure-video__video" src={BASE + 'assets/videos/arc-dual-otos-plugin-and-sensor-moves-web.mp4'} poster={BASE + 'assets/videos/arc-hero-loop-poster.jpg'} buttonClassName="figure-video__toggle" />
                </div>
                <figcaption className="figure__caption"><FigTag id="ARC-04" />The full bench run: the ARSENAL is plugged in, then the two optical sensors are moved while the V5 Brain shows their readings.</figcaption>
              </figure>
            </div>
            <div className="arc-sub">
              <h3>Optical sensor pipeline</h3>
              <ul>
                <li>The SparkFun Optical Tracking Odometry Sensor (OTOS) runs an IMU calibration during setup and checks its product ID first, waiting if the sensor powers up after the ESP32-S3.</li>
                <li>The optical readings reach the V5 Brain.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
      <ContactSection id="arc-contact-title" num="04" next={{ to: '/MarketTesting/', label: 'Next project: MarketTesting →' }} />
    </>
  );
}
