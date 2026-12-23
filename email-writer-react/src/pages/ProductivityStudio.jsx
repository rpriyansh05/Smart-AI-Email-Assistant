import { useEffect, useState } from "react";
import { AutoAwesomeRounded, ContentCopyRounded, RefreshRounded } from "@mui/icons-material";
import EmailInsights from "../components/EmailInsights.jsx";
import "./ProductivityStudio.css";

function parseAnalysisResponse(value) {
  const source = typeof value === "string" ? value : null;
  if (source !== null) {
    try {
      const parsed = JSON.parse(source);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? { value: parsed, invalid: false }
        : { value: source, invalid: true };
    } catch {
      return { value: source, invalid: true };
    }
  }
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return { value, invalid: false };
  }
  return { value, invalid: true };
}

const tools = {
  seeker: [
    { id: "outreach", name: "HR outreach", title: "Reach out with confidence", desc: "Write a thoughtful note to a recruiter or hiring team.", task: "Write a professional candidate email. Include a useful subject, greeting, concise personalized body, closing, and signature. Do not add unsupported experience.", fields: ["Candidate name", "HR name (optional)", "Company name", "Desired job role", "Experience level", "Technical skills", "Additional context (optional)"] },
    { id: "application", name: "Job application", title: "Apply with a clear story", desc: "Connect your real skills to a specific opening.", task: "Write a concise job application email connecting only the candidate's supplied skills to the supplied role and description. Include subject and complete email body.", fields: ["Candidate name", "HR name (optional)", "Company name", "Job position", "Job description (optional)", "Candidate skills", "Experience level", "Additional information (optional)"] },
    { id: "referral", name: "Referral request", title: "Ask for a referral", desc: "Make a respectful request that is easy to respond to.", task: "Write a natural, respectful, non-demanding referral request email. Include subject and complete email body. Do not imply a relationship that was not provided.", fields: ["Candidate name", "Recipient name (optional)", "Company name", "Desired job role", "Skills", "Experience level", "Relationship context (optional)"] },
    { id: "analyze", name: "Recruiter email analyzer", title: "Understand the message", desc: "Pull out the key details and next steps from a recruiter email.", task: "Analyze the recruiter email. Return type (Interview Invitation, Shortlisting, Application Acknowledgment, Assessment Invitation, Rejection, Offer, Document Verification, Joining Confirmation, or Other), company, role, recruitment stage, date and time, mode, meeting link, location, documents, instructions, deadlines, candidate actions, and an easy-English explanation. Mark absent facts Not provided.", fields: ["Recruiter email", "Candidate context (optional)"] },
    { id: "reply", name: "Smart recruiter reply", title: "Reply with the right context", desc: "Draft a relevant response to the email you received.", task: "Draft a relevant response to the original recruiter email for the selected scenario and tone. Include subject and full email body. Do not claim an action or commitment absent from the user's details.", fields: ["Original recruiter email", "Reply scenario (Interview Confirmation / Rescheduling / Assessment Confirmation / Document Submission / Salary Discussion / Offer Acceptance / Offer Rejection / Joining Confirmation / HR Follow-up / General Reply)", "Tone (Professional / Polite / Friendly / Formal / Concise)", "Your details or preferred response (optional)"] },
    { id: "followup", name: "Application follow-up", title: "Follow up thoughtfully", desc: "Check in without sounding pushy.", task: "Write a polite, concise, non-persistent job application follow-up email. Include subject and body.", fields: ["Follow-up situation (Application / Interview / Application status / Next round / Assessment)", "Candidate name", "Company", "Role", "Date of previous contact (optional)", "Additional context (optional)"] },
    { id: "safety", name: "Recruiter email safety", title: "Review potential warning signs", desc: "Spot patterns that deserve a closer look.", task: "Assess potential recruitment email warning signs. Return riskLevel (Low/Medium/High), warningSigns array, explanation, recommendedPrecautions array, and limitation. Do not guarantee genuineness or fraud, and do not claim to verify sender or links.", fields: ["Recruitment email", "Link or attachment context (optional)"] },
  ],
  recruiter: [
    { id: "invite", name: "Interview invitation", title: "Invite a candidate", desc: "Share the interview details with clarity.", task: "Write a complete professional interview invitation email with subject and body. Use only supplied date, time, mode, and location/link.", fields: ["Candidate name", "Company", "Job position", "Interview date", "Interview time", "Interview mode (Online / Offline)", "Meeting link or office address", "Interviewer name (optional)", "Additional instructions (optional)"] },
    { id: "shortlist", name: "Shortlisting", title: "Share the good news", desc: "Let candidates know what comes next.", task: "Write a warm professional candidate shortlisting email with subject and body, including the next recruitment stage and supplied instructions.", fields: ["Candidate name", "Company", "Position", "Next recruitment stage", "Additional instructions (optional)"] },
    { id: "assessment", name: "Assessment invitation", title: "Invite candidates to assess", desc: "Set expectations for a test or assessment.", task: "Write a complete assessment invitation email with subject and body. Include supplied name, date, duration, link, and instructions only.", fields: ["Candidate name", "Company", "Position", "Assessment name", "Assessment date", "Duration", "Assessment link", "Instructions"] },
    { id: "reminder", name: "Interview reminder", title: "Send a timely reminder", desc: "Help candidates arrive prepared.", task: "Write a concise, courteous interview reminder with subject and body, using supplied date, time, mode and instructions.", fields: ["Candidate name", "Company", "Job position", "Interview date", "Interview time", "Interview mode", "Meeting link or address", "Instructions (optional)"] },
    { id: "reschedule", name: "Reschedule or cancel", title: "Update an interview", desc: "Communicate a change with care.", task: "Write a professional and considerate interview rescheduling or cancellation email. Do not invent a reason or replacement time.", fields: ["Candidate name", "Company", "Position", "Change (Reschedule / Cancel)", "Original date and time", "New date and time (optional)", "Reason (optional)", "Next steps (optional)"] },
    { id: "rejection", name: "Candidate rejection", title: "Close the loop respectfully", desc: "Give candidates a thoughtful update.", task: "Write an empathetic, respectful candidate rejection email. Avoid harsh wording and unsupported feedback. Include subject and body.", fields: ["Candidate name", "Company", "Position", "Stage reached (optional)", "Feedback (optional)", "Future consideration note (optional)"] },
    { id: "offer", name: "Offer & joining", title: "Prepare an offer or welcome", desc: "Draft the next step in a candidate journey.", task: "Write a professional candidate communication for the selected offer or joining scenario. Include subject and body. Only state terms, deadlines, dates, or requested documents explicitly supplied.", fields: ["Communication (Job Offer / Acceptance Request / Document Verification / Joining Confirmation / Welcome and Onboarding)", "Candidate name", "Company", "Position", "Offer or salary details (optional)", "Joining date (optional)", "Documents or deadline (optional)", "Instructions (optional)"] },
  ],
};

const labelFor = (key) => key.replace(/ \(optional\)/i, "").replace(/\s*\([^)]*\)/g, "");
const isLong = (key) => /email|description|skills|context|instruction|detail|feedback|reason/i.test(key);

export default function ProductivityStudio({ workspace, onWorkspaceChange }) {
  const group = workspace === "seeker" ? tools.seeker : tools.recruiter;
  const [selected, setSelected] = useState(group[0]);
  const [values, setValues] = useState({});
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [analysisInvalid, setAnalysisInvalid] = useState(false);
  const [analysisCopyText, setAnalysisCopyText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  useEffect(() => { setSelected(workspace === "seeker" ? tools.seeker[0] : tools.recruiter[0]); setValues({}); setBody(""); setSubject(""); setAnalysis(null); setAnalysisInvalid(false); setAnalysisCopyText(""); setError(""); }, [workspace]);
  const chooseWorkspace = (next) => { onWorkspaceChange(next); setSelected(next === "seeker" ? tools.seeker[0] : tools.recruiter[0]); setValues({}); setBody(""); setSubject(""); setAnalysis(null); setAnalysisInvalid(false); setAnalysisCopyText(""); setError(""); };
  const chooseTool = (tool) => { setSelected(tool); setValues({}); setBody(""); setSubject(""); setAnalysis(null); setAnalysisInvalid(false); setAnalysisCopyText(""); setError(""); setNotice(""); };
  const generate = async (event) => {
    event?.preventDefault(); setBusy(true); setError(""); setNotice("");
    try {
      const base = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
      const response = await fetch(`${base}/api/ai/process`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ task: selected.task, inputs: values }) });
      const responseText = await response.text();
      let data;
      try { data = JSON.parse(responseText); } catch { data = responseText; }
      if (!response.ok) throw new Error(data?.error || data?.message || `AI service returned HTTP ${response.status}.`);
      if (["analyze", "safety"].includes(selected.id)) {
        const parsed = parseAnalysisResponse(data);
        setAnalysis(parsed.value);
        setAnalysisInvalid(parsed.invalid);
        setAnalysisCopyText(typeof data === "string" ? data : JSON.stringify(data, null, 2));
        setBody("");
        setSubject("");
      } else { setSubject(data?.subject || ""); setBody(data?.body || (typeof data === "string" ? data : JSON.stringify(data, null, 2))); setAnalysis(null); setAnalysisInvalid(false); setAnalysisCopyText(""); }
      setNotice("Draft ready. Review and personalize it before use.");
    } catch (e) { setError(e.message || "Could not reach the AI service. Please try again."); }
    finally { setBusy(false); }
  };
  const copy = async (text) => { if (!text) return; try { await navigator.clipboard.writeText(text); setNotice("Copied to clipboard."); } catch { setNotice("Clipboard access is unavailable in this browser."); } };
  const clear = () => { setValues({}); setSubject(""); setBody(""); setAnalysis(null); setAnalysisInvalid(false); setAnalysisCopyText(""); setError(""); setNotice(""); };
  return <section className="studio-page">
    <div className="studio-heading"><div><span className="studio-eyebrow">{workspace === "seeker" ? "JOB SEEKER STUDIO" : "RECRUITER STUDIO"}</span><h1>{workspace === "seeker" ? "Move your job search forward" : "Make every candidate touchpoint count"}</h1><p>{workspace === "seeker" ? "From first outreach to final follow-up, find the right words." : "Create thoughtful, clear communication at every hiring stage."}</p></div><div className="studio-switch"><button className={workspace === "seeker" ? "active" : ""} onClick={() => chooseWorkspace("seeker")}>Job seeker</button><button className={workspace === "recruiter" ? "active" : ""} onClick={() => chooseWorkspace("recruiter")}>Recruiter</button></div></div>
    <div className="studio-tools">{group.map((tool) => <button key={tool.id} onClick={() => chooseTool(tool)} className={`studio-tool${tool.id === selected.id ? " selected" : ""}`}><span>{tool.name}</span><i>{tool.id === selected.id ? "Selected" : "Open tool"}</i></button>)}</div>
    <div className="studio-grid"><form className="studio-form" onSubmit={generate}><div className="studio-card-title"><div><span className="studio-eyebrow">YOUR DETAILS</span><h2>{selected.title}</h2><p>{selected.desc}</p></div><button type="button" className="studio-clear" onClick={clear}>Clear</button></div><div className="studio-fields">{selected.fields.map((field) => { const choices = field.match(/\(([^()]*(?:\/[^()]*)+)\)/)?.[1]?.split("/").map((choice) => choice.trim()); return <label key={field}><span>{labelFor(field)}{field.toLowerCase().includes("optional") && <small> Optional</small>}</span>{choices ? <select value={values[field] || ""} onChange={(e) => setValues({ ...values, [field]: e.target.value })} required><option value="">Choose {labelFor(field).toLowerCase()}</option>{choices.map((choice) => <option key={choice}>{choice}</option>)}</select> : isLong(field) ? <textarea rows={3} value={values[field] || ""} onChange={(e) => setValues({ ...values, [field]: e.target.value })} placeholder={`Add ${labelFor(field).toLowerCase()}…`} /> : <input value={values[field] || ""} onChange={(e) => setValues({ ...values, [field]: e.target.value })} placeholder={`Enter ${labelFor(field).toLowerCase()}`} required={!field.toLowerCase().includes("optional")} />}</label>; })}</div>{error && <p className="studio-error" role="alert">{error}</p>}<button className="studio-generate" disabled={busy}>{busy ? <><span className="studio-spinner"/> Creating your draft…</> : <><AutoAwesomeRounded/> Generate email</>}</button></form>
      <section className="studio-preview">
        <div className="studio-card-title">
          <div>
            <span className="studio-eyebrow">AI DRAFT</span>
            <h2>{analysis ? selected.id === "analyze" ? "Email insights" : "Safety review" : "Your email"}</h2>
            <p>{analysis ? selected.id === "analyze" ? "Details found in the message you provided." : "Potential warning signs in the message you provided." : "Review and edit everything before you use it."}</p>
          </div>
          {(analysis || body) && <span className="studio-draft">DRAFT</span>}
        </div>
        {analysis ? selected.id === "analyze" ? <EmailInsights data={analysis} invalid={analysisInvalid} /> : <pre className="studio-analysis">{JSON.stringify(analysis, null, 2)}</pre> : <div className="studio-editors"><label>Subject<input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Generated subject appears here" /></label><label>Email body<textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Your generated email appears here. You can edit it." rows={13}/></label></div>}
        {notice && <p className="studio-notice" role="status">{notice}</p>}
        <div className="studio-actions">
          <button type="button" onClick={() => generate()} disabled={busy || (!body && !analysis)}><RefreshRounded/> Regenerate</button>
          {analysis ? <button type="button" onClick={() => copy(analysisCopyText || JSON.stringify(analysis, null, 2))} disabled={!analysis}><ContentCopyRounded/> Copy insights</button> : <><button type="button" onClick={() => copy(subject)} disabled={!subject}><ContentCopyRounded/> Copy subject</button><button type="button" className="studio-copy" onClick={() => copy(body)} disabled={!body}><ContentCopyRounded/> Copy email</button></>}
        </div>
      </section></div><p className="studio-footnote">AI drafts can miss context. Check names, dates, details, and links before using them.</p>
  </section>;
}
