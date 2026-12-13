import { Link } from 'react-router';
import ReadingAids from '../components/ReadingAids.jsx';
import ContactSection from '../components/ContactSection.jsx';

export default function InNOut() {
  return (
    <>
      <ReadingAids />
      <div className="page-header hero hero--plain hero--fit">
        <div className="hero__inner">
          <p><Link className="back-link" to="/#experience">← All experience</Link></p>
          <p className="eyebrow">Experience</p>
          <h1>In-N-Out Burger</h1>
          <p className="page-header__meta">Associate · Since May 2024</p>
          <p className="page-header__summary">The Associate role covers customer service, order accuracy and store tasks to company standards.</p>
        </div>
      </div>
      <section className="section case-study section--page page-wide" aria-labelledby="innout-title">
        <h2 id="innout-title" className="section__title"><span aria-hidden="true">01 / </span>Role</h2>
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
