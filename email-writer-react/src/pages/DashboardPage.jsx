import { useEffect, useRef, useState } from "react";
import {
  ArrowForwardRounded,
  AutoAwesomeRounded,
  DashboardRounded,
  Groups2Rounded,
  CheckRounded,
  ContentCopyRounded,
  DarkModeOutlined,
  DeleteOutlineRounded,
  EditNoteRounded,
  LightModeOutlined,
  MailOutlineRounded,
  WorkOutlineRounded,
  MenuRounded,
  CloseRounded,
} from "@mui/icons-material";
import Brand from "../components/Brand.jsx";
import RouteLink from "../components/RouteLink.jsx";
import ProductivityStudio from "./ProductivityStudio.jsx";

async function getErrorMessage(response) {
  const body = await response.text();
  if (!body) {
    return `Email service returned HTTP ${response.status}.`;
  }

  if (response.headers.get("content-type")?.includes("text/event-stream")) {
    const data = body
      .split(/\r?\n/)
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).replace(/^ /, ""))
      .join("\n");
    return data || `Email service returned HTTP ${response.status}.`;
  }

  try {
    const payload = JSON.parse(body);
    return payload?.error || payload?.message || `Email service returned HTTP ${response.status}.`;
  } catch {
    return body || `Email service returned HTTP ${response.status}.`;
  }
}

function parseServerEvent(eventText, onText) {
  let eventType = "message";
  const dataLines = [];

  for (const line of eventText.split(/\r?\n/)) {
    if (line.startsWith("event:")) {
      eventType = line.slice(6).trim();
    } else if (line.startsWith("data:")) {
      dataLines.push(line.slice(5).replace(/^ /, ""));
    }
  }

  const data = dataLines.join("\n");
  if (eventType === "error") {
    throw new Error(data || "Email generation failed. Please try again.");
  }
  if ((eventType === "token" || eventType === "message") && data) {
    onText(data);
  }
}

function DashboardPage({ navigate }) {
  const [emailContent, setEmailContent] = useState("");
  const [tone, setTone] = useState("");
  const [generatedReply, setGeneratedReply] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [copyMessage, setCopyMessage] = useState("");
  const [darkMode, setDarkMode] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [workspace, setWorkspace] = useState("overview");
  const abortControllerRef = useRef(null);
  const cancelRequestedRef = useRef(false);

  useEffect(() => () => abortControllerRef.current?.abort(), []);

  const handleClear = () => {
    if (loading) {
      return;
    }
    setEmailContent("");
    setGeneratedReply("");
    setError("");
    setStatusMessage("");
    setCopyMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (abortControllerRef.current || !emailContent.trim()) {
      return;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    cancelRequestedRef.current = false;
    const requestStartedAt = performance.now();
    let firstTextAt = null;
    let timedOut = false;
    const timeoutId = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 90_000);

    setLoading(true);
    setError("");
    setStatusMessage("");
    setCopyMessage("");
    setGeneratedReply("");

    try {
      const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
      const response = await fetch(`${apiBaseUrl}/api/email/generate/stream`, {
        method: "POST",
        headers: {
          Accept: "text/event-stream",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ emailContent, tone }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }
      if (!response.headers.get("content-type")?.includes("text/event-stream") || !response.body) {
        throw new Error("Email service did not return a streaming response.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let accumulatedText = "";
      const appendText = (chunk) => {
        if (firstTextAt === null) {
          firstTextAt = performance.now();
        }
        accumulatedText += chunk;
        setGeneratedReply(accumulatedText);
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split(/\r?\n\r?\n/);
        buffer = events.pop() ?? "";
        events.forEach((eventText) => parseServerEvent(eventText, appendText));
      }

      buffer += decoder.decode();
      if (buffer.trim()) {
        throw new Error("The response stream ended unexpectedly. Any partial draft is still available.");
      }
      if (!accumulatedText.trim()) {
        throw new Error("Gemini returned no email text. Please try again.");
      }

      const totalMs = Math.round(performance.now() - requestStartedAt);
      const firstTextMs = Math.round(firstTextAt - requestStartedAt);
      console.info(`[email-generation] firstTextMs=${firstTextMs} totalMs=${totalMs}`);
      setStatusMessage("Draft ready. Review and personalize it before sending.");
    } catch (requestError) {
      if (requestError.name === "AbortError") {
        if (timedOut) {
          setError("Generation timed out. Any partial draft is still available.");
        } else if (cancelRequestedRef.current) {
          setStatusMessage("Generation stopped. Any partial draft is still available.");
        }
      } else {
        console.warn(
          `[email-generation] failed after ${Math.round(performance.now() - requestStartedAt)} ms`
        );
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Could not reach the email service. Please try again."
        );
      }
    } finally {
      window.clearTimeout(timeoutId);
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (abortControllerRef.current) {
      cancelRequestedRef.current = true;
      abortControllerRef.current.abort();
    }
  };

  const handleCopy = async () => {
    if (!generatedReply.trim()) {
      return;
    }
    try {
      await navigator.clipboard.writeText(generatedReply);
      setCopyMessage("Copied to clipboard.");
    } catch {
      setCopyMessage("Clipboard access is unavailable in this browser.");
    }
  };

  const closeMobileNav = () => setMobileNavOpen(false);

  return (
    <div className={`app-shell${darkMode ? " app-shell-dark" : ""}`}>
      {mobileNavOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close navigation"
          onClick={closeMobileNav}
        />
      )}
      <aside className={`app-sidebar${mobileNavOpen ? " app-sidebar-open" : ""}`}>
        <div className="sidebar-brand-row">
          <Brand navigate={navigate} inverse />
          <button
            type="button"
            className="icon-button sidebar-close"
            aria-label="Close navigation"
            onClick={closeMobileNav}
          >
            <CloseRounded />
          </button>
        </div>
        <button
          type="button"
          className="new-reply-button"
          onClick={() => {
            handleClear();
            setWorkspace("email");
            closeMobileNav();
          }}
          disabled={loading}
        >
          <span className="new-reply-plus">+</span> New Reply
        </button>
        <nav className="sidebar-nav" aria-label="Application navigation">
          <p className="sidebar-section-label">WORKSPACE</p>
          <button type="button" className={`sidebar-nav-item${workspace === "overview" ? " sidebar-nav-active" : ""}`} onClick={() => { setWorkspace("overview"); closeMobileNav(); }}>
            <DashboardRounded /> <span>Overview</span>
          </button>
          <button
            type="button"
            className={`sidebar-nav-item${workspace === "email" ? " sidebar-nav-active" : ""}`}
            onClick={() => {
              setWorkspace("email");
              document.getElementById("composer")?.scrollIntoView({ behavior: "smooth" });
              closeMobileNav();
            }}
          >
            <MailOutlineRounded /> <span>AI Email Writer</span>
          </button>
          <button type="button" className={`sidebar-nav-item${workspace === "seeker" ? " sidebar-nav-active" : ""}`} onClick={() => { setWorkspace("seeker"); closeMobileNav(); }}>
            <EditNoteRounded /> <span>Job Seeker Studio</span>
          </button>
          <button type="button" className={`sidebar-nav-item${workspace === "recruiter" ? " sidebar-nav-active" : ""}`} onClick={() => { setWorkspace("recruiter"); closeMobileNav(); }}>
            <Groups2Rounded /> <span>Recruiter Studio</span>
          </button>
        </nav>
        <div className="sidebar-bottom">
          <span className="sidebar-profile-avatar"><img src="/assets/smart-ai-icon.png" alt="" /></span>
          <div className="sidebar-profile-copy"><strong>Smart AI Email Assistant</strong><span>Personal AI Workspace</span></div>
        </div>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <div className="app-topbar-left">
            <button
              type="button"
              className="icon-button app-menu-button"
              aria-label="Open navigation"
              aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen(true)}
            >
              <MenuRounded />
            </button>
            <img className="app-header-logo" src="/assets/smart-ai-icon.png" alt="Smart AI Email Assistant" />
            <div className="app-breadcrumb"><span>Workspace</span><i>/</i><strong>{workspace === "email" ? "AI Email Writer" : workspace === "seeker" ? "Job Seeker Studio" : workspace === "recruiter" ? "Recruiter Studio" : "Overview"}</strong></div>
          </div>
          <div className="app-topbar-actions">
            <RouteLink to="/about" navigate={navigate} className="topbar-text-link">About</RouteLink>
            <RouteLink to="/privacy" navigate={navigate} className="topbar-text-link">Privacy</RouteLink>
            <span className="topbar-divider" />
            <button
              type="button"
              className="icon-button theme-toggle"
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              onClick={() => setDarkMode((enabled) => !enabled)}
            >
              {darkMode ? <LightModeOutlined /> : <DarkModeOutlined />}
            </button>
          </div>
        </header>

        <main className="workspace-main">
          {workspace === "overview" ? <div className="dashboard-overview">
            <div className="overview-welcome"><p className="eyebrow">YOUR WORKSPACE</p><h1>Welcome to your writing space.</h1><p>Choose a workspace to start a draft, understand a recruiter message, or prepare a candidate update.</p></div>
            <div className="overview-shortcuts">
              <button type="button" onClick={() => setWorkspace("email")}><span className="overview-icon overview-icon-email"><MailOutlineRounded /></span><small>WRITE & REPLY</small><strong>AI Email Writer</strong><span>Draft a reply and choose its tone.</span><i>Open workspace <ArrowForwardRounded /></i></button>
              <button type="button" onClick={() => setWorkspace("seeker")}><span className="overview-icon overview-icon-job"><WorkOutlineRounded /></span><small>PLAN YOUR SEARCH</small><strong>Job Seeker Studio</strong><span>Outreach, applications, and recruiter tools.</span><i>Explore tools <ArrowForwardRounded /></i></button>
              <button type="button" onClick={() => setWorkspace("recruiter")}><span className="overview-icon overview-icon-recruiter"><Groups2Rounded /></span><small>SUPPORT CANDIDATES</small><strong>Recruiter Studio</strong><span>Invitations, updates, and joining messages.</span><i>Explore tools <ArrowForwardRounded /></i></button>
            </div>
            <section className="overview-empty"><span><AutoAwesomeRounded /></span><div><h2>Your recent tools will appear here</h2><p>This workspace doesn’t save activity history. Start with one of the tools above; your drafts stay in this session.</p></div></section>
          </div> : workspace === "email" ? <>
          <div className="workspace-heading">
            <div>
              <p className="eyebrow">YOUR WRITING SPACE</p>
              <h1>AI Email Assistant</h1>
              <p>Write a reply with a little help. You stay in control of the final message.</p>
            </div>
            <button
              type="button"
              className="button button-outline clear-top-button"
              onClick={handleClear}
              disabled={loading || (!emailContent && !generatedReply && !error)}
            >
              <DeleteOutlineRounded /> Clear
            </button>
          </div>

          <div className="workspace-grid">
            <form className="composer-card" id="composer" onSubmit={handleSubmit}>
              <div className="card-title-row">
                <span className="card-step">01</span>
                <div>
                  <h2>Original email</h2>
                  <p>Paste the message you want to reply to.</p>
                </div>
              </div>
              <label className="field-label" htmlFor="email-content">Email content</label>
              <textarea
                id="email-content"
                className="email-input"
                value={emailContent}
                onChange={(event) => setEmailContent(event.target.value)}
                placeholder="Paste or type the email you received…"
                rows={10}
                disabled={loading}
                required
              />
              <div className="input-meta"><span>Only include what you need for your reply.</span><span>{emailContent.length} characters</span></div>
              <div className="form-controls">
                <label className="tone-field" htmlFor="tone-select">
                  <span className="field-label">Reply tone</span>
                  <span className="select-wrap">
                    <select
                      id="tone-select"
                      value={tone}
                      onChange={(event) => setTone(event.target.value)}
                      disabled={loading}
                    >
                      <option value="">No preference</option>
                      <option value="Professional">Professional</option>
                      <option value="Casual">Casual</option>
                      <option value="Friendly">Friendly</option>
                    </select>
                    <span className="select-chevron" aria-hidden="true">⌄</span>
                  </span>
                </label>
                <div className="generate-actions">
                  {loading && (
                    <button type="button" className="button button-outline cancel-button" onClick={handleCancel}>
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    className="button button-primary generate-button"
                    disabled={!emailContent.trim() || loading}
                  >
                    {loading ? <span className="loading-spinner" aria-hidden="true" /> : <AutoAwesomeRounded />}
                    {loading ? "Generating…" : "Generate Reply"}
                    {!loading && <ArrowForwardRounded className="button-arrow" />}
                  </button>
                </div>
              </div>
              {error && <div className="inline-message inline-message-error" role="alert">{error}</div>}
            </form>

            <section className="reply-card" aria-labelledby="reply-heading">
              <div className="reply-card-header">
                <div className="card-title-row">
                  <span className="card-step card-step-accent"><AutoAwesomeRounded /></span>
                  <div>
                    <h2 id="reply-heading">Your reply</h2>
                    <p>{loading ? "Writing your draft…" : generatedReply ? "A draft to review and make your own." : "Your generated reply will appear here."}</p>
                  </div>
                </div>
                {generatedReply && <span className="draft-badge"><span /> DRAFT</span>}
              </div>
              <div className={`reply-document${generatedReply ? " reply-document-filled" : ""}`} aria-live="polite">
                {generatedReply ? (
                  <div className="reply-text">{generatedReply}</div>
                ) : loading ? (
                  <div className="reply-placeholder">
                    <span className="reply-loading-icon"><AutoAwesomeRounded /></span>
                    <strong>Finding the right words</strong>
                    <span>Your reply will appear here as it is generated.</span>
                    <div className="reply-skeleton" aria-hidden="true"><i /><i /><i /></div>
                  </div>
                ) : (
                  <div className="reply-placeholder">
                    <span className="reply-empty-icon"><EditNoteRounded /></span>
                    <strong>A clear reply starts here</strong>
                    <span>Paste an email, choose a tone, and generate a draft to get started.</span>
                  </div>
                )}
              </div>
              <div className="reply-card-footer">
                <div className="reply-footer-message" role="status">
                  {copyMessage || statusMessage || (generatedReply ? "Review and personalize before sending." : "AI drafts should be reviewed before use.")}
                </div>
                <button
                  type="button"
                  className="button button-copy"
                  onClick={handleCopy}
                  disabled={!generatedReply}
                >
                  {copyMessage.startsWith("Copied") ? <CheckRounded /> : <ContentCopyRounded />}
                  Copy
                </button>
              </div>
            </section>
          </div>
          <p className="workspace-disclaimer">Your email text is sent to the configured backend for generation. Avoid sharing highly sensitive information.</p>
          </> : <ProductivityStudio workspace={workspace} onWorkspaceChange={setWorkspace} />}
        </main>
      </div>
    </div>
  );
}

export default DashboardPage;
