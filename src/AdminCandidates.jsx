import { useCallback, useEffect, useState } from "react";
import { adminApi as api } from "./adminApi";

// Super Admin: candidates list, bulk import (Excel/CSV) with email invites, edit, delete.

const TEMPLATE_HEADERS = [
  "Full Name", "Email", "Mobile", "Location", "Designation", "Current Company", "Years of Experience",
  "Current CTC", "Expected CTC", "Notice Period", "Education Level", "Field of Study", "College",
  "Graduation Year", "Skills", "Languages Known", "Mother Tongue", "Preferred Locations",
];
const TEMPLATE_SAMPLE = [
  "Arun Kumar", "arun.kumar@example.com", "9876543210", "Hosur", "CNC Operator", "ABC Auto Parts", "3",
  "3.2", "4", "30 days", "ITI", "Machinist", "Govt ITI Hosur", "2021", "CNC, VMC, Fanuc", "Tamil, English",
  "Tamil", "Hosur, Bengaluru",
];

function downloadTemplate() {
  const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const csv = [TEMPLATE_HEADERS.map(esc).join(","), TEMPLATE_SAMPLE.map(esc).join(",")].join("\r\n");
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "coretech-candidates-template.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function statusBadge(c) {
  if (c.invite_status === "pending") return <span className="ac-badge ac-b-amber">Invite pending</span>;
  if (!c.is_active) return <span className="ac-badge ac-b-grey">Inactive</span>;
  return <span className="ac-badge ac-b-green">Active</span>;
}

function ImportPanel({ apiBase, adminKey, onDone, onClose }) {
  const [file, setFile] = useState(null);
  const [source, setSource] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [check, setCheck] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  async function send(dryRun) {
    setBusy(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("source", source.trim());
      fd.append("consent_confirmed", consent ? "true" : "false");
      fd.append("dry_run", dryRun ? "true" : "false");
      const data = await api(apiBase, adminKey, "/admin/candidates/import", { method: "POST", body: fd });
      if (dryRun) setCheck(data);
      else {
        setResult(data);
        onDone();
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  const canCheck = file && source.trim().length >= 2 && consent && !busy;
  const rows = (result || check)?.rows || [];
  const skipped = rows.filter((r) => r.status === "skipped");

  return (
    <div className="ac-import">
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
        <div>
          <h3>Bulk upload candidates</h3>
          <p className="hint" style={{ margin: 0 }}>Each person gets an email to confirm. Profiles stay hidden from recruiters until they do.</p>
        </div>
        <button type="button" className="ac-link" onClick={onClose}>Close</button>
      </div>

      {result ? (
        <>
          <div className="ac-msg ok">
            ✓ {result.created} candidate{result.created === 1 ? "" : "s"} added. Invite emails are being sent now.
          </div>
          {skipped.length > 0 && <SkippedTable rows={skipped} />}
          <button type="button" className="ac-btn" onClick={onClose}>Done</button>
        </>
      ) : (
        <>
          <div className="ac-steps">
            <div className="ac-step">
              <b>1</b>
              <p>Download the template and fill one candidate per row. Name and email are required.</p>
              <button type="button" className="ac-btn ac-btn-ghost ac-btn-sm" onClick={downloadTemplate}>⬇ Download template</button>
            </div>
            <div className="ac-step">
              <b>2</b>
              <p>Save it as Excel (.xlsx) or CSV, up to 1,000 rows and 2 MB.</p>
              <input type="file" accept=".xlsx,.csv" onChange={(e) => { setFile(e.target.files?.[0] || null); setCheck(null); }} />
            </div>
            <div className="ac-step">
              <b>3</b>
              <p>Check the file first. Nothing is saved until you confirm the import.</p>
              <button type="button" className="ac-btn ac-btn-sm" disabled={!canCheck} onClick={() => send(true)}>
                {busy && !check ? "Checking..." : "Check file"}
              </button>
            </div>
          </div>

          <div className="ac-field">
            <label htmlFor="imp-src">Where are these candidates from?</label>
            <input id="imp-src" type="text" maxLength={100} placeholder="e.g. Walk-in drive at Hosur, 12 Dec 2026" value={source} onChange={(e) => setSource(e.target.value)} />
          </div>
          <label className="ac-check">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>I confirm these people gave their details to CoreTech Talents and agreed to be contacted about jobs.</span>
          </label>

          {error && <div className="ac-msg err">{error}</div>}

          {check && (
            <>
              <div className="ac-summary">
                <span><b>{check.ready}</b> ready to import</span>
                <span><b>{check.skipped}</b> will be skipped</span>
                <span><b>{check.total_rows}</b> rows read</span>
              </div>
              {skipped.length > 0 && <SkippedTable rows={skipped} />}
              <button type="button" className="ac-btn" disabled={busy || check.ready === 0} onClick={() => send(false)}>
                {busy ? "Importing..." : `Import ${check.ready} & send invites`}
              </button>
            </>
          )}
        </>
      )}
    </div>
  );
}

function SkippedTable({ rows }) {
  return (
    <div className="ac-table-wrap" style={{ margin: "8px 0 14px", maxHeight: 260, overflowY: "auto" }}>
      <table className="ac-table">
        <thead><tr><th>Row</th><th>Name / email</th><th>Why skipped</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.row}>
              <td>{r.row}</td>
              <td className="ac-name"><strong>{r.name || "—"}</strong><span>{r.email || "no email"}</span></td>
              <td><span className="ac-badge ac-b-red">{r.reason}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function EditModal({ candidate, apiBase, adminKey, onClose, onSaved }) {
  const [form, setForm] = useState({
    full_name: candidate.full_name || "",
    mobile_number: candidate.mobile_number || "",
    location: candidate.location || "",
    designation: candidate.designation || "",
    current_company: candidate.current_company || "",
    years_of_experience: candidate.years_of_experience || "",
    education_level: candidate.education_level || "",
    skills: candidate.skills || "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function save() {
    setBusy(true);
    setError("");
    try {
      const updated = await api(apiBase, adminKey, `/admin/candidates/${candidate.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      onSaved(updated);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  const fields = [
    ["full_name", "Full name"], ["mobile_number", "Mobile"], ["location", "Location"], ["designation", "Designation"],
    ["current_company", "Current company"], ["years_of_experience", "Experience (years)"], ["education_level", "Education"],
  ];
  return (
    <div className="ac-overlay" onClick={onClose}>
      <div className="ac-modal" onClick={(e) => e.stopPropagation()}>
        <h3>Edit {candidate.full_name}</h3>
        <p className="hint" style={{ marginTop: -8, marginBottom: 14 }}>{candidate.email}</p>
        <div className="ac-grid2">
          {fields.map(([k, label]) => (
            <div className="ac-field" key={k}>
              <label>{label}</label>
              <input type="text" value={form[k]} onChange={set(k)} />
            </div>
          ))}
        </div>
        <div className="ac-field">
          <label>Skills</label>
          <input type="text" value={form.skills} onChange={set("skills")} />
        </div>
        {error && <div className="ac-msg err">{error}</div>}
        <div className="ac-modal-actions">
          <button type="button" className="ac-btn ac-btn-ghost" onClick={onClose}>Cancel</button>
          <button type="button" className="ac-btn" disabled={busy} onClick={save}>{busy ? "Saving..." : "Save changes"}</button>
        </div>
      </div>
    </div>
  );
}

export function ConfirmModal({ title, text, confirmLabel, onConfirm, onClose, busy }) {
  return (
    <div className="ac-overlay" onClick={onClose}>
      <div className="ac-modal" onClick={(e) => e.stopPropagation()}>
        <h3>{title}</h3>
        <p style={{ color: "#475569", lineHeight: 1.6, marginTop: 0 }}>{text}</p>
        <div className="ac-modal-actions">
          <button type="button" className="ac-btn ac-btn-ghost" onClick={onClose}>Cancel</button>
          <button type="button" className="ac-btn ac-btn-danger" disabled={busy} onClick={onConfirm}>{busy ? "Working..." : confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}


export default function AdminCandidates({ apiBase, adminKey, startWithImport = false }) {
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [showImport, setShowImport] = useState(startWithImport);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    const params = new URLSearchParams({ status, page: String(page), page_size: "25" });
    if (query) params.set("q", query);
    api(apiBase, adminKey, `/admin/candidates?${params}`)
      .then((d) => { setData(d); setError(""); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [apiBase, adminKey, status, page, query]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const t = setTimeout(() => { setPage(1); setQuery(q.trim()); }, 350);
    return () => clearTimeout(t);
  }, [q]);

  async function resend(c) {
    try {
      const r = await api(apiBase, adminKey, `/admin/candidates/${c.id}/resend-invite`, { method: "POST" });
      setMsg(r.message);
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function doDelete() {
    setBusy(true);
    try {
      const r = await api(apiBase, adminKey, `/admin/candidates/${deleting.id}`, { method: "DELETE" });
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
  const chips = [
    ["all", "All", counts.all], ["active", "Active", counts.active], ["pending", "Invite pending", counts.pending],
    ["admin_added", "Added by me"], ["inactive", "Inactive"],
  ];
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.page_size)) : 1;

  return (
    <>
      <div className="ac-pagehead">
        <div>
          <small>People</small>
          <h1>Candidates</h1>
          <p>Search, edit or remove candidates, or upload many at once.</p>
        </div>
        {!showImport && <button type="button" className="ac-btn" onClick={() => setShowImport(true)}>⬆ Bulk upload</button>}
      </div>

      {showImport && <ImportPanel apiBase={apiBase} adminKey={adminKey} onDone={load} onClose={() => setShowImport(false)} />}

      <div className="ac-card">
        <div className="ac-toolbar">
          <div className="ac-search">
            <span aria-hidden="true">🔍</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, mobile, skills, location..." />
          </div>
          <div className="ac-chips">
            {chips.map(([k, label, n]) => (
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
              <tr><th>Candidate</th><th className="ac-hide-sm">Mobile</th><th className="ac-hide-sm">Role / location</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {loading && !data && <tr><td colSpan={5} className="ac-empty">Loading candidates...</td></tr>}
              {data && data.items.length === 0 && <tr><td colSpan={5} className="ac-empty">No candidates found.</td></tr>}
              {data && data.items.map((c) => (
                <tr key={c.id}>
                  <td className="ac-name">
                    <strong>{c.full_name}</strong>
                    <span>{c.email}</span>
                    {c.added_by_admin && <span style={{ display: "block" }}>Added by admin{c.import_source ? ` · ${c.import_source}` : ""}</span>}
                  </td>
                  <td className="ac-hide-sm">{c.mobile_number || "—"}</td>
                  <td className="ac-hide-sm ac-name">
                    <strong style={{ fontWeight: 600 }}>{c.designation || "—"}</strong>
                    <span>{[c.location, c.years_of_experience ? `${c.years_of_experience} yrs` : ""].filter(Boolean).join(" · ")}</span>
                  </td>
                  <td>{statusBadge(c)}</td>
                  <td>
                    <div className="ac-actions">
                      <button type="button" className="ac-link" onClick={() => setEditing(c)}>Edit</button>
                      {c.invite_status === "pending" && <button type="button" className="ac-link" onClick={() => resend(c)}>Resend invite</button>}
                      <button type="button" className="ac-link is-danger" onClick={() => setDeleting(c)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {data && data.total > 0 && (
          <div className="ac-pager">
            <span>{data.total} candidate{data.total === 1 ? "" : "s"} · page {data.page} of {totalPages}</span>
            <div>
              <button type="button" className="ac-btn ac-btn-ghost ac-btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>← Prev</button>
              <button type="button" className="ac-btn ac-btn-ghost ac-btn-sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next →</button>
            </div>
          </div>
        )}
      </div>

      {editing && (
        <EditModal
          candidate={editing}
          apiBase={apiBase}
          adminKey={adminKey}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); setMsg("Changes saved"); load(); }}
        />
      )}
      {deleting && (
        <ConfirmModal
          title={`Delete ${deleting.full_name}?`}
          text="This permanently deletes the profile, resume, applications, assessment results and interviews. It can't be undone."
          confirmLabel="Delete permanently"
          busy={busy}
          onConfirm={doDelete}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  );
}
