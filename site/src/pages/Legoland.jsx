import { Link } from 'react-router';
import ReadingAids from '../components/ReadingAids.jsx';
import ContactSection from '../components/ContactSection.jsx';
import { Words, wordCount, turns, SMALL_STEP } from '../components/HeroWords.jsx';

const TITLE = 'LEGOLAND California Resort';
const BACK = '← All experience';
const EYEBROW = 'Experience';
const META = 'Seasonal Lifeguard · April to August 2026';
const [BACK_START, EYEBROW_START, META_START] = turns(wordCount(TITLE), BACK, EYEBROW, META);

export default function Legoland() {
  return (
    <>
      <ReadingAids />
      <div className="page-header hero hero--plain hero--fit">
        <div className="hero__inner">
          <p><Link className="back-link back-link--words" to="/#experience"><Words text={BACK} start={BACK_START} step={SMALL_STEP} joined /></Link></p>
          <p className="eyebrow eyebrow--words" style={{ '--i': EYEBROW_START }}><Words text={EYEBROW} start={EYEBROW_START} step={SMALL_STEP} /></p>
          <h1><Words text={TITLE} /></h1>
          <p className="page-header__meta"><Words text={META} start={META_START} step={SMALL_STEP} /></p>
        </div>
      </div>
      <section className="section case-study section--page page-wide" aria-labelledby="legoland-title">
        <h2 id="legoland-title" className="section__title"><span aria-hidden="true">01 / </span>Responsibilities</h2>
        <p className="arc-summary section-lead">The role combined emergency response training with guest assistance.</p>
        <ul className="wide-list">
          <li>Practiced coordinated emergency response with fellow lifeguards during training scenarios.</li>
          <li>Helped guests with injuries and park questions, directing them to the appropriate support.</li>
        </ul>
      </section>
      <ContactSection id="legoland-contact-title" num="02" />
    </>
  );
}
