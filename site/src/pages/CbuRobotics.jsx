import { Link } from 'react-router';
import { BASE } from '../routes.js';
import FigTag from '../components/FigTag.jsx';

export default function CbuRobotics() {
  return (
    <>
      <div className="page-header">
        <p><Link className="back-link" to="/#experience">← All experience</Link></p>
        <p className="eyebrow">Experience</p>
        <div className="cbu-hero-logo"><img src={BASE + 'assets/photos/cbu1-logo-white-lg.png'} width="1600" height="460" decoding="async" fetchPriority="high" alt="CBU1" /></div>
        <h1>VEX U Robotics</h1>
        <p className="page-header__meta">California Baptist University</p>
        <p className="page-header__meta page-header__roles">Vice President, CBU Robotics{'\u00a0'}· Software Engineer, CBU1</p>
        <p className="page-header__summary">This page covers two roles in CBU Robotics at California Baptist University: Vice President since October 2026, and software engineer for CBU1, the VEX U team, since September 2025, with drivetrain and navigation software from fall 2025, then ARC sensor firmware from August 2026.</p>
      </div>
      <section className="section case-study section--page" aria-labelledby="role-title">
        <figure className="photo-slot photo-slot--21x9" id="cbu-team">
          {/* Photo "cbu-team" (2026, St. Louis): 21:9 crop (2000x857) of Ben's Team-Photo-At-Worlds.jpg; the 15 MB original is kept outside the build, in the private notes folder. */}
          <img src={BASE + 'assets/photos/cbu-team.jpg'} width="2000" height="857" loading="lazy" decoding="async" alt="Members of the CBU1 VEX U team posed in team polos at the 2026 VEX Robotics World Championship in St. Louis, with two of the team robots held up in the front row." />
          <figcaption className="figure__caption"><FigTag id="CBU1-01" />Members of the CBU1 VEX U team at the 2026 VEX Robotics World Championship in St. Louis.</figcaption>
        </figure>
        <h2 id="role-title" className="section__title"><span aria-hidden="true">01 / </span>Roles</h2>
        <div className="role-section" id="vice-president">
          <h3>Vice President</h3>
          <p className="meta">Since <time dateTime="2026-10">October 2026</time></p>
          <ul>
            <li>Coordinating engineering milestones across discipline-specific teams, helping engineers meet deadlines and preventing critical-path issues.</li>
            <li>Supporting the planning of events, competitions and preparation for VEX U Worlds.</li>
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
          <p>C++ development for the competition robots on PROS and for ARC on ESP-IDF. Focus has progressed from robot control to communication between sensors, the custom team board and the V5 Brain.</p>
          <h4>Drivetrain and navigation, fall 2025</h4>
          <ul>
            <li>Contributed to prototype logic for the CBU Robotics drivetrain, using Pure Pursuit and PID-based motor control for path following, which set up future implementations that follow predefined Catmull-Rom splines and Bézier curves.</li>
          </ul>
          <h4>ARC sensor firmware, from August 2026</h4>
          <ul>
            <li>Engineering embedded software in C++ for sensor data collection on ESP32 microcontrollers, focused on interfaces for optical, encoder and color sensors that let robotics teams use non-VEX sensors with the V5 Brain.</li>
            <li>ARC (ARSENAL Runtime Code), the firmware for the ESP32-S3 board designed by the CBU electronics team, is a solo project with one author.</li>
            <li>Collaborating with electrical and computer engineers to develop code interfaces to board hardware, such as multiplexers, sensors and lighting, before building abstraction layers for high-level use.</li>
            <li>The RS-485 protocol was co-designed with the teammate who writes the V5 Brain software.</li>
            <li>Bench results, the packet format and the data path are on the <Link to="/ARC/">ARC overview</Link>.</li>
          </ul>
          <p><strong>Tools:</strong> C++, PROS, ESP-IDF, FreeRTOS, PlatformIO, ESP32-S3, I²C, UART, RS-485, Git</p>
        </div>
        <figure className="photo-slot photo-pair" id="cbu-members">
          {/* Photos "cbu-members": IMG_0094.jpg and IMG_0146.jpg (Canon, November 9, 2026), resized to 1600x1067; originals in the private notes folder. */}
          <div className="photo-pair__grid">
            <img src={BASE + 'assets/photos/cbu-members-sign.jpg'} width="1600" height="1067" loading="lazy" decoding="async" alt="The seven CBU Robotics leads in navy club shirts, sitting and standing along a wooden bench in front of a carved CBU wall sign." />
            <img src={BASE + 'assets/photos/cbu-members-lineup.jpg'} width="1600" height="1067" loading="lazy" decoding="async" alt="The seven CBU Robotics leads in navy club shirts, standing in a staggered line with arms crossed in front of a dotted world map wall." />
          </div>
          <figcaption className="figure__caption"><FigTag id="CBU1-03" /><FigTag id="CBU1-04" />CBU Robotics leads at California Baptist University, November 2026.</figcaption>
        </figure>
        <p className="next-project"><Link to="/ARC/">Next project: ARC →</Link></p>
      </section>
    </>
  );
}
