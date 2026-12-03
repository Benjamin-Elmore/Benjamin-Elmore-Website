import { Link } from 'react-router';

export default function InNOut() {
  return (
    <>
      <div className="page-header">
        <p><Link className="back-link" to="/#experience">← All experience</Link></p>
        <p className="eyebrow">Experience</p>
        <h1>In-N-Out Burger</h1>
        <p className="page-header__meta">Associate · Since May 2024</p>
        <p className="page-header__summary">The Associate role covers customer service, order accuracy and store tasks to company standards.</p>
      </div>
      <section className="section case-study section--page" aria-labelledby="innout-title">
        <h2 id="innout-title" className="visually-hidden">Role</h2>
        <ul>
          <li>Handling cash transactions and verifying payments for accuracy.</li>
          <li>Taking customer orders and confirming details, asking clarifying questions to keep orders accurate.</li>
          <li>Prioritizing customer service, food preparation and store tasks during busy shifts.</li>
          <li>Preparing ingredients based on customer volume and available stock.</li>
        </ul>
      </section>
    </>
  );
}
