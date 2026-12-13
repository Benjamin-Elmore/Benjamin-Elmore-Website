import { Link } from 'react-router';

export default function NotFound() {
  return (
    <div className="page-header hero hero--plain hero--fit">
      <div className="hero__inner">
        <p><Link className="back-link" to="/">← Home</Link></p>
        <h1>Page not found</h1>
        <p>No page exists at this address.</p>
        <ul className="link-list"><li><Link to="/">Home</Link></li><li><Link to="/ARC/">ARC</Link></li><li><Link to="/MarketTesting/">MarketTesting</Link></li><li><Link to="/CBU-Robotics/">CBU Robotics</Link></li><li><Link to="/About/">About</Link></li><li><Link to="/Gallery/">Gallery</Link></li></ul>
      </div>
    </div>
  );
}
