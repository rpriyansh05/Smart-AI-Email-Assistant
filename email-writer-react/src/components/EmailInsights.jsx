import { createElement } from "react";
import {
  ArrowForwardRounded,
  BusinessOutlined,
  CalendarMonthOutlined,
  CancelOutlined,
  CheckCircleOutlineRounded,
  DescriptionOutlined,
  EventAvailableOutlined,
  LinkRounded,
  LocationOnOutlined,
  PersonSearchOutlined,
  VideoCallOutlined,
} from "@mui/icons-material";

const normalizeKey = (key) => key.toLowerCase().replace(/[^a-z0-9]/g, "");

function readable(value) {
  if (value === null || value === undefined || value === "") return "";
  if (typeof value === "string" || typeof value === "number") {
    const text = String(value).trim();
    return /^(not (provided|mentioned)( in (the )?email)?|unknown|n\/?a|null)$/i.test(text) ? "" : text;
  }
  if (Array.isArray(value)) return value.map(readable).filter(Boolean).join(", ");
  if (typeof value === "object") {
    for (const key of ["text", "name", "title", "value", "date", "time", "url", "action", "description"]) {
      if (value[key] !== undefined && value[key] !== null) return readable(value[key]);
    }
  }
  return "";
}

function findValue(data, aliases) {
  const wanted = new Set(aliases.map(normalizeKey));
  const entry = Object.entries(data).find(([key, value]) => wanted.has(normalizeKey(key)) && value !== null && value !== undefined && value !== "");
  return entry ? readable(entry[1]) : "";
}

function toItems(value) {
  if (Array.isArray(value)) return value.map(readable).filter(Boolean);
  const text = readable(value);
  return text ? text.split(/\n+|\s*;\s*|\s*\u2022\s*/).map((item) => item.replace(/^[-*]\s*/, "").trim()).filter(Boolean) : [];
}

function statusFor(data, classification, stage) {
  const explicit = findValue(data, ["status", "applicationStatus", "candidateStatus"]);
  const source = `${explicit} ${classification} ${stage}`.toLowerCase();
  if (/reject|not selected|declined/.test(source)) return { label: "Rejected", tone: "rejected", icon: CancelOutlined };
  if (/shortlist/.test(source)) return { label: "Shortlisted", tone: "shortlisted", icon: CheckCircleOutlineRounded };
  if (/interview|assessment invitation/.test(source)) return { label: "Interview Scheduled", tone: "scheduled", icon: EventAvailableOutlined };
  if (/application (submitted|acknowledged)|application acknowledgment|application received/.test(source)) return { label: "Application Submitted", tone: "submitted", icon: CheckCircleOutlineRounded };
  if (/offer/.test(source)) return { label: "Offer Received", tone: "offer", icon: CheckCircleOutlineRounded };
  return explicit ? { label: explicit, tone: "neutral", icon: CheckCircleOutlineRounded } : null;
}

function DetailCard({ icon: Icon, label, value, isLink = false }) {
  if (!value) return null;
  let safeLink = "";
  if (isLink) {
    try {
      const parsed = new URL(value);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") safeLink = parsed.href;
    } catch {
      safeLink = "";
    }
  }
  return <article className="insight-detail-card">
    <span className="insight-detail-icon">{createElement(Icon)}</span>
    <div><span className="insight-detail-label">{label}</span>{safeLink ? <a className="insight-detail-value insight-link-value" href={safeLink} target="_blank" rel="noreferrer">Open meeting link <ArrowForwardRounded /></a> : <strong className="insight-detail-value">{value}</strong>}</div>
  </article>;
}

export default function EmailInsights({ data, invalid = false }) {
  if (invalid) return <div className="insight-invalid" role="status"><strong>We couldn&apos;t format these insights.</strong><span>Try generating the analysis again. The response is still available through Copy insights.</span></div>;

  const classification = findValue(data, ["type", "emailType", "classification", "emailClassification", "category"]);
  const company = findValue(data, ["company", "companyName", "organization"]);
  const role = findValue(data, ["role", "jobRole", "jobTitle", "position", "jobPosition"]);
  const stage = findValue(data, ["recruitmentStage", "stage", "hiringStage"]);
  const date = findValue(data, ["interviewDate", "date"]);
  const time = findValue(data, ["interviewTime", "time"]);
  const dateTime = findValue(data, ["dateAndTime", "interviewDateAndTime", "interviewDateTime", "dateTime"]) || [date, time].filter(Boolean).join(" · ");
  const mode = findValue(data, ["interviewMode", "mode"]);
  const meetingLink = findValue(data, ["meetingLink", "interviewLink", "link", "url"]);
  const location = findValue(data, ["location", "officeAddress", "address"]);
  const documents = toItems(Object.entries(data).find(([key]) => ["requireddocuments", "requireddocument", "documents", "documentsrequired"].includes(normalizeKey(key)))?.[1]);
  const summary = findValue(data, ["explanation", "summary", "aiSummary", "simpleEnglishExplanation", "description"]);
  const actionsValue = Object.entries(data).find(([key]) => ["candidateactions", "requiredcandidateactions", "requiredactions", "nextactions", "recommendednextactions", "actions"].includes(normalizeKey(key)))?.[1];
  const actions = toItems(actionsValue);
  const instructions = findValue(data, ["importantInstructions", "instructions"]);
  const deadlines = findValue(data, ["deadlines", "deadline"]);
  const status = statusFor(data, classification, stage);
  const StatusIcon = status?.icon;

  return <div className="email-insights-dashboard">
    <header className="insight-result-heading"><div><span className="insight-section-kicker">EMAIL CLASSIFICATION</span><h3>{classification || "Recruiter email insights"}</h3></div>{status && <span className={`insight-status insight-status-${status.tone}`}><StatusIcon />{status.label}</span>}</header>
    <section className="insight-detail-grid" aria-label="Important email details">
      <DetailCard icon={BusinessOutlined} label="Company" value={company} />
      <DetailCard icon={PersonSearchOutlined} label="Job role" value={role} />
      <DetailCard icon={CheckCircleOutlineRounded} label="Recruitment stage" value={stage} />
      <DetailCard icon={CalendarMonthOutlined} label="Date and time" value={dateTime} />
      <DetailCard icon={VideoCallOutlined} label="Interview mode" value={mode} />
      <DetailCard icon={LinkRounded} label="Meeting link" value={meetingLink} isLink />
      <DetailCard icon={LocationOnOutlined} label="Location" value={location} />
      {documents.length > 0 && <DetailCard icon={DescriptionOutlined} label="Required documents" value={documents.join(" · ")} />}
      {instructions && <DetailCard icon={DescriptionOutlined} label="Important instructions" value={instructions} />}
      {deadlines && <DetailCard icon={CalendarMonthOutlined} label="Deadline" value={deadlines} />}
    </section>
    <section className="insight-summary-section"><div className="insight-section-title"><span>AI</span><h4>AI Summary</h4></div><p>{summary || "A simple-English summary was not included in this response."}</p></section>
    <section className="insight-actions-section"><div className="insight-section-title"><span className="insight-action-mark"><ArrowForwardRounded /></span><h4>Recommended Next Actions</h4></div>{actions.length ? <ul>{actions.map((action, index) => <li key={`${index}-${action}`}><CheckCircleOutlineRounded />{action}</li>)}</ul> : <p>No specific next action was mentioned in the email.</p>}</section>
  </div>;
}
