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

function AboutPage({ navigate }) {
  return (
    <>
      <PublicHeader navigate={navigate} activePage="about" />
      <main className="info-page page-container">
        <section className="info-hero">
          <p className="eyebrow"><span className="eyebrow-dot" /> ABOUT THE PRODUCT</p>
          <h1>Email writing, with a thoughtful starting point.</h1>
          <p>
            Smart AI Email Assistant helps you draft replies to incoming messages. Choose a tone,
            review the generated text, and shape it into a message that feels right to send.
          </p>
          <RouteLink to="/app" navigate={navigate} className="button button-primary">
            Try the email writer <ArrowForwardRounded />
          </RouteLink>
        </section>

        <section className="info-content-grid">
          <article className="info-content-card">
            <span className="info-icon"><AutoAwesomeRounded /></span>
            <p className="eyebrow">WHAT IT DOES</p>
            <h2>A starting point for your reply.</h2>
            <p>
              Add the message you received, select a writing tone, and ask the assistant to create
              a reply draft. Review the text, then copy and personalize it before using.
            </p>
          </article>
          <article className="info-content-card">
            <span className="info-icon info-icon-lilac"><MarkEmailReadRounded /></span>
            <p className="eyebrow">WHY IT WAS BUILT</p>
            <h2>Make the blank page easier.</h2>
            <p>
              The project is designed to make routine email composition less of a starting-from-
              scratch task, while leaving the final wording and decision with the person writing.
            </p>
          </article>
        </section>

        <section className="info-capabilities">
          <div>
            <p className="eyebrow">CORE CAPABILITIES</p>
            <h2>Simple tools for a clearer message.</h2>
          </div>
          <div className="capability-list">
            <div><MarkEmailReadRounded /><span><strong>Reply generation</strong><small>Draft a response based on the message you provide.</small></span></div>
            <div><TuneRounded /><span><strong>Tone selection</strong><small>Choose professional, casual, or friendly wording.</small></span></div>
            <div><CodeRounded /><span><strong>Built with a focused stack</strong><small>React and Vite frontend, Spring Boot backend, Gemini API integration.</small></span></div>
          </div>
        </section>

        <section className="contact-note" id="contact">
          <span className="contact-icon"><EmailOutlined /></span>
          <div>
            <p className="eyebrow">CONTACT</p>
            <h2>Get in touch</h2>
            <p>No public contact address is configured for this project yet.</p>
          </div>
        </section>
      </main>
      <PublicFooter navigate={navigate} />
    </>
  );
}

function PrivacyPage({ navigate }) {
  return (
    <>
      <PublicHeader navigate={navigate} activePage="privacy" />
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
    </>
  );
}

function NotFoundPage({ navigate }) {
  return (
    <>
      <PublicHeader navigate={navigate} />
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
    </>
  );
}

function InfoPage({ page, navigate }) {
  if (page === "about") {
    return <AboutPage navigate={navigate} />;
  }
  if (page === "privacy") {
    return <PrivacyPage navigate={navigate} />;
  }
  return <NotFoundPage navigate={navigate} />;
}

export default InfoPage;
