import { Link } from 'react-router';
import { BASE } from '../routes.js';
import BgVideo from '../components/BgVideo.jsx';
import SlideList from '../components/SlideList.jsx';
import ResumeLink, { HAS_RESUME } from '../components/ResumeLink.jsx';
import HeroShow from '../components/HeroShow.jsx';
import arcCommits from '../codeSnippets/arcCommits.js';

// Hero phrase: the big line over the header slideshow. Draft (Ben to replace).
const HERO_PHRASE = 'I write embedded C++ for robots.';

// Header slideshow: team photos, ARSENAL bench videos and the latest ARC commits (tools/commit_replay.py), in turn.
// The first slide must be a photo (it is the server-rendered header). ms = how long a photo or video stays.
const V = BASE + 'assets/videos/';
const P = BASE + 'assets/photos/';
const SLIDES = [
  { kind: 'photo', src: P + 'cbu-team.jpg', w: 2000, h: 857, pos: 'center 30%', caption: 'CBU1 at the 2026 VEX Robotics World Championship, St. Louis', ms: 6000 },
  { kind: 'commit' },
  { kind: 'video', sources: [{ src: V + 'arc-hero-loop.webm', type: 'video/webm' }, { src: V + 'arc-dual-otos-plugin-and-sensor-moves-web.mp4', type: 'video/mp4' }], poster: V + 'arc-hero-loop-poster.jpg', caption: 'ARC on the ARSENAL, bench-testing two optical sensors', ms: 7000 },
  { kind: 'photo', src: P + 'cbu-club-2026.jpg', w: 2000, h: 857, pos: 'center 25%', caption: 'The full CBU Robotics team, November 2026', ms: 6000 },
  { kind: 'commit' },
  { kind: 'video', sources: [{ src: V + 'arc-dual-otos-screen-closeup-web.mp4', type: 'video/mp4' }], poster: V + 'arc-dual-otos-screen-closeup-poster.jpg', caption: 'The V5 Brain test program reading sensors through ARC', ms: 8000 },
  { kind: 'photo', src: P + 'cbu-members-sign.jpg', w: 1600, h: 1067, pos: 'center 30%', caption: 'CBU Robotics leads, November 2026', ms: 6000 },
  { kind: 'commit' },
];

// HOME-1: the intro line under the profile photo, shown as static text (TypeLine.jsx is kept but unused).
const INTRO = "I'm a computer science student at California Baptist University and Vice President of CBU Robotics. Right now I'm working on ARC, the C++ firmware for the ARSENAL, a custom ESP32-S3 sensor board for the CBU1 VEX U team.";

// Core technologies shown under the intro.
const KEYWORDS = ['C/C++', 'FreeRTOS', 'ESP-IDF', 'I²C', 'RS-485', 'Python', 'TensorFlow', 'Linux'];

// Hover backgrounds on the Selected work and Experience rows (pointer devices only, see "Hover backgrounds" in
// site.css): the row image fills the row behind its text, blurred and dimmed. label = small credit line;
// veil = overlay opacity, measured per image so muted text stays at 4.5:1 or better.
// blur = optional blur radius; the ARC code render is text-on-text behind the row, so it gets a heavier blur and veil.
const ARC_PREVIEW = { src: 'assets/photos/arc-sensor-example-code.jpg', label: 'ARC TMP117 sensor example · CPPDev', veil: 0.45, blur: '4px' };
const MT_PREVIEW = { src: 'assets/photos/markettesting-lstm.jpg', label: 'MarketTesting LSTM layers · stock_model.py · main 79f6e12', veil: 0.3 };
const CODE_PREVIEW = { src: 'assets/photos/arc-lockguard-code.jpg', label: 'ARC lib/LockGuard.h · CPPDev', veil: 0.1 };
const TEAM_PREVIEW = { src: 'assets/photos/cbu-members-sign.jpg', label: 'CBU Robotics leads · November 2026', veil: 0.59, pos: 'center 22%' };
// pos = object-position of the blurred image, so a row can show a chosen band of the photo (faces on the team photos).
const Preview = ({ src, label, veil, blur, pos }) => <span className="hover-preview" data-label={label} style={blur ? { '--veil': veil, '--blur': blur } : { '--veil': veil }} aria-hidden="true"><img src={BASE + src} alt="" loading="lazy" decoding="async" style={pos ? { objectPosition: pos } : undefined} /></span>;

export default function Home() {
  return (
    <>
      <div id="top" className="page-header hero hero--home">
        <HeroShow slides={SLIDES} commits={arcCommits} buttonClassName="hero__toggle" />
        <div className="hero__veil" aria-hidden="true" />
        <div className="hero__inner">
          <h1>
            <span className="hero__name">Benjamin Elmore</span>
            <span className="hero__phrase">{HERO_PHRASE}</span>
          </h1>
          <p className="page-header__meta">Software Engineer <span aria-hidden="true">/</span> Computer Science Student</p>
        </div>
      </div>
      <section id="profile" className="section section--intro page-wide" aria-labelledby="profile-title">
        <h2 id="profile-title" className="section__title"><span aria-hidden="true">01 / </span>Profile</h2>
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
          <div className="intro__text">
            <p className="intro__lede">{INTRO}</p>
            <ul className="tag-list keyword-strip" aria-label="Core technologies">
              {KEYWORDS.map((k) => <li className="tag" key={k}>{k}</li>)}
            </ul>
          </div>
        </div>
      </section>
      <section id="featured" className="section section--featured" aria-labelledby="featured-title">
        <h2 id="featured-title" className="section__title"><span aria-hidden="true">02 / </span>Featured project</h2>
        <article className="featured">
          <div className="featured__media">
            <BgVideo className="featured__video" src={BASE + 'assets/videos/arc-dual-otos-screen-closeup-web.mp4'} poster={BASE + 'assets/videos/arc-dual-otos-screen-closeup-poster.jpg'} buttonClassName="featured__toggle" />
          </div>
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
        <h2 id="experience-title" className="section__title"><span aria-hidden="true">03 / </span>Experience</h2>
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
        <h2 id="work-title" className="section__title"><span aria-hidden="true">04 / </span>Selected work</h2>
        <SlideList className="work-list">
          <li><Link className="work-row" to="/ARC/"><span className="work-row__name">ARC</span> <span className="work-row__description">C++ firmware for the ARSENAL, the custom CBU1 ESP32-S3 sensor board, with FreeRTOS sensor tasks, shared I²C access and bench-tested data transfer to the V5 Brain.</span> <span className="work-row__facts"><img className="work-row__thumb" src={BASE + 'assets/arc-software-cppdev.svg'} width="96" height="60" alt="" loading="lazy" decoding="async" /><span className="work-row__stats"><span>Half-duplex RS-485</span> <span>Bench-tested with the V5 Brain</span></span></span> <span className="work-row__arrow" aria-hidden="true">→</span> <Preview {...ARC_PREVIEW} /></Link></li>
          <li><Link className="work-row" to="/MarketTesting/"><span className="work-row__name">MarketTesting</span> <span className="work-row__description">Independent Python project: a data pipeline and LSTM training loop, packaged as an installable package with lint checks in CI.</span> <span className="work-row__facts"><img className="work-row__thumb" src={BASE + 'assets/photos/markettesting-table.jpg'} width="96" height="54" alt="" loading="lazy" decoding="async" /><span className="work-row__stats"><span>100-day windows</span> <span>12-stock run, November 8, 2026</span></span></span> <span className="work-row__arrow" aria-hidden="true">→</span> <Preview {...MT_PREVIEW} /></Link></li>
        </SlideList>
      </section>
      <section id="contact" className="section section--num" aria-labelledby="contact-title">
        <h2 id="contact-title" className="section__title"><span aria-hidden="true">05 / </span>Contact</h2>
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
