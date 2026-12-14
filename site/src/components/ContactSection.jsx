import { Link } from 'react-router';
import ResumeLink, { HAS_RESUME } from './ResumeLink.jsx';

// The numbered Contact section that closes each subpage (same content as the Home contact), with an optional
// "Next" link under it. id = the section-title id, num = its two-digit number.
export default function ContactSection({ id, num, next }) {
  return (
    <section className="section case-study page-wide" aria-labelledby={id}>
      <h2 id={id} className="section__title"><span aria-hidden="true">{num} / </span>Contact</h2>
      <p className="contact__email">Email: <a href="mailto:benelmore6@gmail.com" data-umami-event="email-click">benelmore6@gmail.com</a></p>
      <ul className="link-list contact__links">
        <li><a href="https://www.linkedin.com/in/benjamin-n-elmore/" rel="noopener" data-umami-event="linkedin-click">LinkedIn</a></li>
        <li><a href="https://github.com/Benjamin-Elmore" rel="noopener" data-umami-event="github-click">GitHub</a></li>
        {HAS_RESUME && <li><ResumeLink>Resume (PDF)</ResumeLink></li>}
      </ul>
      {next && <p className="next-project"><Link to={next.to}>{next.label}</Link></p>}
    </section>
  );
}
