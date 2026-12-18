import { useCallback, useEffect, useState } from "react";
import { adminApi as api } from "./adminApi";

// Super Admin: approve CT token package requests and manage recruiters' plans.

const STATUS_BADGE = {
  trial: ["Free trial", "ac-b-amber"],
  active: ["Active", "ac-b-green"],
  paused: ["Paused", "ac-b-amber"],
  expired: ["Trial ended", "ac-b-red"],
  cancelled: ["No package", "ac-b-grey"],
  pending: ["Pending", "ac-b-violet"],
  approved: ["Approved", "ac-b-green"],
  rejected: ["Rejected", "ac-b-red"],
};

function fmt(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return iso;
  }
}

function Badge({ s }) {
  const [label, cls] = STATUS_BADGE[s] || [s, "ac-b-grey"];
  return <span className={"ac-badge " + cls}>{label}</span>;
}

function RequestCard({ r, packages, apiBase, adminKey, onDone, setMsg, setError }) {
  const [code, setCode] = useState(r.package_code);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const pkg = packages.find((p) => p.code === code);

  async function decide(kind) {
    setBusy(true);
    try {
      const res = await api(apiBase, adminKey, `/admin/packages/requests/${r.id}/${kind}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ admin_note: note || undefined, package_code: kind === "approve" ? code : undefined }),
      });
      setMsg(res.message);
      onDone();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="pk-req">
      <div className="pk-req-top">
        <div>
          <strong>{r.recruiter.full_name}</strong>
          <span>{r.recruiter.company_name || "—"} · {r.recruiter.email}{r.recruiter.mobile_number ? ` · ${r.recruiter.mobile_number}` : ""}</span>
        </div>
        <span className="pk-date">Requested {fmt(r.created_at)}</span>
      </div>
      <div className="pk-req-mid">
        <div className="pk-ask">
          <small>Asked for</small>
          <b>{r.package_name}</b>
        </div>
        <div className="pk-ask">
          <small>Current</small>
          <b>{r.current_plan ? `${r.current_plan.status === "trial" ? "Free trial" : r.current_plan.package_name || "—"}` : "—"}</b>
          {r.current_plan && <Badge s={r.current_plan.status} />}
        </div>
        {r.note && <p className="pk-note">“{r.note}”</p>}
      </div>
      {r.status === "pending" ? (
        <>
          <div className="pk-decide">
            <label>
              Approve as
              <select value={code} onChange={(e) => setCode(e.target.value)}>
                {packages.map((p) => <option key={p.code} value={p.code}>{p.name} · {p.tokens} tokens</option>)}
              </select>
            </label>
            <input type="text" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note to the recruiter (optional, sent by email)" />
          </div>
          {pkg && <p className="pk-hint">Includes: {pkg.feature_labels.join(" · ")}</p>}
          <div className="pk-actions">
            <button type="button" className="ac-btn ac-btn-ghost ac-btn-sm" disabled={busy} onClick={() => decide("reject")}>Reject</button>
            <button type="button" className="ac-btn ac-btn-sm" disabled={busy || r.recruiter.is_blocked} onClick={() => decide("approve")}>
              {busy ? "Saving..." : `Approve ${pkg ? pkg.name : ""}`}
            </button>
          </div>
          {r.recruiter.is_blocked && <p className="pk-hint" style={{ color: "#B91C1C" }}>This recruiter is blocked. Unblock them in Job reports first.</p>}
        </>
      ) : (
        <p className="pk-hint"><Badge s={r.status} /> {fmt(r.decided_at)}{r.admin_note ? ` · "${r.admin_note}"` : ""}</p>
      )}
    </div>
  );
}

function PlanRow({ row, packages, apiBase, adminKey, onDone, setMsg, setError }) {
  const [open, setOpen] = useState(false);
  const [tokens, setTokens] = useState("");
  const [code, setCode] = useState(row.plan.package_code || "p1");
  const [busy, setBusy] = useState(false);
  const p = row.plan;

  async function act(body) {
    setBusy(true);
    try {
      const res = await api(apiBase, adminKey, `/admin/packages/recruiters/${row.recruiter.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      setMsg(res.message);
      setTokens("");
      onDone();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <tr>
        <td className="ac-name"><strong>{row.recruiter.full_name}</strong><span>{row.recruiter.company_name || row.recruiter.email}</span></td>
        <td>{p.status === "trial" ? "Free trial" : p.package_name || "—"}</td>
        <td><Badge s={p.status} /></td>
        <td><b>{p.tokens_balance}</b>{p.monthly_tokens ? <span className="pk-of"> / {p.monthly_tokens}</span> : null}</td>
        <td className="ac-hide-sm">{p.status === "trial" ? `Trial ends ${fmt(p.trial_ends_at)}` : p.status === "active" ? `Renews ${fmt(p.next_reset_at)}` : "—"}</td>
        <td><button type="button" className="ac-link" onClick={() => setOpen((v) => !v)}>{open ? "Close" : "Manage"}</button></td>
      </tr>
      {open && (
        <tr className="pk-manage">
          <td colSpan={6}>
            <div className="pk-manage-grid">
              <div>
                <small>Add or remove tokens</small>
                <div className="pk-inline">
                  <input type="number" value={tokens} onChange={(e) => setTokens(e.target.value)} placeholder="e.g. 100 or -50" />
                  <button type="button" className="ac-btn ac-btn-sm" disabled={busy || !Number(tokens)} onClick={() => act({ action: "adjust", tokens: Number(tokens) })}>Apply</button>
                </div>
              </div>
              <div>
                <small>Change package</small>
                <div className="pk-inline">
                  <select value={code} onChange={(e) => setCode(e.target.value)}>
                    {packages.map((x) => <option key={x.code} value={x.code}>{x.name} · {x.tokens}</option>)}
                  </select>
                  <button type="button" className="ac-btn ac-btn-sm" disabled={busy} onClick={() => act({ action: "set_package", package_code: code })}>Set & refill</button>
                </div>
              </div>
              <div>
                <small>Status</small>
                <div className="pk-inline">
                  {(p.status === "active" || p.status === "trial") && <button type="button" className="ac-btn ac-btn-ghost ac-btn-sm" disabled={busy} onClick={() => act({ action: "pause" })}>Pause</button>}
                  {p.status === "paused" && <button type="button" className="ac-btn ac-btn-ghost ac-btn-sm" disabled={busy} onClick={() => act({ action: "resume" })}>Resume</button>}
                  {p.status !== "cancelled" && <button type="button" className="ac-btn ac-btn-danger ac-btn-sm" disabled={busy} onClick={() => act({ action: "cancel" })}>Cancel package</button>}
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

export default function AdminPackages({ apiBase, adminKey, onCountChange }) {
  const [tab, setTab] = useState("pending");
  const [requests, setRequests] = useState(null);
  const [packages, setPackages] = useState([]);
  const [plans, setPlans] = useState(null);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(() => {
    if (tab === "plans") {
      api(apiBase, adminKey, "/admin/packages/recruiters").then(setPlans).catch((e) => setError(e.message));
    } else {
      api(apiBase, adminKey, `/admin/packages/requests?status=${tab}`)
        .then((d) => { setRequests(d.items); setPackages(d.packages); })
        .catch((e) => setError(e.message));
    }
    if (!packages.length) {
      api(apiBase, adminKey, "/admin/packages/requests?status=pending").then((d) => setPackages(d.packages)).catch(() => {});
    }
    api(apiBase, adminKey, "/admin/packages/summary").then((s) => onCountChange && onCountChange(s.pending)).catch(() => {});
  }, [apiBase, adminKey, tab, onCountChange, packages.length]);

  useEffect(() => { load(); }, [load]);

  return (
    <>
      <div className="ac-pagehead">
        <div>
          <small>CT tokens</small>
          <h1>Packages</h1>
          <p>Approve recruiters' package requests and manage their CT token balances. 1 token = 1 full candidate profile, 10 tokens = 1 job post. Packages give 180–500 tokens a month, and no balance can go above 500.</p>
        </div>
      </div>

      <div className="pk-cards">
        {packages.map((p) => (
          <div key={p.code} className="pk-mini">
            <b>{p.name}</b>
            <span>{p.tokens.toLocaleString("en-IN")} tokens / month</span>
            <small>{p.feature_labels.join(" · ")}</small>
          </div>
        ))}
      </div>

      <div className="ac-card">
        <div className="ac-toolbar">
          <div className="ac-chips">
            {[["pending", "Pending requests"], ["approved", "Approved"], ["rejected", "Rejected"], ["plans", "All recruiters' plans"]].map(([k, label]) => (
              <button key={k} type="button" className={"ac-chip" + (tab === k ? " is-active" : "")} onClick={() => { setTab(k); setMsg(""); setError(""); }}>{label}</button>
            ))}
          </div>
        </div>
        {msg && <div className="ac-msg ok">{msg}</div>}
        {error && <div className="ac-msg err">{error}</div>}

        {tab !== "plans" && (
          <div className="pk-list">
            {!requests && <p className="ac-empty">Loading...</p>}
            {requests && requests.length === 0 && <p className="ac-empty">{tab === "pending" ? "No requests waiting. 🎉" : "Nothing here yet."}</p>}
            {requests && requests.map((r) => (
              <RequestCard key={r.id} r={r} packages={packages} apiBase={apiBase} adminKey={adminKey} onDone={load} setMsg={setMsg} setError={setError} />
            ))}
          </div>
        )}

        {tab === "plans" && (
          <div className="ac-table-wrap">
            <table className="ac-table">
              <thead><tr><th>Recruiter</th><th>Package</th><th>Status</th><th>Tokens</th><th className="ac-hide-sm">Dates</th><th></th></tr></thead>
              <tbody>
                {!plans && <tr><td colSpan={6} className="ac-empty">Loading...</td></tr>}
                {plans && plans.length === 0 && <tr><td colSpan={6} className="ac-empty">No approved recruiters yet.</td></tr>}
                {plans && plans.map((row) => (
                  <PlanRow key={row.recruiter.id} row={row} packages={packages} apiBase={apiBase} adminKey={adminKey} onDone={load} setMsg={setMsg} setError={setError} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
