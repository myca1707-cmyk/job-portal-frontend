import { useCallback, useEffect, useState } from "react";
import { adminApi as api } from "./adminApi";
import { ConfirmModal } from "./AdminCandidates";

// Super Admin: reports from candidates about fake jobs, money requests, wrong JDs, cheating...

const REASON_STYLE = {
  asked_money: "ac-b-red",
  fake_job: "ac-b-red",
  cheating: "ac-b-red",
  harassment: "ac-b-amber",
  wrong_jd: "ac-b-amber",
  other: "ac-b-grey",
};
const STATUS_STYLE = { new: "ac-b-violet", reviewing: "ac-b-amber", resolved: "ac-b-green", dismissed: "ac-b-grey" };

function fmt(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  } catch {
    return iso;
  }
}

function ReportCard({ r, apiBase, adminKey, onChanged, setMsg, setError }) {
  const [note, setNote] = useState(r.admin_note || "");
  const [savingNote, setSavingNote] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);
  const job = r.job;
  const rec = r.recruiter;

  async function patch(body, okText) {
    try {
      await api(apiBase, adminKey, `/admin/job-reports/${r.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (okText) setMsg(okText);
      onChanged();
    } catch (e) {
      setError(e.message);
    }
  }

  async function act(action) {
    setBusy(true);
    try {
      const res = await api(apiBase, adminKey, `/admin/job-reports/${r.id}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, note: note || undefined }),
      });
      setMsg(res.message);
      setConfirm(null);
      onChanged();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function saveNote() {
    setSavingNote(true);
    await patch({ admin_note: note }, "Note saved");
    setSavingNote(false);
  }

  const confirmText = {
    close_job: ["Close and hide this job?", "The job disappears from the portal and the recruiter can't reopen it. All open reports on it are marked resolved.", "Close job"],
    delete_job: ["Delete this job permanently?", "The job, its applications, assessment, interviews and all its reports are deleted. This can't be undone.", "Delete job"],
    block_recruiter: [`Block ${rec?.full_name || "this recruiter"}?`, "They can't log in anymore and ALL their jobs are hidden. Use this for money requests, fake companies and fraud.", "Block recruiter"],
  };

  return (
    <div className={"jr-card" + (r.status === "new" ? " is-new" : "")}>
      <div className="jr-top">
        <span className={"ac-badge " + (REASON_STYLE[r.reason] || "ac-b-grey")}>{r.reason_label}</span>
        <span className={"ac-badge " + (STATUS_STYLE[r.status] || "ac-b-grey")}>{r.status}</span>
        <span className="jr-date">{fmt(r.created_at)}</span>
      </div>

      <blockquote className="jr-quote">“{r.details}”</blockquote>
      <p className="jr-by">
        Reported by <b>{r.reporter_name || "Anonymous visitor"}</b>
        {r.reporter_contact && <> · {r.reporter_contact}</>}
        {r.is_registered_candidate ? " · registered candidate" : " · not logged in"}
      </p>

      <div className="jr-grid">
        <div className="jr-box">
          <small>Job</small>
          {job ? (
            <>
              <strong>{job.title}</strong>
              <span>{[job.company_name, job.location, job.salary].filter(Boolean).join(" · ")}</span>
              <span>
                {job.is_active ? <span className="ac-badge ac-b-green">Live</span> : <span className="ac-badge ac-b-grey">{job.admin_hold ? "Hidden by admin" : "Closed"}</span>}
                {" "}{job.reports_total} report{job.reports_total === 1 ? "" : "s"} in total
              </span>
              <a className="ac-link" href={`/jobs/${job.id}`} target="_blank" rel="noopener noreferrer">Open job ↗</a>
            </>
          ) : <span>Job deleted</span>}
        </div>
        <div className="jr-box">
          <small>Posted by</small>
          {rec ? (
            <>
              <strong>{rec.full_name}</strong>
              <span>{rec.company_name}</span>
              <span>{rec.email}{rec.mobile_number ? ` · ${rec.mobile_number}` : ""}</span>
              {rec.is_blocked && <span className="ac-badge ac-b-red">Blocked</span>}
            </>
          ) : <span>—</span>}
        </div>
      </div>

      {r.action_taken && <p className="jr-action">✓ {r.action_taken}</p>}

      <div className="jr-note">
        <textarea rows={2} value={note} maxLength={2000} onChange={(e) => setNote(e.target.value)} placeholder="Private note (what you checked, who you called...)" />
        <button type="button" className="ac-btn ac-btn-ghost ac-btn-sm" disabled={savingNote || note === (r.admin_note || "")} onClick={saveNote}>
          {savingNote ? "Saving..." : "Save note"}
        </button>
      </div>

      <div className="jr-actions">
        {job && job.is_active && <button type="button" className="ac-btn ac-btn-sm" onClick={() => setConfirm("close_job")}>Close job</button>}
        {job && !job.is_active && <button type="button" className="ac-btn ac-btn-ghost ac-btn-sm" disabled={busy || rec?.is_blocked} onClick={() => act("reopen_job")}>Reopen job</button>}
        {rec && !rec.is_blocked && <button type="button" className="ac-btn ac-btn-danger ac-btn-sm" onClick={() => setConfirm("block_recruiter")}>Block recruiter</button>}
        {rec && rec.is_blocked && <button type="button" className="ac-btn ac-btn-ghost ac-btn-sm" disabled={busy} onClick={() => act("unblock_recruiter")}>Unblock recruiter</button>}
        {job && <button type="button" className="ac-link is-danger" onClick={() => setConfirm("delete_job")}>Delete job</button>}
        <span className="jr-spacer" />
        {r.status === "new" && <button type="button" className="ac-link" onClick={() => patch({ status: "reviewing" }, "Marked as reviewing")}>Mark reviewing</button>}
        {(r.status === "new" || r.status === "reviewing") && (
          <>
            <button type="button" className="ac-link" onClick={() => patch({ status: "resolved" }, "Marked as resolved")}>Resolved</button>
            <button type="button" className="ac-link" onClick={() => patch({ status: "dismissed" }, "Report dismissed")}>Dismiss</button>
          </>
        )}
        {(r.status === "resolved" || r.status === "dismissed") && (
          <button type="button" className="ac-link" onClick={() => patch({ status: "reviewing" }, "Report reopened")}>Reopen report</button>
        )}
      </div>

      {confirm && (
        <ConfirmModal
          title={confirmText[confirm][0]}
          text={confirmText[confirm][1]}
          confirmLabel={confirmText[confirm][2]}
          busy={busy}
          onConfirm={() => act(confirm)}
          onClose={() => setConfirm(null)}
        />
      )}
    </div>
  );
}

export default function AdminJobReports({ apiBase, adminKey, onCountChange }) {
  const [status, setStatus] = useState("open");
  const [reason, setReason] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  const load = useCallback(() => {
    const params = new URLSearchParams({ status, page: String(page), page_size: "20" });
    if (reason) params.set("reason", reason);
    api(apiBase, adminKey, `/admin/job-reports?${params}`)
      .then((d) => { setData(d); setError(""); })
      .catch((e) => setError(e.message));
    api(apiBase, adminKey, "/admin/job-reports/summary")
      .then((s) => onCountChange && onCountChange(s.new))
      .catch(() => {});
  }, [apiBase, adminKey, status, reason, page, onCountChange]);

  useEffect(() => { load(); }, [load]);

  const reasons = data?.reasons || {};
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.page_size)) : 1;

  return (
    <>
      <div className="ac-pagehead">
        <div>
          <small>Safety</small>
          <h1>Job reports</h1>
          <p>Candidates' reports about fake jobs, money requests, wrong job details and cheating.</p>
        </div>
      </div>

      <div className="jr-info">
        <b>Automatic protection:</b> when 3 different people report the same job for asking money, being fake or cheating,
        it's hidden from the portal right away until you review it.
      </div>

      <div className="ac-card">
        <div className="ac-toolbar">
          <div className="ac-chips">
            {[["open", "Open"], ["new", "New"], ["reviewing", "Reviewing"], ["resolved", "Resolved"], ["dismissed", "Dismissed"], ["all", "All"]].map(([k, label]) => (
              <button key={k} type="button" className={"ac-chip" + (status === k ? " is-active" : "")} onClick={() => { setStatus(k); setPage(1); }}>{label}</button>
            ))}
          </div>
          <select className="jr-select" value={reason} onChange={(e) => { setReason(e.target.value); setPage(1); }} aria-label="Filter by reason">
            <option value="">All reasons</option>
            {Object.entries(reasons).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
          </select>
        </div>

        {msg && <div className="ac-msg ok">{msg}</div>}
        {error && <div className="ac-msg err">{error}</div>}

        {!data && !error && <p className="ac-empty">Loading reports...</p>}
        {data && data.items.length === 0 && (
          <div className="ac-empty">
            <div style={{ fontSize: 30, textAlign: "center" }}>🛡️</div>
            No reports here. That's good news.
          </div>
        )}
        <div className="jr-list">
          {data && data.items.map((r) => (
            <ReportCard key={r.id} r={r} apiBase={apiBase} adminKey={adminKey} onChanged={load} setMsg={setMsg} setError={setError} />
          ))}
        </div>

        {data && data.total > data.page_size && (
          <div className="ac-pager">
            <span>{data.total} reports · page {data.page} of {totalPages}</span>
            <div>
              <button type="button" className="ac-btn ac-btn-ghost ac-btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>← Prev</button>
              <button type="button" className="ac-btn ac-btn-ghost ac-btn-sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next →</button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
