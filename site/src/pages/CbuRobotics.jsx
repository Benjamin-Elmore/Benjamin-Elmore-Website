import { useRef } from 'react';
import { Link } from 'react-router';
import { BASE } from '../routes.js';
import FigTag from '../components/FigTag.jsx';
import ReadingAids from '../components/ReadingAids.jsx';
import ContactSection from '../components/ContactSection.jsx';
import { Words, wordCount, turns, SMALL_STEP, useTitleSlide } from '../components/HeroWords.jsx';

const SECTIONS = [
  { id: 'role-title', num: '01', label: 'Roles' },
  { id: 'cbu-contact-title', num: '02', label: 'Contact' },
];

// Title block turns: the CBU1 wordmark rises first, then the title words, then the small lines.
// The roles line keeps a no-break space before its dot, so the dot never starts a line.
const TITLE = 'VEX U Robotics';
const BACK = '← All experience';
const SCHOOL = 'California Baptist University';
const ROLES = 'Vice President, CBU Robotics\u00a0· Software Engineer, CBU1';
const [BACK_START, SCHOOL_START, ROLES_START] = turns(wordCount(TITLE) + 1, BACK, SCHOOL, ROLES);

export default function CbuRobotics() {
  const heroRef = useRef(null);
  useTitleSlide(heroRef);
  return (
    <>
      <ReadingAids sections={SECTIONS} />
      <div className="page-header hero hero--still hero--fit hero--slide hero--credit-corner" id="cbu-team" ref={heroRef}>
        {/* Photo "cbu-team" (2026, St. Louis): 21:9 crop (2000x857) of Ben's Team-Photo-At-Worlds.jpg; the 15 MB original is kept outside the build, in the private notes folder. */}
        <img className="hero__media" src={BASE + 'assets/photos/cbu-team.jpg'} width="2000" height="857" decoding="async" fetchPriority="high" alt="Members of the CBU1 VEX U team posed in team polos at the 2026 VEX Robotics World Championship in St. Louis, with two of the team robots held up in the front row." />
        <div className="hero__veil" aria-hidden="true" />
        <div className="hero__inner">
          <p><Link className="back-link back-link--words" to="/#experience"><Words text={BACK} start={BACK_START} step={SMALL_STEP} joined /></Link></p>
          <div className="cbu-hero-logo hero__rise" style={{ '--i': 0 }}><img src={BASE + 'assets/photos/cbu1-logo-white-lg.png'} width="1600" height="460" decoding="async" fetchPriority="high" alt="CBU1" /></div>
          <h1><Words text={TITLE} start={1} /></h1>
          <p className="page-header__meta"><Words text={SCHOOL} start={SCHOOL_START} step={SMALL_STEP} /></p>
          <p className="page-header__meta page-header__roles"><Words text={ROLES} start={ROLES_START} step={SMALL_STEP} /></p>
        </div>
        {/* Photo tag and credit: bottom right corner of the photo from 64em, under the title block below that. */}
        <p className="hero__credit"><FigTag id="CBU1-01" />Members of the CBU1 VEX U team at the 2026 VEX Robotics World Championship in St. Louis.</p>
      </div>
      <section className="section case-study section--page page-wide" aria-labelledby="role-title">
        <h2 id="role-title" className="section__title"><span aria-hidden="true">01 / </span>Roles</h2>
        <div className="wide-grid wide-grid--blocks">
          <div className="role-section" id="vice-president">
            <h3>Vice President</h3>
            <p className="meta">Since <time dateTime="2026-10">October 2026</time></p>
            <ul>
              <li>Coordinating engineering milestones across discipline-specific teams, helping engineers meet deadlines and preventing critical-path issues.</li>
              <li>Supporting event and competition planning and preparation for VEX U Worlds.</li>
            </ul>
            <figure className="photo-slot photo-slot--21x9" id="cbu-club">
              {/* Photo "cbu-club": 21:9 crop (2000x857) of IMG_0258.jpg (Canon, November 9, 2026); the original is in the private notes folder. */}
              <img src={BASE + 'assets/photos/cbu-club-2026.jpg'} width="2000" height="857" loading="lazy" decoding="async" alt="The full CBU Robotics team in matching navy club shirts, standing in three rows in a university building lobby." />
              <figcaption className="figure__caption"><FigTag id="CBU1-02" />The full CBU Robotics team, November 2026.</figcaption>
            </figure>
          </div>
          <div className="role-section" id="software-engineer">
            <h3>Software Engineer</h3>
            <p className="meta">Since <time dateTime="2025-09">September 2025</time></p>
            <p>The role covers C++ development for the competition robots on PROS and for ARC on ESP-IDF.</p>
            <h4>Drivetrain and navigation, fall 2025</h4>
            <ul>
              <li>Contributed to prototype logic for the CBU Robotics drivetrain, using Pure Pursuit and PID-based motor control for path following, laying groundwork for later routines that follow predefined Catmull-Rom splines and Bézier curves.</li>
            </ul>
            <h4>ARC sensor firmware, from August 2026</h4>
            <ul>
              <li>Engineering embedded software in C++ for sensor data collection on ESP32 microcontrollers, focused on interfaces for optical, encoder and color sensors that let robotics teams use non-VEX sensors with the V5 Brain.</li>
              <li>Sole author of ARC (ARSENAL Runtime Code), firmware for the ESP32-S3 board designed by the CBU electronics team.</li>
              <li>Collaborating with electrical and computer engineers to develop code interfaces to board hardware, such as multiplexers, sensors and lighting, before building abstraction layers for high-level use.</li>
              <li>Co-designed the RS-485 protocol with the teammate who writes the V5 Brain software.</li>
            </ul>
            <p>The <Link to="/ARC/">ARC page</Link> has the bench results, packet format and data path.</p>
            <p><strong>Tools:</strong> C++, PROS, ESP-IDF, FreeRTOS, PlatformIO, ESP32-S3, I²C, UART, RS-485, Git</p>
          </div>
        </div>
        <figure className="photo-slot photo-pair" id="cbu-members">
          {/* Photos "cbu-members": IMG_0094.jpg and IMG_0146.jpg (Canon, November 9, 2026), resized to 1600x1067; originals in the private notes folder. */}
          <div className="photo-pair__grid">
            <img src={BASE + 'assets/photos/cbu-members-sign.jpg'} width="1600" height="1067" loading="lazy" decoding="async" alt="The seven CBU Robotics leads in navy club shirts, sitting and standing along a wooden bench in front of a carved CBU wall sign." />
            <img src={BASE + 'assets/photos/cbu-members-lineup.jpg'} width="1600" height="1067" loading="lazy" decoding="async" alt="The seven CBU Robotics leads in navy club shirts, standing in a staggered line with arms crossed in front of a dotted world map wall." />
          </div>
          <figcaption className="figure__caption"><FigTag id="CBU1-03" /><FigTag id="CBU1-04" />CBU Robotics leads at California Baptist University, November 2026.</figcaption>
        </figure>
      </section>
      <ContactSection id="cbu-contact-title" num="02" next={{ to: '/ARC/', label: 'Next project: ARC →' }} />
    </>
  );
}
