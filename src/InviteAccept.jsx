import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "./AdminConsole.css";

// Public page for candidates added by the Super Admin: /invite/:token

export default function InviteAccept({ apiBase }) {
  const { token } = useParams();
  const [info, setInfo] = useState(null);
  const [error, setError] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [age, setAge] = useState(false);
  const [terms, setTerms] = useState(false);
  const [alerts, setAlerts] = useState(false);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [done, setDone] = useState("");

  useEffect(() => {
    fetch(`${apiBase}/invites/${encodeURIComponent(token)}`)
      .then(async (r) => {
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.detail || "This invite link is not valid.");
        return d;
      })
      .then(setInfo)
      .catch((e) => setError(e.message));
  }, [apiBase, token]);

  async function accept(e) {
    e.preventDefault();
    setFormError("");
    if (password.length < 8) return setFormError("Password must be at least 8 characters.");
    if (password !== password2) return setFormError("The two passwords don't match.");
    setBusy(true);
    try {
      const r = await fetch(`${apiBase}/invites/${encodeURIComponent(token)}/accept`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, accept_terms: terms, confirm_age: age, marketing_consent: alerts }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(typeof d.detail === "string" ? d.detail : "Something went wrong. Please try again.");
      try {
        localStorage.setItem("candidate_token", d.access_token);
      } catch {
        /* storage blocked: they can log in normally */
      }
      setDone("accepted");
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function decline() {
    setBusy(true);
    try {
      const r = await fetch(`${apiBase}/invites/${encodeURIComponent(token)}/decline`, { method: "POST" });
      if (!r.ok) throw new Error("Couldn't delete your details. Please email info@coretechtalents.com.");
      setDone("declined");
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  }

  let content;
  if (done === "accepted") {
    content = (
      <>
        <div className="inv-head"><small>All set</small><h1>Your profile is active 🎉</h1><p>Recruiters can now find you. Add your resume and more details to stand out.</p></div>
        <div className="inv-body"><div className="inv-actions"><a className="ac-btn" href="/">Go to my profile</a></div></div>
      </>
    );
  } else if (done === "declined") {
    content = (
      <>
        <div className="inv-head"><small>Deleted</small><h1>Your details have been deleted</h1><p>We won't contact you again. If you change your mind, you can sign up any time.</p></div>
        <div className="inv-body"><div className="inv-actions"><Link className="ac-btn ac-btn-ghost" to="/">Visit CoreTech Talents</Link></div></div>
      </>
    );
  } else if (error) {
    content = (
      <>
        <div className="inv-head"><small>Invite</small><h1>Link not valid</h1><p>{error}</p></div>
        <div className="inv-body"><div className="inv-actions"><Link className="ac-btn" to="/?login=candidate">Log in or sign up</Link></div></div>
      </>
    );
  } else if (!info) {
    content = <div className="inv-head"><p>Loading your invite...</p></div>;
  } else {
    const first = (info.full_name || "").split(" ")[0];
    content = (
      <>
        <div className="inv-head">
          <small>CoreTech Talents</small>
          <h1>Hi {first}, activate your profile</h1>
          <p>We've prepared a free job profile with the details you shared with us. <b>It isn't visible to any employer</b> until you activate it.</p>
        </div>
        <form className="inv-body" onSubmit={accept}>
          <div className="inv-details">
            <div><span>Name</span><b>{info.full_name}</b></div>
            <div><span>Email</span><b>{info.email}</b></div>
            {Object.entries(info.details || {}).map(([k, v]) => (
              <div key={k}><span>{k}</span><b>{v}</b></div>
            ))}
          </div>
          <p className="inv-note" style={{ marginTop: -6, marginBottom: 14 }}>You can correct any of these after you log in.</p>

          <div className="ac-field">
            <label htmlFor="inv-p1">Create a password</label>
            <input id="inv-p1" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" />
          </div>
          <div className="ac-field">
            <label htmlFor="inv-p2">Confirm password</label>
            <input id="inv-p2" type="password" autoComplete="new-password" value={password2} onChange={(e) => setPassword2(e.target.value)} />
          </div>

          <label className="ac-check">
            <input type="checkbox" checked={age} onChange={(e) => setAge(e.target.checked)} />
            <span>I confirm I am 18 years of age or older.</span>
          </label>
          <label className="ac-check">
            <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
            <span>
              I agree to the <a href="/terms-of-service" target="_blank" rel="noopener noreferrer">Terms of Service</a> and consent to CoreTech Talents
              processing my details as described in the <a href="/privacy-policy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>, including showing my profile to approved recruiters.
            </span>
          </label>
          <label className="ac-check">
            <input type="checkbox" checked={alerts} onChange={(e) => setAlerts(e.target.checked)} />
            <span>Send me job alerts by email (optional).</span>
          </label>

          {formError && <div className="ac-msg err">{formError}</div>}

          <div className="inv-actions">
            <button type="submit" className="ac-btn" disabled={busy || !age || !terms}>{busy ? "Activating..." : "Activate my profile"}</button>
            <button type="button" className="inv-decline" disabled={busy} onClick={decline}>This isn't me / delete my details</button>
          </div>
          <p className="inv-note">If you don't activate your profile, your details are deleted automatically after 30 days.</p>
        </form>
      </>
    );
  }

  return (
    <div className="inv-wrap">
      <div className="inv-card">{content}</div>
    </div>
  );
}
