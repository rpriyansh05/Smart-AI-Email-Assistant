import { createElement } from "react";
import {
  ArrowForwardRounded,
  AutoAwesomeRounded,
  BoltRounded,
  CheckRounded,
  EditNoteRounded,
  MarkEmailReadRounded,
  TuneRounded,
} from "@mui/icons-material";
import Brand from "../components/Brand.jsx";
import PublicFooter from "../components/PublicFooter.jsx";
import PublicHeader from "../components/PublicHeader.jsx";
import RouteLink from "../components/RouteLink.jsx";

const features = [
  {
    icon: MarkEmailReadRounded,
    title: "AI email replies",
    description: "Turn an incoming message into a thoughtful first draft, ready for your review.",
  },
  {
    icon: EditNoteRounded,
    title: "A clearer first draft",
    description: "Move past the blank page with concise language that stays focused on the point.",
  },
  {
    icon: TuneRounded,
    title: "Tone control",
    description: "Choose a professional, casual, or friendly tone to suit the conversation.",
  },
  {
    icon: BoltRounded,
    title: "Less time composing",
    description: "Start with a useful draft instead of writing every reply from scratch.",
  },
];

const steps = [
  {
    number: "01",
    icon: MarkEmailReadRounded,
    title: "Paste the email",
    description: "Add the message you want to reply to in the writing workspace.",
  },
  {
    number: "02",
    icon: TuneRounded,
    title: "Choose your tone",
    description: "Select a tone that fits the person and the conversation.",
  },
  {
    number: "03",
    icon: AutoAwesomeRounded,
    title: "Generate a draft",
    description: "Review the AI-written reply, then copy and personalize it before sending.",
  },
];

function ProductPreview() {
  return (
    <div className="hero-visual" aria-label="Illustrative product preview with sample email content">
      <div className="visual-orbit orbit-one" />
      <div className="visual-orbit orbit-two" />
      <div className="product-window">
        <div className="preview-window-bar">
          <div className="window-dots" aria-hidden="true"><i /><i /><i /></div>
          <span className="preview-window-title">Smart AI Email Assistant</span>
          <span className="preview-label">Sample preview</span>
        </div>
        <div className="preview-workspace">
          <div className="preview-panel">
            <div className="preview-panel-heading">
              <span className="preview-icon"><MarkEmailReadRounded /></span>
              <span><strong>Original email</strong><small>Message to reply to</small></span>
            </div>
            <p className="preview-email">
              Hi Taylor, thanks for sharing the updated schedule. Does Friday at 11 AM work for you?
            </p>
            <div className="preview-tone">
              <span>Tone</span><strong>Professional <span aria-hidden="true">⌄</span></strong>
            </div>
          </div>
          <div className="preview-action" aria-hidden="true"><ArrowForwardRounded /></div>
          <div className="preview-panel preview-reply-panel">
            <div className="preview-panel-heading">
              <span className="preview-icon preview-icon-accent"><AutoAwesomeRounded /></span>
              <span><strong>Your reply</strong><small>AI-generated draft</small></span>
              <span className="draft-status"><i /> Draft</span>
            </div>
            <p className="preview-reply">
              Hi Jordan,<br /><br />
              Friday at 11 AM works well for me. Please send over the meeting link when you have a chance.<br /><br />
              Best,<br />Taylor
            </p>
            <div className="preview-reply-footer"><span><CheckRounded /> Ready to review</span><span>Sample text</span></div>
          </div>
        </div>
      </div>
      <div className="floating-note">
        <span className="floating-note-icon"><AutoAwesomeRounded /></span>
        <span><strong>Made for your voice</strong><small>Choose the tone that fits</small></span>
      </div>
    </div>
  );
}

function LandingPage({ navigate }) {
  return (
    <div className="public-page landing-page">
      <PublicHeader navigate={navigate} />
      <main>
        <section className="hero-section page-container">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> A thoughtful way to write</p>
            <h1>Write Better Emails.<br /><span>In Less Time.</span></h1>
            <p className="hero-description">
              Your AI-powered email writing companion. Generate professional replies, improve your
              writing, and communicate with confidence.
            </p>
            <div className="hero-actions">
              <RouteLink to="/app" navigate={navigate} className="button button-primary button-large">
                Try It Free <ArrowForwardRounded />
              </RouteLink>
              <RouteLink to="/#how-it-works" navigate={navigate} className="button button-quiet button-large">
                See How It Works
              </RouteLink>
            </div>
            <div className="hero-footnote">
              <span className="footnote-sparkle"><AutoAwesomeRounded /></span>
              <span>Start with a draft. Make it yours.</span>
            </div>
          </div>
          <ProductPreview />
        </section>

        <section className="features-section section-pad" id="features">
          <div className="page-container">
            <div className="section-heading">
              <p className="eyebrow">A BETTER WAY TO REPLY</p>
              <h2>Thoughtful writing, made simpler.</h2>
              <p>Helpful tools for the everyday messages that deserve a considered response.</p>
            </div>
            <div className="feature-grid">
              {features.map(({ icon, title, description }, index) => (
                <article className="feature-card" key={title}>
                  <span className={`feature-icon feature-icon-${index + 1}`}>{createElement(icon)}</span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <span className="feature-card-index">0{index + 1}</span>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="steps-section section-pad" id="how-it-works">
          <div className="page-container">
            <div className="section-heading">
              <p className="eyebrow">HOW IT WORKS</p>
              <h2>From inbox to a polished draft.</h2>
              <p>Three simple steps. You stay in control of what gets sent.</p>
            </div>
            <div className="steps-grid">
              {steps.map(({ number, icon, title, description }) => (
                <article className="step-card" key={number}>
                  <div className="step-topline"><span>{number}</span>{createElement(icon)}</div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="product-section section-pad">
          <div className="page-container product-section-inner">
            <div className="product-section-copy">
              <p className="eyebrow">YOUR WRITING SPACE</p>
              <h2>A calm place to find the right words.</h2>
              <p>
                Keep the original message and your reply side by side. Pick a tone, generate a
                draft, then copy and personalize it before it leaves your hands.
              </p>
              <ul className="product-points">
                <li><CheckRounded /> Readable reply drafts</li>
                <li><CheckRounded /> Progressive text while a reply generates</li>
                <li><CheckRounded /> Copy when you are ready</li>
              </ul>
              <RouteLink to="/app" navigate={navigate} className="text-link">
                Open the writing workspace <ArrowForwardRounded />
              </RouteLink>
            </div>
            <div className="workspace-preview" aria-label="Illustrative application workspace preview">
              <div className="workspace-preview-top">
                <Brand navigate={navigate} compact />
                <span className="preview-label">Sample workspace</span>
              </div>
              <div className="workspace-preview-title"><span>AI Email Assistant</span><small>Write a reply with a little help.</small></div>
              <div className="workspace-preview-columns">
                <div className="workspace-preview-box">
                  <span className="preview-mini-label">ORIGINAL EMAIL</span>
                  <div className="preview-lines"><i /><i /><i className="line-short" /><i /></div>
                  <span className="preview-tone-chip">Professional <span>⌄</span></span>
                </div>
                <div className="workspace-preview-box preview-output-box">
                  <span className="preview-mini-label"><AutoAwesomeRounded /> REPLY DRAFT</span>
                  <div className="preview-lines"><i /><i /><i /><i className="line-medium" /><i /></div>
                  <span className="preview-output-chip"><CheckRounded /> Review before sending</span>
                </div>
              </div>
              <div className="workspace-preview-bottom">
                <span><span className="preview-live-dot" /> Drafting stays in your hands</span>
                <span className="preview-generate"><AutoAwesomeRounded /> Generate reply</span>
              </div>
            </div>
          </div>
        </section>

        <section className="cta-section">
          <div className="page-container cta-card">
            <div className="cta-glow" aria-hidden="true" />
            <div className="cta-copy">
              <p className="eyebrow eyebrow-light">A CLEARER REPLY STARTS HERE</p>
              <h2>Ready to Write Smarter Emails?</h2>
              <p>Bring your next message. Leave with a draft that sounds right to you.</p>
            </div>
            <RouteLink to="/app" navigate={navigate} className="button button-light button-large">
              Start Writing <ArrowForwardRounded />
            </RouteLink>
          </div>
        </section>
      </main>
      <PublicFooter navigate={navigate} />
    </div>
  );
}

export default LandingPage;
