import { useCallback, useEffect, useState } from "react";
import { ConfirmModal } from "./AdminCandidates";
import { adminApi as api } from "./adminApi";

// Super Admin: all jobs across recruiters — close / reopen / delete (e.g. fake or spam posts).

function fmtDate(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return iso;
  }
}

export default function AdminJobs({ apiBase, adminKey }) {
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    const params = new URLSearchParams({ status, page: String(page), page_size: "25" });
    if (query) params.set("q", query);
    api(apiBase, adminKey, `/admin/jobs?${params}`)
      .then((d) => { setData(d); setError(""); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [apiBase, adminKey, status, page, query]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const t = setTimeout(() => { setPage(1); setQuery(q.trim()); }, 350);
    return () => clearTimeout(t);
  }, [q]);

  async function toggle(job) {
    try {
      await api(apiBase, adminKey, `/admin/jobs/${job.id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !job.is_active }),
      });
      setMsg(job.is_active ? `"${job.title}" closed. Candidates can no longer apply.` : `"${job.title}" reopened.`);
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function doDelete() {
    setBusy(true);
    try {
      const r = await api(apiBase, adminKey, `/admin/jobs/${deleting.id}`, { method: "DELETE" });
      setMsg(r.message);
      setDeleting(null);
      load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  const counts = data?.counts || {};
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.page_size)) : 1;

  return (
    <>
      <div className="ac-pagehead">
        <div>
          <small>Listings</small>
          <h1>Jobs</h1>
          <p>Every job posted by every recruiter. Close or remove fake and spam jobs here.</p>
        </div>
      </div>

      <div className="ac-card">
        <div className="ac-toolbar">
          <div className="ac-search">
            <span aria-hidden="true">🔍</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search Job ID, title, company, location, recruiter email..." />
          </div>
          <div className="ac-chips">
            {[["all", "All", counts.all], ["active", "Open", counts.active], ["closed", "Closed", counts.all != null ? counts.all - counts.active : null]].map(([k, label, n]) => (
              <button key={k} type="button" className={"ac-chip" + (status === k ? " is-active" : "")} onClick={() => { setStatus(k); setPage(1); }}>
                {label}{n != null && <b>{n}</b>}
              </button>
            ))}
          </div>
        </div>

        {msg && <div className="ac-msg ok">{msg}</div>}
        {error && <div className="ac-msg err">{error}</div>}

        <div className="ac-table-wrap">
          <table className="ac-table">
            <thead>
              <tr><th>Job</th><th className="ac-hide-sm">Posted by</th><th className="ac-hide-sm">Applied / views</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {loading && !data && <tr><td colSpan={5} className="ac-empty">Loading jobs...</td></tr>}
              {data && data.items.length === 0 && <tr><td colSpan={5} className="ac-empty">No jobs found.</td></tr>}
              {data && data.items.map((j) => (
                <tr key={j.id}>
                  <td className="ac-name">
                    <strong>{j.title}</strong>
                    {j.job_code && <span style={{ fontFamily: "ui-monospace, Menlo, monospace", fontSize: 12, fontWeight: 700, color: "#3F31B5" }}>{j.job_code}</span>}
                    <span>{[j.company_name, j.location, j.salary].filter(Boolean).join(" · ")}</span>
                    <span style={{ display: "block" }}>Posted {fmtDate(j.created_at)}</span>
                  </td>
                  <td className="ac-hide-sm ac-name"><strong style={{ fontWeight: 600 }}>{j.recruiter_name || "—"}</strong><span>{j.recruiter_email}</span></td>
                  <td className="ac-hide-sm">{j.applications} / {j.views_count}</td>
                  <td>{j.is_active ? <span className="ac-badge ac-b-green">Open</span> : <span className="ac-badge ac-b-grey">Closed</span>}</td>
                  <td>
                    <div className="ac-actions">
                      <a className="ac-link" href={`/jobs/${j.id}`} target="_blank" rel="noopener noreferrer">View</a>
                      <button type="button" className="ac-link" onClick={() => toggle(j)}>{j.is_active ? "Close" : "Reopen"}</button>
                      <button type="button" className="ac-link is-danger" onClick={() => setDeleting(j)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {data && data.total > 0 && (
          <div className="ac-pager">
            <span>{data.total} job{data.total === 1 ? "" : "s"} · page {data.page} of {totalPages}</span>
            <div>
              <button type="button" className="ac-btn ac-btn-ghost ac-btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>← Prev</button>
              <button type="button" className="ac-btn ac-btn-ghost ac-btn-sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next →</button>
            </div>
          </div>
        )}
      </div>

      {deleting && (
        <ConfirmModal
          title={`Delete "${deleting.title}"?`}
          text={`This permanently deletes the job and its ${deleting.applications} application(s), assessment and interviews. To just stop new applications, use Close instead.`}
          confirmLabel="Delete job"
          busy={busy}
          onConfirm={doDelete}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  );
}
