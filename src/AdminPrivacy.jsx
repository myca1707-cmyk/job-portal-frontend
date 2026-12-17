// AdminPrivacy.jsx — Super Admin "Privacy & DPDP": rights requests, access logs,
// breach register (with the response checklist and ready-to-send notice templates) and clean-up.

import { useCallback, useEffect, useState } from "react";
import { adminApi as api } from "./adminApi";
import "./Privacy.css";

const TABS = [
  ["overview", "Overview"],
  ["requests", "Requests"],
  ["logs", "Access logs"],
  ["breaches", "Breach register"],
];

const ACTION_LABELS = {
  view_profile: "Opened full profile",
  download_resume: "Downloaded resume (search)",
  download_applicant_resume: "Downloaded applicant resume",
  view_applicants: "Viewed applicant list",
  admin_list_candidates: "Admin viewed candidate list",
  admin_delete_candidate: "Admin deleted candidate",
};

const STATUS_BADGE = { open: "ac-b-amber", in_progress: "ac-b-violet", resolved: "ac-b-green", rejected: "ac-b-grey", contained: "ac-b-violet", closed: "ac-b-green" };

function fmt(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
  } catch {
    return iso;
  }
}

/* ---------------- Overview ---------------- */

function Overview({ apiBase, adminKey, go }) {
  const [o, setO] = useState(null);
  const [error, setError] = useState("");
  const [cleanup, setCleanup] = useState(null);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    api(apiBase, adminKey, "/privacy/admin/overview").then(setO).catch((e) => setError(e.message));
  }, [apiBase, adminKey]);

  async function runCleanup() {
    setRunning(true);
    try {
      setCleanup(await api(apiBase, adminKey, "/privacy/admin/run-cleanup", { method: "POST" }));
    } catch (e) {
      setError(e.message);
    } finally {
      setRunning(false);
    }
  }

  if (error) return <p className="ac-msg err">{error}</p>;
  if (!o) return <p className="hint">Loading...</p>;

  const kpis = [
    ["Open requests", o.requests_open, "requests"],
    ["Overdue requests", o.requests_overdue, "requests"],
    ["Open breach incidents", o.incidents_open, "breaches"],
    ["Profile/resume views (30 days)", o.access_logs_30d, "logs"],
    ["Accounts scheduled for deletion", o.deletions_scheduled, null],
    ["Warned for inactivity", o.inactive_warned, null],
  ];

  return (
    <>
      {o.requests_overdue > 0 && <p className="ac-msg err">⚠ {o.requests_overdue} request{o.requests_overdue === 1 ? " is" : "s are"} past the 15-day reply deadline.</p>}
      <div className="ac-kpis">
        {kpis.map(([label, value, target]) => (
          <div className="ac-kpi" key={label}>
            <p>{label}</p>
            <strong>{value ?? "–"}</strong>
            {target && <button type="button" onClick={() => go(target)}>Open →</button>}
          </div>
        ))}
      </div>
      <div className="ac-card">
        <h3 style={{ marginTop: 0 }}>Consent records (version {o.legal_version})</h3>
        <p>Candidates who accepted the current Terms: <b>{o.candidates_accepted_current}</b> of {o.candidates_total}</p>
        <p>Recruiters who accepted the current Terms: <b>{o.recruiters_accepted_current}</b> of {o.recruiters_total}</p>
        <p>Candidates who hid their profile from recruiters: <b>{o.hidden_profiles}</b></p>
        <p className="hint">Everyone else is asked to accept the current version the next time they log in.</p>
      </div>
      <div className="ac-card">
        <h3 style={{ marginTop: 0 }}>Automatic clean-up</h3>
        <p className="hint">Runs every night: erases accounts 30 days after their owner deleted them, warns users after 11 months without activity and erases them at 1 year, sends the yearly Terms reminder, and removes access logs older than 2 years.</p>
        <button type="button" className="ac-btn ac-btn-sm" onClick={runCleanup} disabled={running}>{running ? "Running..." : "Run clean-up now"}</button>
        {cleanup && (
          <p className="ac-msg ok" style={{ marginTop: 10 }}>
            {cleanup.error ? `Error: ${cleanup.error}` : `Done — erased ${cleanup.erased_requested} deleted account(s) and ${cleanup.erased_inactive} inactive account(s), warned ${cleanup.inactivity_warned}, sent ${cleanup.terms_reminders} yearly reminder(s), removed ${cleanup.access_logs_purged} old log(s).`}
          </p>
        )}
      </div>
    </>
  );
}

/* ---------------- Requests ---------------- */

function RequestCard({ r, apiBase, adminKey, onChanged, setMsg, setError }) {
  const [reply, setReply] = useState(r.response || "");
  const [busy, setBusy] = useState(false);

  async function update(status) {
    setBusy(true);
    try {
      await api(apiBase, adminKey, `/privacy/admin/requests/${r.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, response: reply || null, notify: true }),
      });
      setMsg(status === "resolved" || status === "rejected" ? `Request #${r.id} closed and the reply emailed to ${r.email}.` : `Request #${r.id} updated.`);
      onChanged();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  const open = r.status === "open" || r.status === "in_progress";
  return (
    <div className="ac-card">
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
        <strong>#{r.id} · {r.type_label}</strong>
        <span>
          {r.overdue && <span className="ac-badge ac-b-red" style={{ marginRight: 6 }}>Overdue</span>}
          <span className={"ac-badge " + (STATUS_BADGE[r.status] || "ac-b-grey")}>{r.status.replace("_", " ")}</span>
        </span>
      </div>
      <p className="hint" style={{ margin: "6px 0" }}>
        {r.name} · <a href={`mailto:${r.email}`}>{r.email}</a> · {r.user_type ? `${r.user_type} #${r.user_id}` : "not logged in"} · received {fmt(r.created_at)}
        {open && <> · <b>reply by {fmt(r.due_at)}</b></>}
      </p>
      <p style={{ whiteSpace: "pre-line", background: "#F8FAFC", borderRadius: 10, padding: "10px 12px", margin: "8px 0" }}>{r.details}</p>
      {r.request_type === "erasure" && open && <p className="hint">Tip: check the email matches an account, then delete it from Candidates (or ask them to use Delete account in Privacy & data).</p>}
      {r.request_type === "access" && open && <p className="hint">Tip: logged-in users can download everything themselves from Privacy & data → Download my data. You can point them there.</p>}
      <div className="ac-field">
        <label htmlFor={`rq-${r.id}`}>Reply to the person (emailed when you close the request)</label>
        <textarea id={`rq-${r.id}`} rows={3} value={reply} onChange={(e) => setReply(e.target.value)} style={{ border: "1px solid #E5E7F0", borderRadius: 10, padding: "10px 12px", font: "inherit" }} />
      </div>
      <div className="ac-actions" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {r.status === "open" && <button type="button" className="ac-btn ac-btn-sm ac-btn-ghost" disabled={busy} onClick={() => update("in_progress")}>Mark in progress</button>}
        {open && <button type="button" className="ac-btn ac-btn-sm" disabled={busy || !reply.trim()} onClick={() => update("resolved")}>Resolve and send reply</button>}
        {open && <button type="button" className="ac-btn ac-btn-sm ac-btn-ghost" disabled={busy || !reply.trim()} onClick={() => update("rejected")}>Close without action</button>}
        {!open && <button type="button" className="ac-btn ac-btn-sm ac-btn-ghost" disabled={busy} onClick={() => update("open")}>Reopen</button>}
      </div>
    </div>
  );
}

function Requests({ apiBase, adminKey, onCountChange }) {
  const [filter, setFilter] = useState("open");
  const [items, setItems] = useState(null);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api(apiBase, adminKey, `/privacy/admin/requests?status=${filter}`)
      .then((list) => {
        setItems(list);
        if (filter === "open" && onCountChange) onCountChange(list.length);
      })
      .catch((e) => setError(e.message));
  }, [apiBase, adminKey, filter, onCountChange]);

  useEffect(() => { load(); }, [load]);

  return (
    <>
      <div className="ac-toolbar">
        <div className="ac-chips">
          {[["open", "Open"], ["resolved", "Resolved"], ["rejected", "Closed"], ["all", "All"]].map(([k, l]) => (
            <button key={k} type="button" className={"ac-chip" + (filter === k ? " is-active" : "")} onClick={() => setFilter(k)}>{l}</button>
          ))}
        </div>
      </div>
      <p className="hint">Rights requests and complaints from the website and Privacy &amp; data pages. IT Rules: acknowledge within 24 hours (sent automatically) and resolve within 15 days.</p>
      {msg && <p className="ac-msg ok">{msg}</p>}
      {error && <p className="ac-msg err">{error}</p>}
      {!items && <p className="hint">Loading...</p>}
      {items && items.length === 0 && <div className="ac-card ac-empty">No requests here.</div>}
      {items && items.map((r) => (
        <RequestCard key={r.id} r={r} apiBase={apiBase} adminKey={adminKey} onChanged={load} setMsg={(m) => { setError(""); setMsg(m); }} setError={(e) => { setMsg(""); setError(e); }} />
      ))}
    </>
  );
}

/* ---------------- Access logs ---------------- */

function AccessLogs({ apiBase, adminKey }) {
  const [q, setQ] = useState("");
  const [actor, setActor] = useState("all");
  const [days, setDays] = useState(30);
  const [candidateId, setCandidateId] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    const p = new URLSearchParams({ days: String(days), page: String(page), page_size: "50" });
    if (q.trim()) p.set("q", q.trim());
    if (actor !== "all") p.set("actor_type", actor);
    if (candidateId.trim()) p.set("candidate_id", candidateId.trim());
    api(apiBase, adminKey, `/privacy/admin/access-logs?${p}`).then(setData).catch((e) => setError(e.message));
  }, [apiBase, adminKey, q, actor, days, candidateId, page]);

  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  const pages = data ? Math.max(1, Math.ceil(data.total / data.page_size)) : 1;

  return (
    <>
      <p className="hint">Every time a recruiter opens a candidate's full profile, downloads a resume or views an applicant list, and every time you view or delete candidates here. Kept for 2 years (the DPDP Rules require at least 1).</p>
      <div className="ac-toolbar">
        <div className="ac-search">🔎<input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Recruiter or company name" /></div>
        <div className="ac-search" style={{ flex: "0 1 150px" }}>#<input value={candidateId} onChange={(e) => { setCandidateId(e.target.value.replace(/\D/g, "")); setPage(1); }} placeholder="Candidate ID" inputMode="numeric" /></div>
        <div className="ac-chips">
          {[["all", "Everyone"], ["recruiter", "Recruiters"], ["admin", "Admin"]].map(([k, l]) => (
            <button key={k} type="button" className={"ac-chip" + (actor === k ? " is-active" : "")} onClick={() => { setActor(k); setPage(1); }}>{l}</button>
          ))}
          {[[7, "7 days"], [30, "30 days"], [365, "1 year"], [730, "2 years"]].map(([d, l]) => (
            <button key={d} type="button" className={"ac-chip" + (days === d ? " is-active" : "")} onClick={() => { setDays(d); setPage(1); }}>{l}</button>
          ))}
        </div>
      </div>
      {error && <p className="ac-msg err">{error}</p>}
      <div className="ac-table-wrap">
        <table className="ac-table">
          <thead><tr><th>When</th><th>Who</th><th>What</th><th>Candidate</th><th className="ac-hide-sm">Details</th></tr></thead>
          <tbody>
            {data && data.items.length === 0 && <tr><td className="ac-empty" colSpan={5}>No access recorded in this period.</td></tr>}
            {data && data.items.map((l) => (
              <tr key={l.id}>
                <td>{fmt(l.created_at)}</td>
                <td>{l.actor_label || l.actor_type}{l.actor_id ? <span className="hint"> #{l.actor_id}</span> : null}</td>
                <td>{ACTION_LABELS[l.action] || l.action}</td>
                <td>{l.candidate_name ? <>{l.candidate_name} <span className="hint">#{l.candidate_id}</span></> : "—"}</td>
                <td className="ac-hide-sm">{l.detail || ""}{l.ip_address ? <span className="hint"> · IP {l.ip_address}</span> : null}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data && (
        <div className="ac-pager">
          <span>{data.total} record{data.total === 1 ? "" : "s"}</span>
          <div>
            <button type="button" className="ac-btn ac-btn-sm ac-btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>← Prev</button>
            <span>Page {page} of {pages}</span>
            <button type="button" className="ac-btn ac-btn-sm ac-btn-ghost" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next →</button>
          </div>
        </div>
      )}
    </>
  );
}

/* ---------------- Breach register ---------------- */

const CHECKLIST = [
  ["Contain it", "Stop the leak first: change passwords and API keys (Railway, Resend, admin key), take the affected feature offline, block the account or IP involved."],
  ["Record it here", "Log the incident now, even if it turns out small. Write what you know and when you became aware."],
  ["Tell the Data Protection Board without delay", "Send a short first intimation as soon as you know a breach happened: what happened, when, likely impact."],
  ["Detailed report to the Board within 72 hours", "Facts, cause, people and data affected, what you did to contain it, and what you did to help affected people."],
  ["Tell affected users without delay", "Plain language: what happened, what data, what it may mean for them, what you're doing, what they should do, and who to contact. Use 'Email affected users' below."],
  ["Fix and close", "Fix the cause, note the actions taken, and close the incident. Review it in the next monthly maintenance report."],
];

const BOARD_TEMPLATE = (i) => `To: Data Protection Board of India
Subject: Intimation of personal data breach — CoreTech Talents

Data Fiduciary: CoreTech Talents (sole proprietorship), Hosur, Krishnagiri District, Tamil Nadu
Contact: VIMALRAJA M, Grievance Officer — info@coretechtalents.com

1. Description of the breach: ${i?.title || "[what happened]"}
   ${i?.description || "[details]"}
2. When it happened / when we became aware: [date and time] / ${i?.aware_at ? fmt(i.aware_at) : "[date and time]"}
3. Nature and extent: ${i?.data_affected || "[types of personal data affected]"}; about ${i?.people_affected ?? "[number]"} people affected
4. Likely impact on the people affected: [e.g. risk of spam or phishing emails]
5. Measures taken to contain and reduce the risk: ${i?.actions_taken || "[steps taken]"}
6. Measures to prevent it happening again: [fixes]
7. Intimation to affected people: [date sent / planned]

Signed: VIMALRAJA M, for CoreTech Talents
Date: [date]`;

const USER_SUBJECT = "Important: a security incident affecting your CoreTech Talents account";
const USER_TEMPLATE = (i) => `Hi,

We're writing to tell you about a security incident at CoreTech Talents that may affect your personal data.

What happened: ${i?.description || "[plain description]"}
When: [date]
What data was involved: ${i?.data_affected || "[e.g. name, email address, phone number]"}
What it may mean for you: [e.g. you may get spam or fake job emails]

What we have done: ${i?.actions_taken || "[steps taken to stop it and protect your data]"}

What you can do:
- Change your CoreTech Talents password.
- Be careful with emails or calls asking for money or OTPs. We never ask for these.
- Contact us if you notice anything unusual.

We're sorry this happened. If you have questions, reply to this email or write to our Grievance Officer, VIMALRAJA M, at info@coretechtalents.com. You can also complain to the Data Protection Board of India.`;

function NewIncident({ apiBase, adminKey, onCreated }) {
  const [form, setForm] = useState({ title: "", description: "", data_affected: "", people_affected: "", severity: "medium" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api(apiBase, adminKey, "/privacy/admin/breaches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, people_affected: form.people_affected ? Number(form.people_affected) : null }),
      });
      setForm({ title: "", description: "", data_affected: "", people_affected: "", severity: "medium" });
      onCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const box = { border: "1px solid #E5E7F0", borderRadius: 10, padding: "10px 12px", font: "inherit" };
  return (
    <form className="ac-card" onSubmit={save}>
      <h3 style={{ marginTop: 0 }}>Record a new incident</h3>
      <div className="ac-field"><label>Short title</label><input type="text" value={form.title} onChange={set("title")} required minLength={3} placeholder="e.g. Resume files exposed by a wrong link" /></div>
      <div className="ac-field"><label>What happened</label><textarea rows={3} style={box} value={form.description} onChange={set("description")} required /></div>
      <div className="ac-grid2">
        <div className="ac-field"><label>Data affected</label><input type="text" value={form.data_affected} onChange={set("data_affected")} placeholder="names, emails, resumes..." /></div>
        <div className="ac-field"><label>People affected (approx.)</label><input type="text" inputMode="numeric" value={form.people_affected} onChange={(e) => setForm({ ...form, people_affected: e.target.value.replace(/\D/g, "") })} /></div>
      </div>
      <div className="ac-field">
        <label>Severity</label>
        <select value={form.severity} onChange={set("severity")}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select>
      </div>
      {error && <p className="ac-msg err">{error}</p>}
      <button type="submit" className="ac-btn" disabled={busy}>{busy ? "Saving..." : "Record incident (starts the 72-hour clock)"}</button>
    </form>
  );
}

function IncidentCard({ i, apiBase, adminKey, onChanged }) {
  const [actions, setActions] = useState(i.actions_taken || "");
  const [notice, setNotice] = useState(null);
  const [showBoard, setShowBoard] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  async function patch(body, okText) {
    setError("");
    try {
      await api(apiBase, adminKey, `/privacy/admin/breaches/${i.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      setMsg(okText);
      onChanged();
    } catch (e) {
      setError(e.message);
    }
  }

  async function sendNotice() {
    setError("");
    try {
      const res = await api(apiBase, adminKey, `/privacy/admin/breaches/${i.id}/notify-users`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(notice) });
      setMsg(res.message);
      setNotice(null);
    } catch (e) {
      setError(e.message);
    }
  }

  const steps = [
    ["Contained", i.contained_at, "contained"],
    ["Board intimated", i.board_intimated_at, "board_intimated"],
    ["Board detailed report (72 h)", i.board_report_at, "board_report"],
    ["Users notified", i.users_notified_at, "users_notified"],
  ];
  const box = { border: "1px solid #E5E7F0", borderRadius: 10, padding: "10px 12px", font: "inherit", width: "100%", boxSizing: "border-box" };

  return (
    <div className="ac-card">
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
        <strong>#{i.id} · {i.title}</strong>
        <span>
          <span className={"ac-badge " + (i.severity === "high" ? "ac-b-red" : i.severity === "medium" ? "ac-b-amber" : "ac-b-grey")} style={{ marginRight: 6 }}>{i.severity}</span>
          <span className={"ac-badge " + (STATUS_BADGE[i.status] || "ac-b-grey")}>{i.status}</span>
        </span>
      </div>
      <p className="hint" style={{ margin: "6px 0" }}>Aware since {fmt(i.aware_at)} · Board report due by <b>{fmt(i.board_report_due)}</b>{i.board_report_overdue && <span className="ac-badge ac-b-red" style={{ marginLeft: 6 }}>Overdue</span>}</p>
      <p style={{ whiteSpace: "pre-line" }}>{i.description}</p>
      {(i.data_affected || i.people_affected != null) && <p className="hint">Data: {i.data_affected || "—"} · People: {i.people_affected ?? "—"}</p>}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 8, margin: "10px 0" }}>
        {steps.map(([label, at, mark]) => (
          <div key={mark} style={{ border: "1px solid #EEF0F6", borderRadius: 10, padding: "8px 10px", background: at ? "#F0FDF4" : "#fff" }}>
            <div style={{ fontWeight: 700, fontSize: 13 }}>{at ? "✓ " : ""}{label}</div>
            {at ? <div className="hint">{fmt(at)}{mark === "users_notified" && i.users_notified_count != null ? ` · ${i.users_notified_count} emails` : ""}</div>
              : i.status !== "closed" && <button type="button" className="ac-btn ac-btn-sm ac-btn-ghost" style={{ marginTop: 4 }} onClick={() => patch({ mark }, `${label} marked done.`)}>Mark done</button>}
          </div>
        ))}
      </div>

      <div className="ac-field">
        <label>Actions taken</label>
        <textarea rows={3} style={box} value={actions} onChange={(e) => setActions(e.target.value)} />
      </div>
      {msg && <p className="ac-msg ok">{msg}</p>}
      {error && <p className="ac-msg err">{error}</p>}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button type="button" className="ac-btn ac-btn-sm ac-btn-ghost" onClick={() => patch({ actions_taken: actions }, "Saved.")}>Save actions</button>
        <button type="button" className="ac-btn ac-btn-sm ac-btn-ghost" onClick={() => setShowBoard((v) => !v)}>{showBoard ? "Hide" : "Show"} Board report template</button>
        {i.status !== "closed" && <button type="button" className="ac-btn ac-btn-sm ac-btn-ghost" onClick={() => setNotice({ audience: "candidates", subject: USER_SUBJECT, message: USER_TEMPLATE({ ...i, actions_taken: actions }) })}>Email affected users…</button>}
        {i.status !== "closed"
          ? <button type="button" className="ac-btn ac-btn-sm" onClick={() => patch({ status: "closed", actions_taken: actions }, "Incident closed.")}>Close incident</button>
          : <button type="button" className="ac-btn ac-btn-sm ac-btn-ghost" onClick={() => patch({ status: "open" }, "Incident reopened.")}>Reopen</button>}
      </div>

      {showBoard && (
        <div style={{ marginTop: 10 }}>
          <p className="hint">Copy this, fill the [brackets] and send it to the Data Protection Board through its official channel. Then mark the step done above.</p>
          <textarea readOnly rows={16} style={{ ...box, fontFamily: "ui-monospace, monospace", fontSize: 12.5 }} value={BOARD_TEMPLATE({ ...i, actions_taken: actions })} />
          <button type="button" className="ac-btn ac-btn-sm ac-btn-ghost" style={{ marginTop: 6 }} onClick={() => navigator.clipboard?.writeText(BOARD_TEMPLATE({ ...i, actions_taken: actions })).then(() => setMsg("Copied."))}>Copy</button>
        </div>
      )}

      {notice && (
        <div className="ac-overlay" onClick={() => setNotice(null)}>
          <div className="ac-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 640, width: "100%" }}>
            <h3 style={{ marginTop: 0 }}>Email affected users</h3>
            <p className="hint">Edit every [bracket] before sending. This emails everyone in the group you choose and can't be undone.</p>
            <div className="ac-field">
              <label>Send to</label>
              <select value={notice.audience} onChange={(e) => setNotice({ ...notice, audience: e.target.value })}>
                <option value="candidates">All candidates</option>
                <option value="recruiters">All recruiters</option>
                <option value="all">Everyone</option>
              </select>
            </div>
            <div className="ac-field"><label>Subject</label><input type="text" value={notice.subject} onChange={(e) => setNotice({ ...notice, subject: e.target.value })} /></div>
            <div className="ac-field"><label>Message</label><textarea rows={14} style={box} value={notice.message} onChange={(e) => setNotice({ ...notice, message: e.target.value })} /></div>
            {notice.message.includes("[") && <p className="ac-msg err">The message still has [brackets] to fill in.</p>}
            <div className="ac-modal-actions" style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button type="button" className="ac-btn ac-btn-ghost" onClick={() => setNotice(null)}>Cancel</button>
              <button type="button" className="ac-btn ac-btn-danger" disabled={notice.message.includes("[")} onClick={sendNotice}>Send notice</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Breaches({ apiBase, adminKey }) {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  const load = useCallback(() => {
    api(apiBase, adminKey, "/privacy/admin/breaches").then(setItems).catch((e) => setError(e.message));
  }, [apiBase, adminKey]);
  useEffect(() => { load(); }, [load]);

  return (
    <>
      <div className="ac-card" style={{ borderColor: "#FED7AA", background: "#FFF7ED" }}>
        <h3 style={{ marginTop: 0 }}>If personal data leaks: what to do</h3>
        <ol style={{ margin: 0, paddingLeft: 20, lineHeight: 1.6 }}>
          {CHECKLIST.map(([t, d]) => <li key={t} style={{ marginBottom: 6 }}><b>{t}.</b> {d}</li>)}
        </ol>
      </div>
      <NewIncident apiBase={apiBase} adminKey={adminKey} onCreated={load} />
      {error && <p className="ac-msg err">{error}</p>}
      {items && items.length === 0 && <div className="ac-card ac-empty">No incidents recorded. 🎉</div>}
      {items && items.map((i) => <IncidentCard key={i.id} i={i} apiBase={apiBase} adminKey={adminKey} onChanged={load} />)}
    </>
  );
}

/* ---------------- Page ---------------- */

export default function AdminPrivacy({ apiBase, adminKey, onCountChange }) {
  const [tab, setTab] = useState("overview");
  return (
    <>
      <div className="ac-pagehead">
        <div>
          <small>Compliance</small>
          <h1>Privacy &amp; DPDP</h1>
          <p>Data requests, who accessed candidate data, breaches and automatic clean-up.</p>
        </div>
      </div>
      <div className="ac-toolbar">
        <div className="ac-chips">
          {TABS.map(([k, l]) => (
            <button key={k} type="button" className={"ac-chip" + (tab === k ? " is-active" : "")} onClick={() => setTab(k)}>{l}</button>
          ))}
        </div>
      </div>
      {tab === "overview" && <Overview apiBase={apiBase} adminKey={adminKey} go={setTab} />}
      {tab === "requests" && <Requests apiBase={apiBase} adminKey={adminKey} onCountChange={onCountChange} />}
      {tab === "logs" && <AccessLogs apiBase={apiBase} adminKey={adminKey} />}
      {tab === "breaches" && <Breaches apiBase={apiBase} adminKey={adminKey} />}
    </>
  );
}
