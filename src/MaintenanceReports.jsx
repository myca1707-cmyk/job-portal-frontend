import { useEffect, useState } from "react";
import "./MaintenanceReports.css";

// Super Admin panel: monthly maintenance / security check reports.
// Reports are added automatically by the monthly scheduled check (POST /admin/maintenance-reports).

const STATUS = {
  green: { label: "All good", short: "Green" },
  amber: { label: "Fix soon", short: "Amber" },
  red: { label: "Fix now", short: "Red" },
};

function formatDate(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return iso;
  }
}

function ReportBody({ report }) {
  const order = { red: 0, amber: 1, green: 2 };
  const items = [...(report.items || [])].sort((a, b) => order[a.level] - order[b.level]);
  return (
    <div className="mr-body">
      <p className="mr-summary">{report.summary}</p>

      {items.length > 0 && (
        <ul className="mr-items">
          {items.map((it, i) => (
            <li key={i} className={`mr-item mr-${it.level}`}>
              <span className={`mr-dot mr-${it.level}`} aria-hidden="true" />
              <div>
                <div className="mr-item-title">
                  {it.area && <span className="mr-area">{it.area}</span>}
                  {it.title}
                </div>
                {it.detail && <p className="mr-item-detail">{it.detail}</p>}
                {it.file && <code className="mr-file">{it.file}</code>}
              </div>
            </li>
          ))}
        </ul>
      )}

      {report.manual_tasks && report.manual_tasks.length > 0 && (
        <div className="mr-tasks">
          <h4>Your checks this month</h4>
          <ul>
            {report.manual_tasks.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function MaintenanceReports({ apiBase, adminKey }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openId, setOpenId] = useState(null);
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    let alive = true;
    fetch(`${apiBase}/admin/maintenance-reports?limit=12`, { headers: { "X-Admin-Key": adminKey } })
      .then(async (res) => {
        if (!res.ok) throw new Error(res.status === 404 ? "Maintenance reports aren't set up on the server yet." : "Couldn't load maintenance reports.");
        return res.json();
      })
      .then((data) => {
        if (!alive) return;
        setReports(Array.isArray(data) ? data : []);
        if (Array.isArray(data) && data[0]) setOpenId(data[0].id);
      })
      .catch((e) => alive && setError(e.message))
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [apiBase, adminKey]);

  async function markReviewed(id) {
    setSavingId(id);
    try {
      const res = await fetch(`${apiBase}/admin/maintenance-reports/${id}/review`, {
        method: "POST",
        headers: { "X-Admin-Key": adminKey },
      });
      if (!res.ok) throw new Error("Couldn't mark as reviewed");
      const updated = await res.json();
      setReports((rs) => rs.map((r) => (r.id === id ? updated : r)));
    } catch (e) {
      setError(e.message);
    } finally {
      setSavingId(null);
    }
  }

  const unreviewed = reports.filter((r) => !r.is_reviewed && r.overall_status !== "green").length;

  return (
    <div className="card mr-card">
      <div className="mr-head">
        <div>
          <h3>Monthly maintenance reports</h3>
          <p className="hint">Automatic check on the 1st of each month: site health, bugs, security and data privacy.</p>
        </div>
        {unreviewed > 0 && <span className="mr-badge">{unreviewed} to review</span>}
      </div>

      {loading && <p className="hint">Loading reports...</p>}
      {error && <p className="msg-error">{error}</p>}
      {!loading && !error && reports.length === 0 && (
        <p className="hint mr-empty">No reports yet. The first one arrives on the 1st of next month.</p>
      )}

      <div className="mr-list">
        {reports.map((r) => {
          const open = openId === r.id;
          const st = STATUS[r.overall_status] || STATUS.amber;
          return (
            <div key={r.id} className={`mr-report${open ? " is-open" : ""}`}>
              <button type="button" className="mr-row" onClick={() => setOpenId(open ? null : r.id)} aria-expanded={open}>
                <span className={`mr-pill mr-${r.overall_status}`}>{st.short}</span>
                <span className="mr-period">{r.period}</span>
                <span className="mr-status-text">{st.label}</span>
                <span className="mr-date">{formatDate(r.created_at)}</span>
                {r.is_reviewed ? <span className="mr-reviewed">✓ Reviewed</span> : <span className="mr-new">New</span>}
                <span className="mr-chev" aria-hidden="true">{open ? "▴" : "▾"}</span>
              </button>
              {open && (
                <>
                  <ReportBody report={r} />
                  {!r.is_reviewed && (
                    <div className="mr-actions">
                      <button type="button" className="btn-primary" disabled={savingId === r.id} onClick={() => markReviewed(r.id)}>
                        {savingId === r.id ? "Saving..." : "Mark as reviewed"}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default MaintenanceReports;
