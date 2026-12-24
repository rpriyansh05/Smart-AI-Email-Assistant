import {
  ArrowForwardRounded,
  AutoAwesomeRounded,
  CodeRounded,
  EmailOutlined,
  MarkEmailReadRounded,
  ShieldOutlined,
  TuneRounded,
} from "@mui/icons-material";
import PublicFooter from "../components/PublicFooter.jsx";
import PublicHeader from "../components/PublicHeader.jsx";
import RouteLink from "../components/RouteLink.jsx";

function AboutPage({ navigate, darkMode, onThemeToggle }) {
  return (
    <div className={`public-page redesign-page about-page-wrapper${darkMode ? " public-page-dark" : ""}`}>
      <PublicHeader navigate={navigate} activePage="about" darkMode={darkMode} onThemeToggle={onThemeToggle} />
      <main className="about-page page-container">
        <header className="about-heading">
          <p className="about-eyebrow">PRODUCT INFORMATION</p>
          <h1>About Smart AI Email Assistant</h1>
          <p>A practical workspace for clearer professional communication, from first draft to final review.</p>
        </header>
        <div className="about-sections">
          <section className="about-section about-product">
            <span className="about-section-icon"><AutoAwesomeRounded /></span>
            <div><h2>About the Product</h2><p>Smart AI Email Assistant helps you create and refine professional email drafts. Provide the context, review and edit the generated text, then copy it when it is ready. Messages are drafts and are never sent automatically.</p></div>
          </section>
          <section className="about-section about-capabilities">
            <span className="about-section-icon"><MarkEmailReadRounded /></span>
            <div><h2>What You Can Do</h2><div className="about-capability-grid">
              <article><strong>AI Email Writer</strong><p>Draft replies to received email and choose a professional, casual, or friendly tone.</p></article>
              <article><strong>Job Seeker Studio</strong><p>Write outreach, application, referral, reply, and follow-up emails; analyze recruiter messages and review potential warning signs.</p></article>
              <article><strong>Recruiter Studio</strong><p>Prepare interview and assessment messages, candidate updates, offer communication, and onboarding notes.</p></article>
            </div></div>
          </section>
          <section className="about-section about-technology">
            <span className="about-section-icon"><CodeRounded /></span>
            <div><h2>Technology Behind the Product</h2><p>React and Vite power the frontend. A Java and Spring Boot backend securely connects requests to the Google Gemini API.</p><div className="about-tech-tags"><span>React</span><span>Vite</span><span>Java</span><span>Spring Boot</span><span>Google Gemini</span></div></div>
          </section>
          <section className="about-section about-creator">
            <span className="about-section-icon"><ShieldOutlined /></span>
            <div><h2>About the Creator</h2><p>Smart AI Email Assistant is built by <strong>Priyanshu Raj</strong> to make professional communication easier, faster, and more accessible through AI.</p></div>
          </section>
          <section className="about-section about-contact" id="contact">
            <span className="about-section-icon"><EmailOutlined /></span>
            <div><h2>Contact Information</h2><p>For questions or feedback, contact Priyanshu Raj:</p><a href="mailto:rpriyanshu1205@gmail.com">rpriyanshu1205@gmail.com</a></div>
          </section>
        </div>
      </main>
      <PublicFooter navigate={navigate} />
    </div>
  );
}

function PrivacyPage({ navigate, darkMode, onThemeToggle }) {
  return (
    <div className={`public-page info-page-wrapper${darkMode ? " public-page-dark" : ""}`}>
      <PublicHeader navigate={navigate} activePage="privacy" darkMode={darkMode} onThemeToggle={onThemeToggle} />
      <main className="info-page privacy-page page-container">
        <section className="info-hero">
          <p className="eyebrow"><span className="eyebrow-dot" /> PRIVACY INFORMATION</p>
          <h1>Your email text deserves a clear explanation.</h1>
          <p>
            This page describes how the current application processes text you submit to generate
            an email reply.
          </p>
          <p className="policy-updated">Applies to the current Smart AI Email Assistant web application.</p>
        </section>

        <section className="privacy-notice">
          <span className="privacy-notice-icon"><ShieldOutlined /></span>
          <p>
            <strong>Use care with sensitive content.</strong> Only submit information you are
            comfortable processing through this application and its configured AI provider.
          </p>
        </section>

        <div className="policy-sections">
          <section>
            <h2>Information you submit</h2>
            <p>
              When you generate a reply, the frontend sends the email content you entered and your
              selected tone to this project&apos;s Spring Boot backend.
            </p>
          </section>
          <section>
            <h2>How generation works</h2>
            <p>
              The backend forwards a generation request to the Google Gemini API and returns the
              generated reply to your browser. The Gemini API credential is configured on the
              backend; it is not included in the frontend request.
            </p>
          </section>
          <section>
            <h2>Storage and provider handling</h2>
            <p>
              This application does not provide account controls, request history, or user-facing
              data deletion settings. This page does not make claims about Google&apos;s data
              retention or handling, nor does it claim certifications or guarantees that have not
              been implemented.
            </p>
          </section>
          <section>
            <h2>Practical guidance</h2>
            <p>
              Review generated content before using it. Avoid entering passwords, financial
              details, confidential business information, or other sensitive personal data unless
              you have confirmed that its use is appropriate for your situation.
            </p>
          </section>
        </div>

        <div className="privacy-actions">
          <RouteLink to="/app" navigate={navigate} className="button button-primary">
            Open the email writer <ArrowForwardRounded />
          </RouteLink>
          <span>Questions? <RouteLink to="/about#contact" navigate={navigate}>See contact information</RouteLink></span>
        </div>
      </main>
      <PublicFooter navigate={navigate} />
    </div>
  );
}

function NotFoundPage({ navigate, darkMode, onThemeToggle }) {
  return (
    <div className={`public-page info-page-wrapper${darkMode ? " public-page-dark" : ""}`}>
      <PublicHeader navigate={navigate} darkMode={darkMode} onThemeToggle={onThemeToggle} />
      <main className="not-found-page page-container">
        <span className="not-found-icon"><AutoAwesomeRounded /></span>
        <p className="eyebrow">PAGE NOT FOUND</p>
        <h1>That page isn&apos;t here.</h1>
        <p>Try the home page or open the email writing workspace.</p>
        <div className="hero-actions">
          <RouteLink to="/" navigate={navigate} className="button button-outline">Go home</RouteLink>
          <RouteLink to="/app" navigate={navigate} className="button button-primary">Open the app <ArrowForwardRounded /></RouteLink>
        </div>
      </main>
      <PublicFooter navigate={navigate} />
    </div>
  );
}

function InfoPage({ page, navigate, darkMode, onThemeToggle }) {
  if (page === "about") {
    return <AboutPage navigate={navigate} darkMode={darkMode} onThemeToggle={onThemeToggle} />;
  }
  if (page === "privacy") {
    return <PrivacyPage navigate={navigate} darkMode={darkMode} onThemeToggle={onThemeToggle} />;
  }
  return <NotFoundPage navigate={navigate} darkMode={darkMode} onThemeToggle={onThemeToggle} />;
}

export default InfoPage;
