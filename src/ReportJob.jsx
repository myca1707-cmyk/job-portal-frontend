import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import "./ReportJob.css";

// "Report this job" link + form. Used on job cards, the job page and the candidate job drawer.
// Reports go to the Super Admin console (Job reports).

const REASONS = [
  { key: "asked_money", icon: "₹", title: "Asked for money", hint: "Registration fee, training fee, deposit, uniform charge..." },
  { key: "fake_job", icon: "⚠", title: "Fake job or company", hint: "Company doesn't exist, job isn't real, wrong address" },
  { key: "wrong_jd", icon: "≠", title: "Job details are wrong", hint: "Salary, role, location or timings are different from the post" },
  { key: "cheating", icon: "⛔", title: "Cheating or fraud", hint: "Asked for OTP, bank details, documents to misuse" },
  { key: "harassment", icon: "✋", title: "Harassment", hint: "Abusive, threatening or inappropriate behaviour" },
  { key: "other", icon: "…", title: "Something else", hint: "Anything else that looks wrong" },
];

const PLACEHOLDERS = {
  asked_money: "e.g. The HR asked me to pay ₹2,000 on GPay as a registration fee before the interview.",
  fake_job: "e.g. I visited the address given and there is no such company there.",
  wrong_jd: "e.g. The post says ₹30,000 salary but in the interview they offered ₹12,000 for a different role.",
  cheating: "e.g. They asked for my bank OTP / Aadhaar photo saying it's for the offer letter.",
  harassment: "Tell us what happened. Only our team will read this.",
  other: "Tell us what happened.",
};

function ReportModal({ job, apiBase, token, onClose }) {
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(null);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (!reason) return setError("Please choose what's wrong.");
    if (details.trim().length < 10) return setError("Please describe what happened (at least 10 characters).");
    setBusy(true);
    try {
      const res = await fetch(`${apiBase}/jobs/${job.id}/report`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({
          reason,
          details: details.trim(),
          reporter_name: token ? undefined : name.trim() || undefined,
          reporter_contact: token ? undefined : contact.trim() || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 429) throw new Error("You've sent several reports recently. Please try again later or email info@coretechtalents.com.");
      if (!res.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Couldn't send your report. Please try again.");
      setDone(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const serious = reason === "asked_money" || reason === "cheating";

  return createPortal(
    <div className="rj-overlay" onClick={onClose} role="presentation">
      <div className="rj-modal" role="dialog" aria-modal="true" aria-labelledby="rj-title" onClick={(e) => e.stopPropagation()}>
        <div className="rj-head">
          <button type="button" className="rj-close" onClick={onClose} aria-label="Close">×</button>
          <span className="rj-shield" aria-hidden="true">🛡️</span>
          <h2 id="rj-title">{done ? "Thanks for telling us" : "Report this job"}</h2>
          <p>{done ? done.message : <>Help keep CoreTech Talents safe. Our team reviews every report about <b>{job.title}</b>{job.company_name ? ` at ${job.company_name}` : ""}.</>}</p>
        </div>

        {done ? (
          <div className="rj-body">
            <div className="rj-safety">
              <strong>Stay safe</strong>
              <ul>
                <li>Never pay money to get a job, interview or training.</li>
                <li>Never share OTPs, bank details or passwords.</li>
                <li>If you've lost money, call <b>1930</b> or report at <b>cybercrime.gov.in</b> right away.</li>
              </ul>
            </div>
            <button type="button" className="rj-submit" onClick={onClose}>Close</button>
          </div>
        ) : (
          <form className="rj-body" onSubmit={submit}>
            <p className="rj-label">What's wrong?</p>
            <div className="rj-reasons" role="radiogroup">
              {REASONS.map((r) => (
                <button
                  type="button"
                  key={r.key}
                  role="radio"
                  aria-checked={reason === r.key}
                  className={"rj-reason" + (reason === r.key ? " is-on" : "")}
                  onClick={() => setReason(r.key)}
                >
                  <span className="rj-ico" aria-hidden="true">{r.icon}</span>
                  <span>
                    <strong>{r.title}</strong>
                    <small>{r.hint}</small>
                  </span>
                </button>
              ))}
            </div>

            {serious && (
              <div className="rj-alert">
                <b>Don't pay or share anything.</b> Genuine employers on CoreTech Talents never ask for money, OTPs or bank details.
                If you've already lost money, call <b>1930</b> (National Cyber Crime Helpline).
              </div>
            )}

            <label className="rj-label" htmlFor="rj-details">What happened?</label>
            <textarea
              id="rj-details"
              rows={4}
              maxLength={2000}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder={PLACEHOLDERS[reason] || "Tell us what happened."}
            />
            <span className="rj-count">{details.length}/2000</span>

            {!token && (
              <div className="rj-two">
                <div>
                  <label className="rj-label" htmlFor="rj-name">Your name <i>(optional)</i></label>
                  <input id="rj-name" value={name} maxLength={150} onChange={(e) => setName(e.target.value)} />
                </div>
                <div>
                  <label className="rj-label" htmlFor="rj-contact">Phone or email <i>(optional)</i></label>
                  <input id="rj-contact" value={contact} maxLength={150} onChange={(e) => setContact(e.target.value)} placeholder="So we can follow up" />
                </div>
              </div>
            )}

            {error && <div className="rj-error">{error}</div>}

            <button type="submit" className="rj-submit" disabled={busy}>{busy ? "Sending..." : "Send report"}</button>
            <p className="rj-fine">
              Only the CoreTech Talents team sees your report; the recruiter doesn't see who reported. See our{" "}
              <a href="/privacy-policy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>.
            </p>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}

export default function ReportJobButton({ job, apiBase, token, className = "" }) {
  const [open, setOpen] = useState(false);
  const authToken = token ?? (() => {
    try {
      return localStorage.getItem("candidate_token");
    } catch {
      return null;
    }
  })();

  return (
    <>
      <button
        type="button"
        className={"rj-trigger " + className}
        onClick={(e) => { e.stopPropagation(); setOpen(true); }}
        title="Report this job"
      >
        <span aria-hidden="true">⚑</span> Report job
      </button>
      {open && <ReportModal job={job} apiBase={apiBase} token={authToken} onClose={() => setOpen(false)} />}
    </>
  );
}
