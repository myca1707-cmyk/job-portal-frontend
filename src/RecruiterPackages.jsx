import { useEffect, useState } from "react";
import "./RecruiterPackages.css";

// Recruiter "Packages" tab: current plan, CT token balance, the 4 packages and request flow.

const ICONS = { p1: "🚀", p2: "🔎", p3: "🛡️", p4: "🏫" };
const ALL_FEATURES = ["post_jobs", "search", "assessments", "interviews", "campus"];

function fmtDate(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return iso;
  }
}

function daysLeft(iso) {
  if (!iso) return null;
  return Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000));
}

const STATUS_TEXT = {
  trial: ["Free trial", "rp-s-trial"],
  active: ["Active", "rp-s-active"],
  paused: ["Paused", "rp-s-paused"],
  expired: ["Trial ended", "rp-s-off"],
  cancelled: ["No package", "rp-s-off"],
};

const KIND_TEXT = {
  trial_grant: "Free trial tokens",
  monthly_grant: "Monthly top-up",
  package_approved: "Package approved",
  profile_view: "Opened a candidate profile",
  admin_adjust: "Adjusted by CoreTech Talents",
  expired: "Unused tokens expired",
};

export function TokenChip({ plan, onClick, dark = false }) {
  if (!plan) return null;
  const off = !["trial", "active"].includes(plan.status);
  return (
    <button type="button" className={"rp-chip" + (dark ? " is-dark" : "") + (off ? " is-off" : "")} onClick={onClick} title="CT tokens">
      <span className="rp-coin" aria-hidden="true">CT</span>
      <b>{off ? 0 : plan.tokens_balance}</b>
      <span className="rp-chip-label">tokens</span>
    </button>
  );
}

export function LockedFeature({ label, plan, onOpenPackages }) {
  const msg =
    plan?.status === "expired" ? "Your 2-day free trial has ended."
      : plan?.status === "paused" ? "Your package is paused by CoreTech Talents."
        : plan?.status === "cancelled" ? "You don't have an active package."
          : `${label} isn't included in your current package.`;
  return (
    <div className="rp-locked">
      <div className="rp-locked-ico" aria-hidden="true">🔒</div>
      <h3>{label} is locked</h3>
      <p>{msg} Choose a package and our team will switch it on for you. Packages are free.</p>
      <button type="button" className="rp-btn" onClick={onOpenPackages}>See packages</button>
    </div>
  );
}

export function TokenConfirm({ name, balance, onConfirm, onCancel, busy }) {
  return (
    <div className="rp-overlay" onClick={onCancel}>
      <div className="rp-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="rp-coin is-big" aria-hidden="true">CT</div>
        <h3>Open {name ? `${name}'s` : "this"} full profile?</h3>
        <p>This uses <b>1 CT token</b> and shows their contact details and resume. Opening the same person again this month is free.</p>
        {balance != null && <p className="rp-modal-bal">You have <b>{balance}</b> tokens left.</p>}
        <div className="rp-modal-actions">
          <button type="button" className="rp-btn is-ghost" onClick={onCancel}>Cancel</button>
          <button type="button" className="rp-btn" disabled={busy || balance === 0} onClick={onConfirm}>{busy ? "Opening..." : "Use 1 token"}</button>
        </div>
      </div>
    </div>
  );
}

export default function RecruiterPackages({ apiBase, token, planData, onChanged }) {
  const [history, setHistory] = useState([]);
  const [asking, setAsking] = useState(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${apiBase}/recruiter/plan/history`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.json() : []))
      .then((h) => setHistory(Array.isArray(h) ? h : []))
      .catch(() => {});
  }, [apiBase, token, planData]);

  if (!planData) return <p className="rp-muted">Loading your package...</p>;
  const { plan, packages, pending_request: pending, last_decision: last, feature_labels: labels } = planData;
  const [statusLabel, statusCls] = STATUS_TEXT[plan.status] || [plan.status, "rp-s-off"];
  const live = ["trial", "active"].includes(plan.status);
  const cap = plan.status === "trial" ? (planData.trial?.tokens || plan.tokens_balance) : plan.monthly_tokens || 1;
  const pct = live ? Math.min(100, Math.round((plan.tokens_balance / cap) * 100)) : 0;

  async function sendRequest() {
    setBusy(true);
    setError("");
    try {
      const r = await fetch(`${apiBase}/recruiter/plan/request`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ package_code: asking.code, note: note.trim() || undefined }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(typeof d.detail === "string" ? d.detail : "Couldn't send the request");
      setMsg(d.message);
      setAsking(null);
      setNote("");
      onChanged();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function cancelRequest() {
    setBusy(true);
    try {
      await fetch(`${apiBase}/recruiter/plan/request`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      setMsg("Request cancelled");
      onChanged();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rp-wrap">
      {/* Current plan */}
      <section className="rp-hero">
        <div className="rp-hero-left">
          <span className={"rp-status " + statusCls}>{statusLabel}</span>
          <h2>{plan.status === "trial" ? "Free trial · all features" : live || plan.status === "paused" ? `${plan.package_name} package` : "Choose a package to continue"}</h2>
          <p>
            {plan.status === "trial" && <>Your trial ends on <b>{fmtDate(plan.trial_ends_at)}</b> ({daysLeft(plan.trial_ends_at)} days left). Request a package below to keep going.</>}
            {plan.status === "active" && <>Tokens top up to <b>{plan.monthly_tokens}</b> on <b>{fmtDate(plan.next_reset_at)}</b>. Unused tokens don't carry over.</>}
            {plan.status === "expired" && <>Your 2-day free trial has ended. Pick a package below. It's free, and our team usually approves within a working day.</>}
            {plan.status === "paused" && <>Your package is paused by CoreTech Talents. Contact info@coretechtalents.com.</>}
            {plan.status === "cancelled" && <>You don't have an active package right now. Pick one below.</>}
          </p>
          <div className="rp-features-now">
            {ALL_FEATURES.map((f) => (
              <span key={f} className={plan.features.includes(f) ? "is-on" : ""}>{plan.features.includes(f) ? "✓" : "🔒"} {labels[f]}</span>
            ))}
          </div>
        </div>
        <div className="rp-meter">
          <div className="rp-ring" style={{ "--pct": `${pct}%` }}>
            <div>
              <strong>{live ? plan.tokens_balance : 0}</strong>
              <span>CT tokens left</span>
            </div>
          </div>
          <p className="rp-muted">1 token = 1 full candidate profile · {planData.costs?.job_post ?? 10} tokens = 1 job post</p>
        </div>
      </section>

      {msg && <div className="rp-msg ok">{msg}</div>}
      {error && <div className="rp-msg err">{error}</div>}

      {pending && (
        <div className="rp-banner">
          <span>⏳ Your request for the <b>{pending.package_name}</b> package is waiting for approval by CoreTech Talents.</span>
          <button type="button" className="rp-link" disabled={busy} onClick={cancelRequest}>Cancel request</button>
        </div>
      )}
      {!pending && last && last.status === "rejected" && (
        <div className="rp-banner is-warn">
          <span>Your request for the <b>{last.package_name}</b> package wasn't approved.{last.admin_note ? ` Note from our team: "${last.admin_note}"` : ""}</span>
        </div>
      )}

      {/* Packages */}
      <h3 className="rp-h">Packages <small>All packages are free · approved by CoreTech Talents</small></h3>
      <div className="rp-grid">
        {packages.map((p) => {
          const current = plan.status === "active" && plan.package_code === p.code;
          const isPending = pending && pending.package_code === p.code;
          return (
            <article key={p.code} className={"rp-card" + (p.code === "p3" ? " is-popular" : "") + (current ? " is-current" : "")}>
              {p.code === "p3" && <span className="rp-ribbon">Most popular</span>}
              <div className="rp-card-ico" aria-hidden="true">{ICONS[p.code]}</div>
              <h4>{p.name}</h4>
              <p className="rp-tag">{p.tagline}</p>
              <div className="rp-tokens"><b>{p.tokens.toLocaleString("en-IN")}</b> CT tokens / month</div>
              <ul>
                {ALL_FEATURES.map((f) => (
                  <li key={f} className={p.features.includes(f) ? "" : "is-no"}>
                    <span aria-hidden="true">{p.features.includes(f) ? "✓" : "–"}</span> {labels[f]}
                  </li>
                ))}
              </ul>
              {current ? (
                <button type="button" className="rp-btn is-current" disabled>Your current package</button>
              ) : isPending ? (
                <button type="button" className="rp-btn is-ghost" disabled>Request sent</button>
              ) : (
                <button type="button" className="rp-btn" onClick={() => { setAsking(p); setMsg(""); setError(""); }}>
                  {plan.status === "active" ? "Request switch" : "Request this package"}
                </button>
              )}
            </article>
          );
        })}
      </div>

      {/* History */}
      <h3 className="rp-h">Token history</h3>
      <div className="rp-history">
        {history.length === 0 && <p className="rp-muted">No token activity yet.</p>}
        {history.map((h) => (
          <div key={h.id} className="rp-hrow">
            <span className={"rp-hchange " + (h.change >= 0 ? "is-plus" : "is-minus")}>{h.change >= 0 ? "+" : ""}{h.change}</span>
            <span className="rp-hdesc">{KIND_TEXT[h.kind] || h.kind}{h.note && h.kind !== "profile_view" ? ` · ${h.note}` : ""}</span>
            <span className="rp-hdate">{fmtDate(h.created_at)}</span>
            <span className="rp-hbal">Balance {h.balance_after}</span>
          </div>
        ))}
      </div>

      {asking && (
        <div className="rp-overlay" onClick={() => setAsking(null)}>
          <div className="rp-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="rp-card-ico" aria-hidden="true">{ICONS[asking.code]}</div>
            <h3>Request the {asking.name} package?</h3>
            <p>{asking.tokens.toLocaleString("en-IN")} CT tokens every month, plus {asking.feature_labels.join(", ")}. CoreTech Talents reviews every request, and you'll get an email when it's live.</p>
            <label className="rp-label" htmlFor="rp-note">Anything we should know? <i>(optional)</i></label>
            <textarea id="rp-note" rows={3} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. We're hiring 20 CNC operators this month" />
            {error && <div className="rp-msg err">{error}</div>}
            <div className="rp-modal-actions">
              <button type="button" className="rp-btn is-ghost" onClick={() => setAsking(null)}>Cancel</button>
              <button type="button" className="rp-btn" disabled={busy} onClick={sendRequest}>{busy ? "Sending..." : "Send request"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
