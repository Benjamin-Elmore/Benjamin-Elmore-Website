import { Link } from 'react-router';
import ReadingAids from '../components/ReadingAids.jsx';
import ContactSection from '../components/ContactSection.jsx';
import { Words, wordCount, turns, SMALL_STEP } from '../components/HeroWords.jsx';

const TITLE = 'In-N-Out Burger';
const BACK = '← All experience';
const EYEBROW = 'Experience';
const META = 'Associate · Since May 2024';
const [BACK_START, EYEBROW_START, META_START] = turns(wordCount(TITLE), BACK, EYEBROW, META);

export default function InNOut() {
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
      <section className="section case-study section--page page-wide" aria-labelledby="innout-title">
        <h2 id="innout-title" className="section__title"><span aria-hidden="true">01 / </span>Role</h2>
        <p className="arc-summary section-lead">The Associate role covers customer service, order accuracy and store tasks to company standards.</p>
        <ul className="wide-list">
          <li>Handling cash transactions and verifying payments for accuracy.</li>
          <li>Taking customer orders and confirming details, asking clarifying questions to keep orders accurate.</li>
          <li>Prioritizing customer service, food preparation and store tasks during busy shifts.</li>
          <li>Preparing ingredients based on customer volume and available stock.</li>
        </ul>
      </section>
      <ContactSection id="innout-contact-title" num="02" />
    </>
  );
}
