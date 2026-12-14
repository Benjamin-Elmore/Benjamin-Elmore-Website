import { Link } from 'react-router';
import ReadingAids from '../components/ReadingAids.jsx';
import ContactSection from '../components/ContactSection.jsx';
import { Words, wordCount, turns, SMALL_STEP } from '../components/HeroWords.jsx';

const SECTIONS = [
  { id: 'bio-title', num: '01', label: 'Bio' },
  { id: 'education-title', num: '02', label: 'Education' },
  { id: 'about-contact-title', num: '03', label: 'Contact' },
];

const TITLE = 'About';
const BACK = '← Home';
const EYEBROW = 'Profile';
const [BACK_START, EYEBROW_START] = turns(wordCount(TITLE), BACK, EYEBROW);

export default function About() {
  return (
    <>
      <ReadingAids sections={SECTIONS} />
      <div className="page-header hero hero--plain hero--fit">
        <div className="hero__inner">
          <p><Link className="back-link back-link--words" to="/"><Words text={BACK} start={BACK_START} step={SMALL_STEP} joined /></Link></p>
          <p className="eyebrow eyebrow--words" style={{ '--i': EYEBROW_START }}><Words text={EYEBROW} start={EYEBROW_START} step={SMALL_STEP} /></p>
          <h1><Words text={TITLE} /></h1>
        </div>
      </div>
      <section className="section case-study section--page page-wide" aria-labelledby="bio-title">
        <h2 id="bio-title" className="section__title"><span aria-hidden="true">01 / </span>Bio</h2>
        <p>I am a computer science student at California Baptist University. Since September 2025, I have served as a software engineer on CBU1, the university VEX U robotics team, and since October 2026 as Vice President of CBU Robotics.</p>
        <p>Most of my work is in embedded C++. My current project is ARC, the firmware for the ARSENAL. The ARSENAL is a custom ESP32-S3 board that connects third-party I²C sensors to the VEX V5 platform, so future teams can add sensors without specialized embedded expertise. On my own, I built MarketTesting, a Python project that trains an LSTM on stock price history.</p>
        <p>I intend to pursue a career in embedded and machine learning software, with particular interest in the defense industry. As a leader, I try to serve the team by being present and helping team members directly.</p>
      </section>
      <section className="section case-study section--page page-wide" aria-labelledby="education-title">
        <h2 id="education-title" className="section__title"><span aria-hidden="true">02 / </span>Education</h2>
        <div className="edu">
          <h3 className="edu__school">California Baptist University</h3>
          <p className="edu__degree">B.S. Computer Science, Machine Learning and Artificial Intelligence concentration</p>
          <p className="edu__gpa">GPA <strong className="edu__gpa-value">4.00</strong></p>
          <p className="meta">Expected <time dateTime="2029-05">May 2029</time></p>
        </div>
      </section>
      <ContactSection id="about-contact-title" num="03" />
    </>
  );
}
