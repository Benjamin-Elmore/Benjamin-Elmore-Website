import { Link } from 'react-router';
import { BASE } from '../routes.js';
import SlideList from '../components/SlideList.jsx';
import ResumeLink, { HAS_RESUME } from '../components/ResumeLink.jsx';

// HOME-1: the intro line under the profile photo, shown as static text (TypeLine.jsx is kept but unused).
const INTRO = "I'm a computer science student at California Baptist University and Vice President of CBU Robotics. Right now I'm working on ARC, the C++ firmware for the ARSENAL, a custom ESP32-S3 sensor board for the CBU1 VEX U team.";

// Subset of the Technical skills section below.
const KEYWORDS = ['C/C++', 'FreeRTOS', 'ESP-IDF', 'I²C', 'RS-485', 'Python', 'TensorFlow', 'Linux'];

// Hover backgrounds on the Selected work and Experience rows (pointer devices only, see "Hover backgrounds" in
// site.css): the row image fills the row behind its text, blurred and dimmed. label = small credit line;
// veil = overlay opacity, measured per image so muted text stays at 4.5:1 or better.
// blur = optional blur radius; the ARC code render is text-on-text behind the row, so it gets a heavier blur and veil.
const ARC_PREVIEW = { src: 'assets/photos/arc-sensor-example-code.jpg', label: 'ARC TMP117 sensor example · CPPDev b24ce84', veil: 0.45, blur: '4px' };
const MT_PREVIEW = { src: 'assets/photos/markettesting-lstm.jpg', label: 'MarketTesting LSTM layers · stock_model.py · main 79f6e12', veil: 0.3 };
const CODE_PREVIEW = { src: 'assets/photos/arc-lockguard-code.jpg', label: 'ARC lib/LockGuard.h · CPPDev 49d54a0', veil: 0.1 };
const FULL_TEAM_PREVIEW = { src: 'assets/photos/cbu-club-2026.jpg', label: 'CBU Robotics full team · November 2026', veil: 0.49, pos: 'center 20%' };
const TEAM_PREVIEW = { src: 'assets/photos/cbu-members-sign.jpg', label: 'CBU Robotics leads · November 2026', veil: 0.59, pos: 'center 22%' };
// pos = object-position of the blurred image, so a row can show a chosen band of the photo (faces on the team photos).
const Preview = ({ src, label, veil, blur, pos }) => <span className="hover-preview" data-label={label} style={blur ? { '--veil': veil, '--blur': blur } : { '--veil': veil }} aria-hidden="true"><img src={BASE + src} alt="" loading="lazy" decoding="async" style={pos ? { objectPosition: pos } : undefined} /></span>;

export default function Home() {
  return (
    <>
      <section id="top" className="section section--intro" aria-labelledby="intro-title">
        <h1 id="intro-title" className="visually-hidden">Benjamin Elmore</h1>
        <p className="intro__role">Software Engineer <span aria-hidden="true">/</span> Computer Science Student</p>
        <div className="intro__head">
          <figure className="photo-slot intro__photo" id="profile">
            {/* Profile photo: an 800px square crop of Ben's Profile.jpg, metadata stripped. */}
            <img src={BASE + 'assets/photos/profile-square.jpg'} alt="Benjamin Elmore" width="800" height="800" />
          </figure>
          <ul className="intro__status" aria-label="At a glance">
            <li className="intro__status-lead">Vice President of CBU Robotics</li>
            <li><Link to="/ARC/">Building ARC: ESP32-S3 sensor firmware in C++ on FreeRTOS</Link></li>
            <li>B.S. Computer Science, expected May 2029</li>
            <li>GPA 4.00</li>
            <li>Seeking a Summer 2027 internship in embedded, autonomy or flight software</li>
            <li>U.S. citizen</li>
          </ul>
        </div>
        <p className="intro__lede">{INTRO}</p>
        <ul className="tag-list keyword-strip" aria-label="Core technologies">
          {KEYWORDS.map((k) => <li className="tag" key={k}>{k}</li>)}
        </ul>
      </section>
      <section id="featured" className="section section--featured" aria-labelledby="featured-title">
        <h2 id="featured-title" className="section__title"><span aria-hidden="true">01 / </span>Featured project</h2>
        <article className="featured">
          <figure className="featured__media">
            {/* ARC architecture diagram for this card (about 4:3), rendered with PlantUML (source ARC-runtime.puml, kept outside the repo). */}
            <a className="featured__zoom" href={BASE + 'assets/arc-runtime.svg'} target="_blank" rel="noopener" data-umami-event="arc-diagram-open"><img src={BASE + 'assets/arc-runtime.svg'} width="996" height="764" alt="ARC architecture diagram: on the ESP32-S3, startup code builds sensors from type presets; each sensor runs a FreeRTOS task that locks the I²C bus through LockGuard and reads through I2CBus and the I²C multiplexers; sensors implement an RS-485 interface and register with the RS485Comm task, which parses V5 Brain requests and replies with framed, checksummed packets of the latest readings." loading="lazy" decoding="async" /><span className="featured__zoom-hint">Open full size ↗</span></a>
          </figure>
          <div className="featured__body">
            <p className="featured__kicker">Embedded firmware · Sole author · CBU1 VEX U</p>
            <h3 className="featured__name"><Link to="/ARC/">ARC</Link></h3>
            <p className="featured__tagline">Firmware for the ARSENAL, a custom ESP32-S3 sensor board</p>
            <p className="featured__summary">ARC lets the CBU1 VEX U team use non-VEX I²C sensors with the V5 Brain. The C++ firmware reads the sensors in FreeRTOS tasks and serves the readings over RS-485.</p>
            <ul className="tag-list featured__tags" aria-label="ARC technologies">
              <li className="tag">C++</li>
              <li className="tag">ESP32-S3</li>
              <li className="tag">FreeRTOS</li>
              <li className="tag">I²C</li>
              <li className="tag">RS-485</li>
            </ul>
            <Link className="featured__cta" to="/ARC/">View the ARC project <span aria-hidden="true">→</span></Link>
          </div>
        </article>
      </section>
      <section id="experience" className="section section--experience" aria-labelledby="experience-title">
        <h2 id="experience-title" className="section__title"><span aria-hidden="true">02 / </span>Experience</h2>
        <SlideList className="exp-list">
          <li>
            <Link className="exp-row__link" to="/CBU-Robotics/#vice-president"><span className="exp-row__role">Vice President</span> <span className="exp-row__arrow" aria-hidden="true">→</span> <span className="exp-row__org">CBU Robotics</span> <span className="exp-row__dates">Since <time dateTime="2026-10">October 2026</time></span> <Preview {...TEAM_PREVIEW} /></Link>
            <details className="exp-details">
              <summary>Responsibilities</summary>
              <ul className="role__points">
                <li>Coordinating engineering milestones across discipline-specific teams, helping engineers meet deadlines and preventing critical-path issues.</li>
                <li>Supporting event and competition planning and preparation for VEX U Worlds.</li>
              </ul>
            </details>
          </li>
          <li>
            <Link className="exp-row__link" to="/CBU-Robotics/#software-engineer"><span className="exp-row__role">Software Engineer</span> <span className="exp-row__arrow" aria-hidden="true">→</span> <span className="exp-row__org">CBU1 VEX U Robotics</span> <span className="exp-row__dates">Since <time dateTime="2025-09">September 2025</time></span> <Preview {...CODE_PREVIEW} /></Link>
            {/* home-responsibilities */}
            <details className="exp-details">
              <summary>Responsibilities and projects</summary>
              <ul className="role__points">
                <li>Engineering embedded software in C++ for sensor data collection on ESP32 microcontrollers, focused on interfaces for optical, encoder and color sensors that let robotics teams use non-VEX sensors with the V5 Brain.</li>
                <li>Contributed to prototype logic for the CBU Robotics drivetrain, using Pure Pursuit and PID-based motor control for path following, laying groundwork for later routines that follow predefined Catmull-Rom splines and Bézier curves.</li>
                <li>Co-designed the RS-485 protocol that carries sensor readings to the VEX V5 Brain and implemented the ARC side.</li>
              </ul>
              <p>The <Link to="/CBU-Robotics/">CBU Robotics page</Link> has the full detail.</p>
            </details>
            {/* /home-responsibilities */}
          </li>
          <li><Link className="exp-row__link" to="/In-N-Out/"><span className="exp-row__role">Associate</span> <span className="exp-row__arrow" aria-hidden="true">→</span> <span className="exp-row__org">In-N-Out Burger</span> <span className="exp-row__dates">Since <time dateTime="2024-05">May 2024</time></span></Link></li>
          <li><Link className="exp-row__link" to="/LEGOLAND/"><span className="exp-row__role">Seasonal Lifeguard</span> <span className="exp-row__arrow" aria-hidden="true">→</span> <span className="exp-row__org">LEGOLAND California Resort</span> <span className="exp-row__dates"><time dateTime="2026-04">April</time> to <time dateTime="2026-08">August 2026</time></span></Link></li>
        </SlideList>
      </section>
      <section id="work" className="section section--work" aria-labelledby="work-title">
        <h2 id="work-title" className="section__title"><span aria-hidden="true">03 / </span>Selected work</h2>
        <SlideList className="work-list">
          <li><Link className="work-row" to="/ARC/"><span className="work-row__name">ARC</span> <span className="work-row__description">C++ firmware for the ARSENAL, the custom CBU1 ESP32-S3 sensor board, with FreeRTOS sensor tasks, shared I²C access and bench-tested data transfer to the V5 Brain.</span> <span className="work-row__facts"><img className="work-row__thumb" src={BASE + 'assets/arc-software-cppdev.svg'} width="96" height="60" alt="" loading="lazy" decoding="async" /><span className="work-row__stats"><span>115200 baud RS-485</span> <span>0 bad packets on the bench</span></span></span> <span className="work-row__arrow" aria-hidden="true">→</span> <Preview {...ARC_PREVIEW} /></Link></li>
          <li><Link className="work-row" to="/MarketTesting/"><span className="work-row__name">MarketTesting</span> <span className="work-row__description">Independent Python project: a data pipeline and LSTM training loop, packaged as an installable package with lint checks in CI.</span> <span className="work-row__facts"><img className="work-row__thumb" src={BASE + 'assets/photos/markettesting-table.jpg'} width="96" height="54" alt="" loading="lazy" decoding="async" /><span className="work-row__stats"><span>100-day windows</span> <span>12-stock run, November 8, 2026</span></span></span> <span className="work-row__arrow" aria-hidden="true">→</span> <Preview {...MT_PREVIEW} /></Link></li>
        </SlideList>
      </section>
      <section id="teams" className="section section--teams" aria-labelledby="teams-title">
        <h2 id="teams-title" className="section__title"><span aria-hidden="true">04 / </span>Teams</h2>
        <SlideList className="exp-list">
          <li><Link className="exp-row__link" to="/CBU-Robotics/"><span className="exp-row__role">CBU Robotics</span> <span className="exp-row__arrow" aria-hidden="true">→</span> <span className="exp-row__org">CBU1 VEX U team, California Baptist University</span> <span className="exp-row__dates">Since <time dateTime="2025-09">September 2025</time></span> <Preview {...FULL_TEAM_PREVIEW} /></Link></li>
        </SlideList>
      </section>
      <section id="skills" className="section section--skills" aria-labelledby="skills-title">
        <h2 id="skills-title" className="section__title"><span aria-hidden="true">05 / </span>Technical skills</h2>
        <div className="skill-groups">
          <div className="skill-group">
            <h3 id="skills-embedded" className="skill-group__title">Embedded</h3>
            <ul className="tag-list">
              <li className="tag">C/C++</li>
              <li className="tag">ESP-IDF</li>
              <li className="tag">FreeRTOS</li>
              <li className="tag">ESP32-S3</li>
              <li className="tag">PlatformIO</li>
              <li className="tag">I²C</li>
              <li className="tag">UART</li>
              <li className="tag">RS-485</li>
              <li className="tag">VEX V5/PROS</li>
            </ul>
          </div>
          <div className="skill-group">
            <h3 id="skills-software" className="skill-group__title">Software</h3>
            <ul className="tag-list">
              <li className="tag">Python</li>
              <li className="tag">Java</li>
              <li className="tag">TensorFlow</li>
              <li className="tag">pandas/NumPy</li>
              <li className="tag">MATLAB</li>
            </ul>
          </div>
          <div className="skill-group">
            <h3 id="skills-tools" className="skill-group__title">Tools</h3>
            <ul className="tag-list">
              <li className="tag">Git/GitHub</li>
              <li className="tag">GitHub Actions (CI)</li>
              <li className="tag">Linux (Ubuntu/Debian)</li>
              <li className="tag">Jira</li>
              <li className="tag">Arduino</li>
            </ul>
          </div>
        </div>
      </section>
      <section id="about" className="section section--num" aria-labelledby="about-title">
        <h2 id="about-title" className="section__title"><span aria-hidden="true">06 / </span>About</h2>
        <p className="section__lede">The focus is embedded systems and software that interfaces directly with physical hardware.</p>
        <p className="about__link"><Link to="/About/">Read the full bio and education →</Link></p>
      </section>
      <section id="contact" className="section section--num" aria-labelledby="contact-title">
        <h2 id="contact-title" className="section__title"><span aria-hidden="true">07 / </span>Contact</h2>
        <p className="section__lede contact__seeking">The current search is for a Summer 2027 internship in embedded, autonomy or flight software, especially in defense and aerospace. Status: U.S. citizen.</p>
        <p className="section__lede">Reach out by email or on LinkedIn.</p>
        <p className="contact__email">Email: <a href="mailto:benelmore6@gmail.com" data-umami-event="email-click">benelmore6@gmail.com</a></p>
        <ul className="link-list contact__links">
          <li><a href="https://www.linkedin.com/in/benjamin-n-elmore/" rel="noopener" data-umami-event="linkedin-click">LinkedIn</a></li>
          <li><a href="https://github.com/Benjamin-Elmore" rel="noopener" data-umami-event="github-click">GitHub</a></li>
          {HAS_RESUME && <li><ResumeLink>Résumé (PDF)</ResumeLink></li>}
        </ul>
      </section>
    </>
  );
}
