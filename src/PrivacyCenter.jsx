// PrivacyCenter.jsx — "Privacy & data" for candidates and recruiters (DPDP Act 2023 rights),
// the TermsGate that asks logged-in users to accept new Terms / confirm 18+,
// and the public /data-request page for rights requests and grievances.

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import "./Privacy.css";

export const REQUEST_TYPES = [
  ["access", "See a summary of my data"],
  ["correction", "Correct or update my data"],
  ["erasure", "Delete my data"],
  ["withdraw_consent", "Withdraw my consent"],
  ["nomination", "Nominate someone to act for me"],
  ["grievance", "Complaint / grievance"],
  ["other", "Something else"],
];

const STATUS_LABEL = { open: "Received", in_progress: "In progress", resolved: "Resolved", rejected: "Closed" };

function fmtDate(iso, withTime = false) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString("en-IN", withTime
      ? { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }
      : { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return iso;
  }
}

async function call(apiBase, token, path, opts = {}) {
  const headers = { ...(opts.body ? { "Content-Type": "application/json" } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) };
  const res = await fetch(`${apiBase}${path}`, { ...opts, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const d = data.detail;
    throw new Error(Array.isArray(d) ? d.map((x) => x.msg).join(", ") : d || `Something went wrong (${res.status})`);
  }
  return data;
}

function Toggle({ checked, onChange, disabled, label, hint }) {
  return (
    <label className={"pv-toggle" + (disabled ? " is-disabled" : "")}>
      <span className="pv-toggle-text">
        <strong>{label}</strong>
        {hint && <small>{hint}</small>}
      </span>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span className="pv-switch" aria-hidden="true" />
    </label>
  );
}

/* ===================== Rights request form (shared) ===================== */

export function RequestForm({ apiBase, token, defaultName = "", defaultEmail = "", onSent }) {
  const [name, setName] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [type, setType] = useState("access");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  useEffect(() => { setName((n) => n || defaultName); setEmail((e) => e || defaultEmail); }, [defaultName, defaultEmail]);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setDone("");
    if (details.trim().length < 10) {
      setError("Please describe your request in a little more detail.");
      return;
    }
    setBusy(true);
    try {
      const res = await call(apiBase, token, "/privacy/requests", {
        method: "POST",
        body: JSON.stringify({ name, email, request_type: type, details }),
      });
      setDone(res.message);
      setDetails("");
      onSent && onSent();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="pv-form" onSubmit={submit}>
      <div className="pv-grid2">
        <label className="pv-field">
          <span>Your name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={150} />
        </label>
        <label className="pv-field">
          <span>Email (the one you use on CoreTech Talents)</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
      </div>
      <label className="pv-field">
        <span>What do you need?</span>
        <select value={type} onChange={(e) => setType(e.target.value)}>
          {REQUEST_TYPES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
      </label>
      <label className="pv-field">
        <span>Details</span>
        <textarea
          rows={4}
          value={details}
          maxLength={4000}
          onChange={(e) => setDetails(e.target.value)}
          placeholder={type === "nomination"
            ? "Name, relationship and email of the person who can use your rights if you die or can't act yourself."
            : "Tell us what you need. For corrections, say what is wrong and what it should be."}
        />
      </label>
      {error && <p className="pv-error">{error}</p>}
      {done && <p className="pv-ok">{done}</p>}
      <div className="pv-row-end">
        <button type="submit" className="pv-btn pv-btn-primary" disabled={busy}>{busy ? "Sending..." : "Send request"}</button>
      </div>
      <p className="pv-small">We acknowledge requests within 24 hours and reply within 15 days. We may ask you to confirm your identity first.</p>
    </form>
  );
}

/* ===================== Privacy & data page ===================== */

export default function PrivacyCenter({ apiBase, token, role = "candidate", onLogout }) {
  const [status, setStatus] = useState(null);
  const [me, setMe] = useState(null);
  const [viewers, setViewers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [exporting, setExporting] = useState(false);

  const load = useCallback(() => {
    call(apiBase, token, "/privacy/me").then(setStatus).catch((e) => setError(e.message));
    call(apiBase, token, role === "recruiter" ? "/recruiters/me" : "/candidates/me").then(setMe).catch(() => {});
    call(apiBase, token, "/privacy/me/requests").then(setRequests).catch(() => {});
    if (role === "candidate") call(apiBase, token, "/privacy/me/viewers").then(setViewers).catch(() => {});
  }, [apiBase, token, role]);

  useEffect(() => { load(); }, [load]);

  async function setConsent(patch, okText) {
    setSaving(true);
    setError("");
    try {
      setStatus(await call(apiBase, token, "/privacy/me/consents", { method: "PUT", body: JSON.stringify(patch) }));
      setMsg(okText);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function downloadData() {
    setExporting(true);
    setError("");
    try {
      const data = await call(apiBase, token, "/privacy/me/export");
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `coretech-talents-my-data-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e.message);
    } finally {
      setExporting(false);
    }
  }

  async function requestDeletion() {
    setDeleting(true);
    setDeleteError("");
    try {
      const res = await call(apiBase, token, "/privacy/me/delete", { method: "POST", body: JSON.stringify({ password }) });
      setDeleteOpen(false);
      setPassword("");
      setMsg(res.detail);
      load();
    } catch (e) {
      setDeleteError(e.message);
    } finally {
      setDeleting(false);
    }
  }

  async function keepAccount() {
    try {
      setStatus(await call(apiBase, token, "/privacy/me/cancel-deletion", { method: "POST" }));
      setMsg("Great, your account is kept and visible again.");
    } catch (e) {
      setError(e.message);
    }
  }

  if (!status) {
    return <div className="pv-page">{error ? <p className="pv-error">{error}</p> : <p className="pv-muted">Loading your privacy settings...</p>}</div>;
  }

  const isCandidate = role === "candidate";
  const graceDays = status.deletion_grace_days || 30;

  return (
    <div className="pv-page">
      {status.deletion_scheduled_for && (
        <div className="pv-alert pv-alert-danger">
          <div>
            <strong>Your account will be deleted on {fmtDate(status.deletion_scheduled_for)}.</strong>
            <p>{isCandidate ? "Recruiters can't see your profile any more." : "After that date your account, job posts and their applications are erased."} Changed your mind?</p>
          </div>
          <button type="button" className="pv-btn pv-btn-primary" onClick={keepAccount}>Keep my account</button>
        </div>
      )}
      {msg && <p className="pv-ok" role="status">{msg}</p>}
      {error && <p className="pv-error">{error}</p>}

      <section className="pv-card">
        <h2>Your choices</h2>
        <p className="pv-muted">You can change these any time. Turning something off is as easy as turning it on.</p>
        {isCandidate && (
          <Toggle
            label="Show my profile to recruiters"
            hint="Turn off to withdraw consent: your profile disappears from recruiter search right away. Jobs you already applied to still see your application."
            checked={!status.profile_hidden}
            disabled={saving || Boolean(status.deletion_scheduled_for)}
            onChange={(on) => setConsent({ profile_hidden: !on }, on ? "Your profile is visible to recruiters again." : "Your profile is now hidden from recruiters.")}
          />
        )}
        {isCandidate && (
          <Toggle
            label="Job alert emails"
            hint="Weekly emails with new jobs that match your profile."
            checked={Boolean(status.job_alerts_opt_in)}
            disabled={saving}
            onChange={(on) => setConsent({ job_alerts_opt_in: on }, on ? "Job alerts turned on." : "Job alerts turned off.")}
          />
        )}
        <Toggle
          label="Career tips and newsletter"
          hint="Occasional updates from CoreTech Talents. Account and security emails are always sent."
          checked={Boolean(status.marketing_consent)}
          disabled={saving}
          onChange={(on) => setConsent({ marketing_consent: on }, on ? "Newsletter turned on." : "Newsletter turned off.")}
        />
        <p className="pv-small">
          You agreed to the <Link to="/privacy-policy" target="_blank" rel="noopener noreferrer">Privacy Policy</Link> and{" "}
          <Link to="/terms-of-service" target="_blank" rel="noopener noreferrer">Terms of Service</Link>
          {status.accepted_at ? <> (version {status.accepted_version}) on {fmtDate(status.accepted_at)}</> : null}.
        </p>
      </section>

      {isCandidate && (
        <section className="pv-card">
          <h2>Who opened your profile</h2>
          <p className="pv-muted">Every time a recruiter opens your full profile or downloads your resume, we record it.</p>
          {viewers.length === 0 ? (
            <p className="pv-empty">No recruiter has opened your profile yet.</p>
          ) : (
            <ul className="pv-list">
              {viewers.slice(0, 30).map((v, i) => (
                <li key={i}>
                  <strong>{v.who}</strong>
                  <span>{v.what}</span>
                  <time>{fmtDate(v.when, true)}</time>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section className="pv-card">
        <h2>Download your data</h2>
        <p className="pv-muted">Get a copy of everything we hold about you{isCandidate ? ", including your applications and who has seen your profile" : ", including your job posts"}.</p>
        <button type="button" className="pv-btn" onClick={downloadData} disabled={exporting}>{exporting ? "Preparing..." : "⬇ Download my data"}</button>
      </section>

      <section className="pv-card">
        <h2>Ask us something or make a complaint</h2>
        <p className="pv-muted">Use this for corrections we can't make from your profile, a summary of your data, naming a nominee, or a complaint to our Grievance Officer.</p>
        <RequestForm apiBase={apiBase} token={token} defaultName={me?.full_name || ""} defaultEmail={me?.email || ""} onSent={load} />
        {requests.length > 0 && (
          <>
            <h3 className="pv-subhead">Your requests</h3>
            <ul className="pv-requests">
              {requests.map((r) => (
                <li key={r.id}>
                  <div className="pv-req-top">
                    <strong>#{r.id} · {r.type_label}</strong>
                    <span className={"pv-badge pv-badge-" + r.status}>{STATUS_LABEL[r.status] || r.status}</span>
                  </div>
                  <small>Sent {fmtDate(r.created_at)}{r.status === "open" || r.status === "in_progress" ? ` · reply due by ${fmtDate(r.due_at)}` : ""}</small>
                  {r.response && <p className="pv-reply"><b>Our reply:</b> {r.response}</p>}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {!status.deletion_scheduled_for && (
        <section className="pv-card pv-card-danger">
          <h2>Delete your account</h2>
          <p className="pv-muted">
            Your account is hidden straight away and permanently erased after {graceDays} days
            {isCandidate ? " (profile, resume, applications, interviews and assessment results)" : " (account, job posts and the applications on them)"}.
            Log in during those {graceDays} days to change your mind. We also delete accounts that stay unused for 1 year, after an email warning.
          </p>
          <button type="button" className="pv-btn pv-btn-danger-outline" onClick={() => { setDeleteOpen(true); setDeleteError(""); }}>Delete my account</button>
        </section>
      )}

      {deleteOpen && createPortal(
        <div className="pv-overlay" onClick={() => !deleting && setDeleteOpen(false)}>
          <div className="pv-modal" role="dialog" aria-modal="true" aria-labelledby="pv-del-title" onClick={(e) => e.stopPropagation()}>
            <h3 id="pv-del-title">Delete your account?</h3>
            <p className="pv-muted">It will be hidden now and erased for good on {fmtDate(new Date(Date.now() + graceDays * 86400000).toISOString())}. Until then you can log in and keep it.</p>
            <label className="pv-field">
              <span>Enter your password to confirm</span>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" autoFocus />
            </label>
            {deleteError && <p className="pv-error">{deleteError}</p>}
            <div className="pv-row-end">
              <button type="button" className="pv-btn" onClick={() => setDeleteOpen(false)} disabled={deleting}>Cancel</button>
              <button type="button" className="pv-btn pv-btn-danger" onClick={requestDeletion} disabled={deleting || !password}>
                {deleting ? "Deleting..." : "Delete my account"}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {onLogout && <p className="pv-small" style={{ textAlign: "center" }}>Need help? Write to info@coretechtalents.com</p>}
    </div>
  );
}

/* ===================== Terms gate (shown over the dashboards) ===================== */

export function TermsGate({ apiBase, token, onLogout, onOpenPrivacy }) {
  const [status, setStatus] = useState(null);
  const [agree, setAgree] = useState(false);
  const [adult, setAdult] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [deletionSeen, setDeletionSeen] = useState(false);

  useEffect(() => {
    call(apiBase, token, "/privacy/me").then(setStatus).catch(() => setStatus(null));
  }, [apiBase, token]);

  if (!status) return null;

  async function accept() {
    setBusy(true);
    setError("");
    try {
      setStatus(await call(apiBase, token, "/privacy/me/accept-terms", { method: "POST", body: JSON.stringify({ accept_terms: agree, age_confirmed: adult }) }));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function keep() {
    try {
      setStatus(await call(apiBase, token, "/privacy/me/cancel-deletion", { method: "POST" }));
    } catch (e) {
      setError(e.message);
    }
  }

  if (status.needs_acceptance) {
    const isNew = !status.accepted_version;
    return createPortal(
      <div className="pv-overlay pv-overlay-solid">
        <div className="pv-modal" role="dialog" aria-modal="true" aria-labelledby="pv-terms-title">
          <h3 id="pv-terms-title">{isNew ? "Please confirm before you continue" : "We've updated our Terms and Privacy Policy"}</h3>
          <p className="pv-muted">
            To keep using CoreTech Talents, please read and accept our current{" "}
            <Link to="/privacy-policy" target="_blank" rel="noopener noreferrer">Privacy Policy</Link> and{" "}
            <Link to="/terms-of-service" target="_blank" rel="noopener noreferrer">Terms of Service</Link>
            {" "}(version {status.current_version}). They explain how we use your data, your rights, and the rules for using the portal.
          </p>
          <label className="pv-check">
            <input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} />
            <span>I confirm I am 18 years of age or older.</span>
          </label>
          <label className="pv-check">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span>I have read and agree to the Privacy Policy and Terms of Service.</span>
          </label>
          {error && <p className="pv-error">{error}</p>}
          <div className="pv-row-end">
            <button type="button" className="pv-btn" onClick={onLogout}>Log out</button>
            <button type="button" className="pv-btn pv-btn-primary" onClick={accept} disabled={busy || !agree || !adult}>
              {busy ? "Saving..." : "Accept and continue"}
            </button>
          </div>
          <p className="pv-small">Under 18, or don't agree? Log out and write to info@coretechtalents.com, and we'll delete your account.</p>
        </div>
      </div>,
      document.body
    );
  }

  if (status.deletion_scheduled_for && !deletionSeen) {
    return createPortal(
      <div className="pv-overlay" onClick={() => setDeletionSeen(true)}>
        <div className="pv-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
          <h3>Your account is scheduled for deletion</h3>
          <p className="pv-muted">It will be permanently erased on <b>{fmtDate(status.deletion_scheduled_for)}</b>. Do you want to keep it?</p>
          {error && <p className="pv-error">{error}</p>}
          <div className="pv-row-end">
            <button type="button" className="pv-btn" onClick={() => { setDeletionSeen(true); onOpenPrivacy && onOpenPrivacy(); }}>Continue with deletion</button>
            <button type="button" className="pv-btn pv-btn-primary" onClick={keep}>Keep my account</button>
          </div>
        </div>
      </div>,
      document.body
    );
  }

  return null;
}

/* ===================== Public page: /data-request ===================== */

export function DataRequestPage({ apiBase }) {
  return (
    <div className="pv-public">
      <div className="pv-public-inner">
        <Link to="/" className="pv-back">← Back to home</Link>
        <h1>Your data rights</h1>
        <p className="pv-muted">
          Under India's Digital Personal Data Protection Act, 2023, you can ask for a summary of your data, correct it, delete it,
          withdraw consent, name a nominee, or complain to our Grievance Officer. Logged in? You can do most of this yourself under
          <b> Privacy &amp; data</b> in your dashboard.
        </p>
        <div className="pv-card">
          <RequestForm apiBase={apiBase} />
        </div>
        <p className="pv-small">
          Read our <Link to="/privacy-policy">Privacy Policy</Link>. If you're not satisfied with our reply, you can complain to the Data Protection Board of India.
        </p>
      </div>
    </div>
  );
}
