// OfferLetters.jsx — provisional offer letters and Letters of Intent (LOI).
//   letterType "offer" = provisional offer letter; "loi" = Letter of Intent (sent before the formal offer)
//   OfferLetterEditor  recruiter: fill in / edit the letter, download it, send it to the candidate
//   CandidateOffers    candidate: offers shown on the Applications page (view, accept, decline, download)
//   OfferPage          /offer/:token  — the link in the offer email (works without logging in)

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useParams } from "react-router-dom";
import "./OfferLetters.css";

const STATUS = {
  draft: ["Draft", "ol-b-grey"],
  sent: ["Sent · waiting for reply", "ol-b-amber"],
  accepted: ["Accepted", "ol-b-green"],
  declined: ["Declined", "ol-b-red"],
  withdrawn: ["Withdrawn", "ol-b-grey"],
};

const LOI_LABELS = { joining_date: "Expected joining date", ctc_annual: "Proposed annual CTC", valid_until: "Candidate must confirm by" };

const FIELD_GROUPS = [
  ["Candidate & role", [
    ["candidate_name", "Candidate name"],
    ["designation", "Designation"],
    ["department", "Department"],
    ["employment_type", "Employment type"],
    ["location", "Work location"],
    ["reporting_to", "Reports to"],
  ]],
  ["Joining & pay", [
    ["joining_date", "Date of joining", "date"],
    ["ctc_annual", "Annual CTC (e.g. ₹3,60,000)"],
    ["salary_note", "Salary details (optional)"],
    ["probation", "Probation period"],
    ["working_hours", "Working hours / shift"],
    ["valid_until", "Candidate must reply by", "date"],
  ]],
  ["Company & signature", [
    ["company_name", "Company name"],
    ["company_address", "Company address"],
    ["signatory_name", "Signed by"],
    ["signatory_designation", "Signatory designation"],
    ["letter_date", "Letter date", "date"],
    ["reference", "Reference no."],
  ]],
];

export function fmtLetterDate(v) {
  if (!v) return "";
  const d = new Date(`${v}T00:00:00`);
  if (isNaN(d.getTime())) return v;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

export const LETTER_NAME = { offer: "Offer letter", loi: "Letter of Intent" };

export function buildLoiBody(f) {
  const company = f.company_name || "our company";
  const lines = [];
  lines.push(`Dear ${f.candidate_name || "Candidate"},`);
  lines.push("");
  lines.push(
    `Thank you for taking part in our selection process. We are happy to inform you that you have been selected, and this letter confirms our intention to offer you the position of ${f.designation || "[designation]"}` +
      (f.department ? ` in the ${f.department} department` : "") +
      ` at ${company}${f.location ? `, ${f.location}` : ""}.`
  );
  lines.push("");
  lines.push("The main terms we propose are:");
  let n = 1;
  lines.push(`${n++}. Expected date of joining: ${f.joining_date ? fmtLetterDate(f.joining_date) : "[to be confirmed]"}.`);
  lines.push(`${n++}. Proposed annual cost to company (CTC): ${f.ctc_annual || "[CTC]"}.${f.salary_note ? ` ${f.salary_note}` : ""}`);
  lines.push(`${n++}. Employment: ${f.employment_type || "Full-time"}${f.probation ? `, with a probation period of ${f.probation}` : ""}.`);
  if (f.working_hours) lines.push(`${n++}. Working hours: ${f.working_hours}.`);
  if (f.reporting_to) lines.push(`${n++}. You will report to ${f.reporting_to}.`);
  lines.push("");
  lines.push("Before we issue your formal offer letter, please share copies of: your educational certificates, identity proof, your last 3 months' salary slips and relieving or experience letters from previous employers (where applicable).");
  lines.push("");
  lines.push("This Letter of Intent is not an offer of employment or a contract. Your formal offer letter, with the complete terms, will be issued after your documents are verified. Please don't resign from your current job on the basis of this letter alone.");
  lines.push("");
  lines.push(`Please confirm your interest by ${f.valid_until ? fmtLetterDate(f.valid_until) : "[date]"}. If we don't hear from you by then, this letter will lapse.`);
  lines.push("");
  lines.push(`We look forward to having you at ${company}.`);
  return lines.join("\n");
}

export function buildLetterBody(type, f) {
  return type === "loi" ? buildLoiBody(f) : buildOfferBody(f);
}

export function buildOfferBody(f) {
  const company = f.company_name || "our company";
  const lines = [];
  lines.push(`Dear ${f.candidate_name || "Candidate"},`);
  lines.push("");
  lines.push(
    `We are pleased to offer you the position of ${f.designation || "[designation]"}` +
      (f.department ? ` in the ${f.department} department` : "") +
      ` at ${company}${f.location ? `, ${f.location}` : ""}. This is a provisional offer, made on the basis of the information you shared with us during the selection process.`
  );
  lines.push("");
  let n = 1;
  lines.push(`${n++}. Date of joining: ${f.joining_date ? fmtLetterDate(f.joining_date) : "[to be confirmed]"}${f.location ? `, at our ${f.location} location` : ""}.`);
  lines.push(`${n++}. Compensation: your annual cost to company (CTC) will be ${f.ctc_annual || "[CTC]"}.${f.salary_note ? ` ${f.salary_note}` : ""}`);
  lines.push(`${n++}. Employment: ${f.employment_type || "Full-time"}${f.probation ? `, with a probation period of ${f.probation}` : ""}.`);
  if (f.working_hours) lines.push(`${n++}. Working hours: ${f.working_hours}.`);
  if (f.reporting_to) lines.push(`${n++}. You will report to ${f.reporting_to}.`);
  lines.push(`${n++}. This offer is subject to verification of your documents (educational certificates, identity proof and previous employment records, where applicable) and a satisfactory medical check where the role requires it. A detailed appointment letter will be issued when you join.`);
  lines.push("");
  lines.push(`Please accept this offer by ${f.valid_until ? fmtLetterDate(f.valid_until) : "[date]"}. If we don't hear from you by then, this offer will lapse.`);
  lines.push("");
  lines.push(`We look forward to welcoming you to ${company}.`);
  return lines.join("\n");
}

/* ---------------- The letter itself (screen + print) ---------------- */

export function OfferDocument({ fields: f = {}, body = "", status, letterType = "offer" }) {
  const loi = letterType === "loi";
  return (
    <article className="ol-paper">
      <header className="ol-head">
        <div>
          <div className="ol-company">{f.company_name || "Company name"}</div>
          {f.company_address && <div className="ol-address">{f.company_address}</div>}
        </div>
        <div className="ol-meta">
          {f.reference && <div>Ref: {f.reference}</div>}
          <div>{fmtLetterDate(f.letter_date)}</div>
        </div>
      </header>
      {status === "withdrawn" && <p className="ol-stamp">Withdrawn</p>}
      <h1 className="ol-title">{loi ? "Letter of Intent" : "Provisional Offer of Employment"}</h1>
      <p className="ol-to">
        To,<br /><strong>{f.candidate_name || "Candidate name"}</strong>
      </p>
      <p className="ol-subject"><strong>Subject:</strong> {loi ? "Letter of Intent for the position of" : "Offer for the position of"} {f.designation || "—"}</p>
      <div className="ol-body">{body}</div>
      <footer className="ol-sign">
        <p>For {f.company_name || "the company"},</p>
        <div className="ol-sign-space" />
        <p><strong>{f.signatory_name || "Name"}</strong><br />{f.signatory_designation || ""}</p>
      </footer>
      <p className="ol-foot">{loi ? "Letter of Intent" : "Provisional offer"} issued through CoreTech Talents. Genuine employers never ask for money for a job.</p>
    </article>
  );
}

function printLetter() {
  // Print only the letter: copy it into its own container, hide everything else while printing.
  const paper = document.querySelector(".ol-paper");
  if (!paper) return;
  const root = document.createElement("div");
  root.id = "ol-print-root";
  root.appendChild(paper.cloneNode(true));
  document.body.appendChild(root);
  document.body.classList.add("ol-printing");
  const done = () => {
    document.body.classList.remove("ol-printing");
    root.remove();
    window.removeEventListener("afterprint", done);
  };
  window.addEventListener("afterprint", done);
  setTimeout(() => window.print(), 50);
}

async function call(apiBase, token, path, opts = {}) {
  const res = await fetch(`${apiBase}${path}`, {
    ...opts,
    headers: { ...(opts.body ? { "Content-Type": "application/json" } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const d = data.detail;
    throw new Error(Array.isArray(d) ? d.map((x) => x.msg).join(", ") : d || `Something went wrong (${res.status})`);
  }
  return data;
}

/* ---------------- Recruiter: editor ---------------- */

export function OfferLetterEditor({ apiBase, token, applicationId, onClose, onChanged, letterType = "offer" }) {
  const loi = letterType === "loi";
  const name = LETTER_NAME[letterType];
  const [offer, setOffer] = useState(null);
  const [fields, setFields] = useState(null);
  const [body, setBody] = useState("");
  const [bodyEdited, setBodyEdited] = useState(false);
  const [stage, setStage] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [sendOpen, setSendOpen] = useState(false);
  const [note, setNote] = useState("");
  const [tab, setTab] = useState("edit"); // mobile: edit | preview

  useEffect(() => {
    call(apiBase, token, `/offers/application/${applicationId}?type=${letterType}`)
      .then((d) => {
        setStage(d.stage);
        setEmail(d.candidate_email || "");
        if (d.offer) {
          setOffer(d.offer);
          setFields(d.offer.fields);
          setBody(d.offer.body);
          setBodyEdited(true);
        } else {
          setFields(d.draft_fields);
          setBody(buildLetterBody(letterType, d.draft_fields));
        }
      })
      .catch((e) => setError(e.message));
  }, [apiBase, token, applicationId, letterType]);

  function setField(k, v) {
    const next = { ...fields, [k]: v };
    setFields(next);
    if (!bodyEdited) setBody(buildLetterBody(letterType, next));
  }

  const locked = offer?.status === "accepted";

  async function save(silent = false) {
    setBusy("save");
    setError("");
    try {
      const o = await call(apiBase, token, `/offers/application/${applicationId}?type=${letterType}`, { method: "PUT", body: JSON.stringify({ fields, body }) });
      setOffer(o);
      if (!silent) setMsg(o.status === "sent" ? "Changes saved. Send it again so the candidate gets the updated letter." : "Draft saved.");
      onChanged && onChanged();
      return o;
    } catch (e) {
      setError(e.message);
      return null;
    } finally {
      setBusy("");
    }
  }

  async function send() {
    const o = await save(true);
    if (!o) return;
    setBusy("send");
    try {
      const r = await call(apiBase, token, `/offers/${o.id}/send`, { method: "POST", body: JSON.stringify({ message: note || null }) });
      setOffer(r.offer);
      setMsg(loi ? `${r.message} They can view, download and confirm their interest.` : `${r.message} They can view, download and accept it. The applicant moved to the Offer stage.`);
      setSendOpen(false);
      onChanged && onChanged(loi ? null : "offer");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy("");
    }
  }

  async function withdraw() {
    if (!offer) return;
    if (!window.confirm(`Withdraw this ${name.toLowerCase()}? The candidate will be told by email.`)) return;
    setBusy("withdraw");
    try {
      setOffer(await call(apiBase, token, `/offers/${offer.id}/withdraw`, { method: "POST" }));
      setMsg(`${name} withdrawn.`);
      onChanged && onChanged();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy("");
    }
  }

  const [statusLabel, statusClass] = STATUS[offer?.status || "draft"];

  return createPortal(
    <div className="ol-overlay" onClick={() => !busy && onClose()}>
      <div className="ol-editor" role="dialog" aria-modal="true" aria-labelledby="ol-ed-title" onClick={(e) => e.stopPropagation()}>
        <div className="ol-editor-top">
          <div>
            <h2 id="ol-ed-title">{name}</h2>
            <span className={"ol-badge " + statusClass}>{statusLabel}</span>
            {offer?.sent_at && <span className="ol-hint"> Sent {new Date(offer.sent_at).toLocaleDateString("en-IN")}{offer.viewed_at ? " · opened by candidate" : ""}</span>}
          </div>
          <button type="button" className="ol-x" onClick={onClose} aria-label="Close">✕</button>
        </div>

        {!fields && !error && <p className="ol-hint" style={{ padding: 20 }}>Loading...</p>}
        {fields && (
          <>
            <div className="ol-tabs">
              <button type="button" className={tab === "edit" ? "is-on" : ""} onClick={() => setTab("edit")}>Edit details</button>
              <button type="button" className={tab === "preview" ? "is-on" : ""} onClick={() => setTab("preview")}>Preview letter</button>
            </div>
            <div className={"ol-editor-grid show-" + tab}>
              <div className="ol-form">
                {loi && <p className="ol-note">A Letter of Intent tells the candidate you plan to hire them, before the formal offer. It isn't binding, and accepting it doesn't move them to Hired.</p>}
                {!loi && stage && !["offer", "hired", "interview"].includes(stage) && (
                  <p className="ol-note">This applicant is at the <b>{stage}</b> stage. Sending the offer moves them to <b>Offer</b>.</p>
                )}
                {offer?.status === "accepted" && <p className="ol-note ol-note-ok">✓ {fields.candidate_name} accepted this {loi ? "Letter of Intent" : "offer"}{offer.responded_at ? ` on ${new Date(offer.responded_at).toLocaleDateString("en-IN")}` : ""}.{offer.response_note ? ` Note: “${offer.response_note}”` : ""}</p>}
                {offer?.status === "declined" && <p className="ol-note ol-note-bad">{fields.candidate_name} declined this {loi ? "Letter of Intent" : "offer"}.{offer.response_note ? ` Note: “${offer.response_note}”` : ""} You can edit it and send it again.</p>}
                {loi && offer?.status === "accepted" && <p className="ol-note">Next step: close this and open <b>📄 Offer letter</b>. The details you filled in here are copied over.</p>}
                {FIELD_GROUPS.map(([title, list]) => (
                  <fieldset key={title} disabled={locked}>
                    <legend>{title}</legend>
                    <div className="ol-fields">
                      {list.map(([k, label, type]) => (
                        <label key={k} className="ol-field">
                          <span>{loi && LOI_LABELS[k] ? LOI_LABELS[k] : label}</span>
                          <input type={type || "text"} value={fields[k] || ""} onChange={(e) => setField(k, e.target.value)} />
                        </label>
                      ))}
                    </div>
                  </fieldset>
                ))}
                <fieldset disabled={locked}>
                  <legend>Letter text</legend>
                  <textarea
                    className="ol-textarea"
                    rows={14}
                    value={body}
                    onChange={(e) => { setBody(e.target.value); setBodyEdited(true); }}
                  />
                  <button type="button" className="ol-btn ol-btn-sm" onClick={() => { setBody(buildLetterBody(letterType, fields)); setBodyEdited(false); }}>
                    ↺ Rebuild text from the details above
                  </button>
                  {bodyEdited && <span className="ol-hint"> You've edited the text, so changing the details won't update it automatically.</span>}
                </fieldset>
              </div>
              <div className="ol-preview">
                <OfferDocument fields={fields} body={body} status={offer?.status} letterType={letterType} />
              </div>
            </div>
          </>
        )}

        {msg && <p className="ol-ok" role="status">{msg}</p>}
        {error && <p className="ol-error">{error}</p>}

        {fields && (
          <div className="ol-actions">
            <button type="button" className="ol-btn" onClick={printLetter}>⬇ Download PDF</button>
            {offer && ["sent", "accepted"].includes(offer.status) && (
              <button type="button" className="ol-btn ol-btn-danger-outline" onClick={withdraw} disabled={!!busy}>Withdraw</button>
            )}
            <span className="ol-spacer" />
            {!locked && <button type="button" className="ol-btn" onClick={() => save()} disabled={!!busy}>{busy === "save" ? "Saving..." : "Save draft"}</button>}
            {!locked && (
              <button type="button" className="ol-btn ol-btn-primary" onClick={() => setSendOpen(true)} disabled={!!busy}>
                {offer?.status === "sent" ? "Send again" : "Send to candidate"}
              </button>
            )}
          </div>
        )}

        {sendOpen && (
          <div className="ol-overlay ol-overlay-inner" onClick={() => setSendOpen(false)}>
            <div className="ol-confirm" onClick={(e) => e.stopPropagation()}>
              <h3>Send the {name.toLowerCase()} to {fields.candidate_name}?</h3>
              <p className="ol-hint">
                We'll email {email || "the candidate"} a message saying they've been selected, with a link to view, download and {loi ? "confirm" : "accept"} this letter.
                Their reply comes to you by email{fields.valid_until ? `, and they must answer by ${fmtLetterDate(fields.valid_until)}` : ""}.
              </p>
              <label className="ol-field">
                <span>Personal message (optional)</span>
                <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Congratulations! Please bring your original certificates on the joining day." />
              </label>
              <div className="ol-actions">
                <span className="ol-spacer" />
                <button type="button" className="ol-btn" onClick={() => setSendOpen(false)}>Cancel</button>
                <button type="button" className="ol-btn ol-btn-primary" onClick={send} disabled={!!busy}>{busy === "send" ? "Sending..." : `Send ${loi ? "LOI" : "offer"}`}</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

/* ---------------- Candidate: view & respond ---------------- */

function OfferView({ offer, onRespond, busy, error }) {
  const [declining, setDeclining] = useState(false);
  const [note, setNote] = useState("");
  const f = offer.fields || {};
  const loi = offer.letter_type === "loi";
  const canAnswer = offer.status === "sent" && !offer.expired;

  return (
    <div className="ol-view">
      {offer.status === "accepted" && (loi
        ? <p className="ol-note ol-note-ok">✓ You confirmed your interest. {f.company_name} will send your formal offer letter after checking your documents. Don't resign from your current job until you have the formal offer.</p>
        : <p className="ol-note ol-note-ok">✓ You accepted this offer. {f.company_name} has been told. Bring your documents on your joining day{f.joining_date ? ` (${fmtLetterDate(f.joining_date)})` : ""}.</p>)}
      {offer.status === "declined" && <p className="ol-note ol-note-bad">You declined this {loi ? "Letter of Intent" : "offer"}.</p>}
      {offer.status === "sent" && offer.expired && <p className="ol-note ol-note-bad">The date to reply has passed. Contact {f.company_name} if you're still interested.</p>}
      {canAnswer && <p className="ol-note">🎉 Congratulations! {f.company_name} has selected you{loi ? " and sent you a Letter of Intent. Your formal offer letter follows after your documents are checked" : ""}. Please reply by <b>{fmtLetterDate(f.valid_until)}</b>.</p>}
      <OfferDocument fields={f} body={offer.body} status={offer.status} letterType={offer.letter_type} />
      {error && <p className="ol-error">{error}</p>}
      <div className="ol-actions">
        <button type="button" className="ol-btn" onClick={printLetter}>⬇ Download PDF</button>
        <span className="ol-spacer" />
        {canAnswer && !declining && (
          <>
            <button type="button" className="ol-btn ol-btn-danger-outline" onClick={() => setDeclining(true)} disabled={busy}>Decline</button>
            <button type="button" className="ol-btn ol-btn-primary" onClick={() => onRespond("accept", note)} disabled={busy}>{busy ? "Sending..." : loi ? "Confirm my interest" : "Accept offer"}</button>
          </>
        )}
      </div>
      {canAnswer && declining && (
        <div className="ol-decline">
          <label className="ol-field">
            <span>Tell {f.company_name} why (optional)</span>
            <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. I've accepted another offer" />
          </label>
          <div className="ol-actions">
            <span className="ol-spacer" />
            <button type="button" className="ol-btn" onClick={() => setDeclining(false)}>Back</button>
            <button type="button" className="ol-btn ol-btn-danger" onClick={() => onRespond("decline", note)} disabled={busy}>{loi ? "Not interested" : "Decline offer"}</button>
          </div>
        </div>
      )}
      <p className="ol-hint" style={{ marginTop: 10 }}>⚠ Never pay anyone for a job offer. If {f.company_name || "anyone"} asks you for money, report it to info@coretechtalents.com.</p>
    </div>
  );
}

export function CandidateOffers({ apiBase, token }) {
  const [offers, setOffers] = useState([]);
  const [open, setOpen] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    call(apiBase, token, "/offers/candidate").then(setOffers).catch(() => {});
  }, [apiBase, token]);

  async function respond(decision, note) {
    setBusy(true);
    setError("");
    try {
      const o = await call(apiBase, token, `/offers/candidate/${open.id}/respond`, { method: "POST", body: JSON.stringify({ decision, note: note || null }) });
      setOffers((list) => list.map((x) => (x.id === o.id ? o : x)));
      setOpen(o);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  if (offers.length === 0) return null;

  return (
    <>
      {offers.map((o) => {
        const f = o.fields || {};
        const [label, cls] = STATUS[o.status] || STATUS.sent;
        return (
          <div key={o.id} className={"ol-callout" + (o.status === "sent" ? " is-new" : "")}>
            <div>
              <strong>{o.status === "sent" ? (o.letter_type === "loi" ? "🎉 You've been selected! " : "🎉 You've got an offer! ") : ""}{f.designation} at {f.company_name}</strong>
              <span>
                <span className={"ol-badge " + cls}>{LETTER_NAME[o.letter_type || "offer"]} · {o.status === "sent" ? "waiting for your reply" : label.toLowerCase()}</span>
                {o.status === "sent" && f.valid_until && !o.expired && ` Reply by ${fmtLetterDate(f.valid_until)}`}
              </span>
            </div>
            <button type="button" className="ol-btn ol-btn-primary" onClick={() => { setError(""); setOpen(o); }}>View {o.letter_type === "loi" ? "Letter of Intent" : "offer letter"}</button>
          </div>
        );
      })}
      {open && createPortal(
        <div className="ol-overlay" onClick={() => !busy && setOpen(null)}>
          <div className="ol-editor ol-editor-narrow" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className="ol-editor-top">
              <h2>Your {open.letter_type === "loi" ? "Letter of Intent" : "offer letter"}</h2>
              <button type="button" className="ol-x" onClick={() => setOpen(null)} aria-label="Close">✕</button>
            </div>
            <OfferView offer={open} onRespond={respond} busy={busy} error={error} />
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

/* ---------------- Public link: /offer/:token ---------------- */

export function OfferPage({ apiBase }) {
  const { token } = useParams();
  const [offer, setOffer] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [respondError, setRespondError] = useState("");

  useEffect(() => {
    call(apiBase, null, `/offers/view/${token}`).then(setOffer).catch((e) => setError(e.message));
  }, [apiBase, token]);

  async function respond(decision, note) {
    setBusy(true);
    setRespondError("");
    try {
      setOffer(await call(apiBase, null, `/offers/view/${token}/respond`, { method: "POST", body: JSON.stringify({ decision, note: note || null }) }));
    } catch (e) {
      setRespondError(e.message);
    } finally {
      setBusy(false);
    }
  }

  const title = useMemo(() => (offer ? `${offer.fields?.designation || "Offer"} · ${offer.fields?.company_name || ""}` : ""), [offer]);

  return (
    <div className="ol-public">
      <div className="ol-public-inner">
        <Link to="/" className="ol-back">← CoreTech Talents</Link>
        <h1>{offer ? (offer.letter_type === "loi" ? "Your Letter of Intent" : "Your offer letter") : "Your letter"}</h1>
        {title && <p className="ol-public-sub">{title}</p>}
        {!offer && !error && <p className="ol-public-sub">Loading...</p>}
        {error && <div className="ol-card"><p className="ol-error">{error}</p><Link to="/?login=candidate" className="ol-btn ol-btn-primary">Log in</Link></div>}
        {offer && <div className="ol-card"><OfferView offer={offer} onRespond={respond} busy={busy} error={respondError} /></div>}
      </div>
    </div>
  );
}
