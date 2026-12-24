import { createElement } from "react";
import { AutoAwesomeRounded, ArrowForwardRounded, CheckRounded, MarkEmailReadRounded, WorkOutlineRounded, Groups2Rounded, ShieldOutlined } from "@mui/icons-material";
import Brand from "../components/Brand.jsx";
import PublicFooter from "../components/PublicFooter.jsx";
import PublicHeader from "../components/PublicHeader.jsx";
import RouteLink from "../components/RouteLink.jsx";

const workspaces = [
  { icon: MarkEmailReadRounded, eyebrow: "01 · EMAIL WORKSPACE", title: "AI Email Writer", description: "Paste a message, choose a professional, casual, or friendly tone, and get a reply draft you can review and copy.", tags: ["Reply drafts", "Tone selection", "Copy and edit"] },
  { icon: WorkOutlineRounded, eyebrow: "02 · JOB SEEKER STUDIO", title: "Move your search forward", description: "Prepare outreach, applications, and referral requests. Understand recruiter emails, write replies and follow-ups, and check for warning signs.", tags: ["Outreach", "Email analysis", "Safety review"] },
  { icon: Groups2Rounded, eyebrow: "03 · RECRUITER STUDIO", title: "Communicate at every step", description: "Draft interview and assessment invitations, reminders, candidate updates, rescheduling notes, offers, and onboarding messages.", tags: ["Interview flow", "Candidate updates", "Offer and joining"] },
];

const steps = [
  ["01", "Choose your task", "Open the email, job seeker, or recruiter workspace and choose a tool."],
  ["02", "Add the context", "Provide the message or details the draft needs. Optional fields stay optional."],
  ["03", "Review and make it yours", "Edit the result, copy it, and check names and details before you use it."],
];

function WorkspacePreview() {
  return <div className="redesign-preview" aria-label="Preview of the email writing workspace">
    <div className="redesign-preview-bar"><span className="redesign-lights"><i/><i/><i/></span><span>Smart AI Email Assistant <small>WORKSPACE PREVIEW</small></span><span className="redesign-preview-avatar">PR</span></div>
    <div className="redesign-preview-body"><aside><Brand compact withName/><span className="preview-nav-active"><MarkEmailReadRounded/> Email writer</span><span><WorkOutlineRounded/> Job seeker</span><span><Groups2Rounded/> Recruiter</span></aside>
      <div className="redesign-preview-content"><p className="redesign-preview-label">YOUR WRITING SPACE</p><h3>AI Email Assistant</h3><p className="redesign-preview-help">Write a reply with a little help. You stay in control.</p><div className="redesign-preview-columns"><div><b>Original email</b><small>Paste a message to reply to</small><div className="preview-sample-copy">Hi Taylor, thanks for sharing the updated schedule. Does Friday at 11 AM work for you?</div><span className="preview-select">Professional tone <span>⌄</span></span></div><div className="preview-draft"><b><AutoAwesomeRounded/> Your reply <em>DRAFT</em></b><small>Generated text is editable</small><div className="preview-skeleton"><i/><i/><i/><i/></div><span className="preview-copy">Copy reply</span></div></div><span className="redesign-preview-disclaimer"><ShieldOutlined/> Review and personalize every draft before using it.</span></div>
    </div>
  </div>;
}

function LandingPage({ navigate, darkMode, onThemeToggle }) {
  return <div className={`public-page redesign-page${darkMode ? " public-page-dark" : ""}`}>
    <PublicHeader navigate={navigate} darkMode={darkMode} onThemeToggle={onThemeToggle}/>
    <main>
      <section className="redesign-hero page-container"><div className="redesign-hero-copy"><p className="redesign-kicker"><span/> YOUR EMAIL PRODUCTIVITY WORKSPACE</p><h1>Write smarter emails.<br/><span>Communicate better.</span><br/>Get more done.</h1><p className="redesign-lede">Your AI-powered email workspace for professional replies, job applications, and recruiter communication.</p><div className="redesign-hero-actions"><RouteLink to="/app" navigate={navigate} className="button redesign-primary">Get started <ArrowForwardRounded/></RouteLink><RouteLink to="/#features" navigate={navigate} className="button redesign-secondary">Explore features</RouteLink></div><div className="redesign-note"><CheckRounded/> AI drafts you can review, edit, and copy. You stay in control.</div></div><WorkspacePreview/></section>
      <section className="redesign-section" id="features"><div className="page-container"><div className="redesign-section-head"><p className="redesign-kicker">THREE PURPOSEFUL WORKSPACES</p><h2>One place for the messages that move work forward.</h2><p>Choose the workspace that fits the conversation you need to have.</p></div><div className="redesign-workspaces">{workspaces.map(({icon, eyebrow, title, description, tags}, index)=><article className={`redesign-workspace-card card-tone-${index}`} key={title}><span className="redesign-feature-icon">{createElement(icon)}</span><p className="redesign-card-eyebrow">{eyebrow}</p><h3>{title}</h3><p className="redesign-card-copy">{description}</p><div className="redesign-tags">{tags.map(tag=><span key={tag}>{tag}</span>)}</div><RouteLink to="/app" navigate={navigate} className="redesign-card-link">Open workspace <ArrowForwardRounded/></RouteLink></article>)}</div></div></section>
      <section className="redesign-how" id="how-it-works"><div className="page-container"><div className="redesign-section-head"><p className="redesign-kicker">HOW IT WORKS</p><h2>From task to thoughtful draft.</h2><p>A simple workflow that keeps the final decision with you.</p></div><div className="redesign-steps">{steps.map(([num,title,copy])=><article key={num}><span>{num}</span><h3>{title}</h3><p>{copy}</p></article>)}</div></div></section>
      <section className="redesign-showcase"><div className="page-container redesign-showcase-inner"><div><p className="redesign-kicker">A WORKSPACE BUILT AROUND YOUR TASK</p><h2>Keep the context close.<br/>Keep the final say.</h2><p>Each tool gives you a clear place to enter the context and review an editable result. Generated messages are drafts; nothing is sent automatically.</p><ul><li><CheckRounded/> Clear input fields for each workflow</li><li><CheckRounded/> Editable previews and copy controls</li><li><CheckRounded/> AI generation through the configured backend</li></ul><RouteLink to="/app" navigate={navigate} className="redesign-text-link">Explore the workspace <ArrowForwardRounded/></RouteLink></div><WorkspacePreview/></div></section>
      <section className="redesign-creator" id="contact"><div className="page-container redesign-creator-inner"><div className="creator-monogram">PR</div><div><p className="redesign-kicker">ABOUT THE CREATOR</p><h2>Built by Priyanshu Raj</h2><p>Smart AI Email Assistant is designed to make professional communication easier, faster, and more accessible through AI.</p><a className="creator-email" href="mailto:rpriyanshu1205@gmail.com">rpriyanshu1205@gmail.com <ArrowForwardRounded/></a></div></div></section>
    </main>
    <PublicFooter navigate={navigate}/>
  </div>;
}

export default LandingPage;
