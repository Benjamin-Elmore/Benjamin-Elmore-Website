import { Link } from 'react-router';
import ReadingAids from '../components/ReadingAids.jsx';
import ContactSection from '../components/ContactSection.jsx';

export default function Legoland() {
  return (
    <>
      <ReadingAids />
      <div className="page-header hero hero--plain hero--fit">
        <div className="hero__inner">
          <p><Link className="back-link" to="/#experience">← All experience</Link></p>
          <p className="eyebrow">Experience</p>
          <h1>LEGOLAND California Resort</h1>
          <p className="page-header__meta">Seasonal Lifeguard · April to August 2026</p>
          <p className="page-header__summary">The role combined emergency response training with guest assistance.</p>
        </div>
      </div>
      <section className="section case-study section--page page-wide" aria-labelledby="legoland-title">
        <h2 id="legoland-title" className="section__title"><span aria-hidden="true">01 / </span>Responsibilities</h2>
        <ul className="wide-list">
          <li>Practiced coordinated emergency response with fellow lifeguards during training scenarios.</li>
          <li>Helped guests with injuries and park questions, directing them to the appropriate support.</li>
        </ul>
      </section>
      <ContactSection id="legoland-contact-title" num="02" />
    </>
  );
}
