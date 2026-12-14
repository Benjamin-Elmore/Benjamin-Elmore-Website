import { useRef } from 'react';
import { Link } from 'react-router';
import { BASE } from '../routes.js';
import FigTag from '../components/FigTag.jsx';
import ReadingAids from '../components/ReadingAids.jsx';
import ContactSection from '../components/ContactSection.jsx';
import CodeCollage from '../components/CodeCollage.jsx';
import { Words, wordCount, turns, SMALL_STEP, useTitleSlide } from '../components/HeroWords.jsx';
import mtSnippets, { commit as mtCommit } from '../codeSnippets/markettesting.js';

const SECTIONS = [
  { id: 'mt-title', num: '01', label: 'Project' },
  { id: 'mt-contact-title', num: '02', label: 'Contact' },
];

const TITLE = 'MarketTesting';
const BACK = '← All work';
const EYEBROW = 'Project 02';
const META = 'Developed November 2025 to April 2026 · Demonstration run November 2026';
const [BACK_START, EYEBROW_START, META_START] = turns(wordCount(TITLE), BACK, EYEBROW, META);

export default function MarketTesting() {
  const heroRef = useRef(null);
  useTitleSlide(heroRef);
  return (
    <>
      <ReadingAids sections={SECTIONS} />
      <div className="page-header hero hero--code hero--fit hero--slide" ref={heroRef}>
        <CodeCollage snippets={mtSnippets} buttonClassName="hero__toggle" />
        <div className="hero__veil" aria-hidden="true" />
        <div className="hero__inner">
          <p><Link className="back-link back-link--words" to="/#work"><Words text={BACK} start={BACK_START} step={SMALL_STEP} joined /></Link></p>
          <p className="eyebrow eyebrow--words" style={{ '--i': EYEBROW_START }}><Words text={EYEBROW} start={EYEBROW_START} step={SMALL_STEP} /></p>
          <h1><Words text={TITLE} /></h1>
          <p className="page-header__meta"><Words text={META} start={META_START} step={SMALL_STEP} /></p>
          <p className="hero__credit">Background: code from MarketTesting at <code>main</code> {mtCommit}.</p>        </div>
      </div>
      <section className="section case-study page-wide" aria-labelledby="mt-title">
        <h2 id="mt-title" className="section__title"><span aria-hidden="true">01 / </span>Project</h2>
        <p className="arc-summary section-lead">MarketTesting is an independent machine learning project that covers the workflow from data to predictions: acquiring historical equity data, cleaning and scaling it, training an LSTM and recording its predictions in a structured table.</p>
        <div className="wide-grid wide-grid--blocks">
          <div>
            <figure className="photo-slot photo-slot--16x9" id="markettesting-table">
              <img src={BASE + 'assets/photos/markettesting-table.jpg'} width="3200" height="1800" alt="MarketTesting prediction table for AAPL: rows for day +1 to day +90 of predicted close, high, low, open and volume, in the column order of the model output." loading="lazy" decoding="async" />
              <figcaption className="figure__caption"><FigTag id="MT-02" />AAPL prediction table, 90-day forecast, from the November 8, 2026 training run. Model output only; not a validated trading result.*</figcaption>
            </figure>
            <p className="figure__caption figure__note" id="markettesting-table-note"><small>* Run conditions: a 12-stock subset, run through a local wrapper script on November 8, 2026, with code at <code>main</code> 79f6e12. The 90-day forecast uses a sliding window, with each prediction fed back as input.</small></p>
          </div>
          <div>
            <div className="case-study__block" id="mt-what">
              <h3>Overview</h3>
              <p>MarketTesting downloads daily price history for NASDAQ stocks with yfinance or reads it from a CSV, segments it into 100-day windows and trains a two-layer LSTM in TensorFlow to predict the open, high, low, close and volume for the next day. As a learning project, it makes no claims of predictive accuracy.</p>
            </div>
            <div className="case-study__block" id="mt-built">
              <h3>Key components</h3>
              <ul>
                <li><strong>Data pipeline.</strong> The pipeline loads data from yfinance or a CSV file, filters out missing or short datasets and skips tickers that exceed fixed price or scaling thresholds. Every stock is scaled with one shared scaler.</li>
                <li><strong>Model and training.</strong> The model is a Keras LSTM with dropout and early stopping, trained ticker by ticker. Training work included diagnosing a scaling defect that drove validation loss to NaN.</li>
                <li><strong>Prediction log and packaging.</strong> A DataLog class turns predictions into a day-by-day table. The project installs as a Python package and runs Pylint checks on GitHub Actions.</li>
              </ul>
              <ul className="tag-list">
                <li className="tag">Python</li>
                <li className="tag">pandas/NumPy</li>
                <li className="tag">TensorFlow</li>
                <li className="tag">yfinance</li>
              </ul>
            </div>
          </div>
        </div>
        <div className="wide-grid wide-grid--blocks">
          <div>
            <figure className="photo-slot photo-slot--16x9" id="markettesting-terminal">
              <img src={BASE + 'assets/photos/markettesting-terminal.jpg'} width="3200" height="1800" alt="Terminal output from a MarketTesting training run, one ticker at a time: per-epoch loss for MSFT, NVDA skipped with a scaled-data message, then AMD." loading="lazy" decoding="async" />
              <figcaption className="figure__caption"><FigTag id="MT-03" />Per-ticker training. MSFT shows four of 25 epochs, with validation loss rising from 0.0539 to 0.0641; NVDA is skipped with the message "Scaled data for NVDA is too large!!", and AMD training follows.</figcaption>
            </figure>
          </div>
          <div>
            <figure className="figure figure--diagram figure--narrow" id="markettesting-pipeline">
              <img src={BASE + 'assets/markettesting-pipeline.svg'} width="360" height="664" alt="Pipeline diagram, top to bottom: CSV or yfinance data, pandas and NumPy preprocessing, RobustScaler feature scaling, 100-day windows, LSTM, prediction table." loading="lazy" decoding="async" />
              <figcaption className="figure__caption"><FigTag id="MT-01" />End-to-end pipeline, from raw price data to the prediction table.</figcaption>
            </figure>
          </div>
        </div>
        <p className="case-study__repo">Code: <a href="https://github.com/Benjamin-Elmore/MarketTesting" rel="noopener" data-umami-event="repo-markettesting">Benjamin-Elmore/MarketTesting on GitHub</a>. This page describes the code at <code>main</code> 79f6e12.</p>
      </section>
      <ContactSection id="mt-contact-title" num="02" next={{ to: '/CBU-Robotics/', label: 'Next: CBU Robotics →' }} />
    </>
  );
}
