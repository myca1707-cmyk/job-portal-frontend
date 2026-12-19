import { useCallback, useEffect, useState } from "react";
import "./Promotions.css";

// Recruiter: request a job ad on CoreTech's YouTube (Shorts) and WhatsApp. Premium (Enterprise package).
// Shown on the "Post a job" page. Consent is required; CoreTech approves, designs and posts the ad,
// and each posted channel gets a Post ID (CT-YT-... / CT-WA-...).

const STATUS_STYLE = { pending: "pm-s-violet", approved: "pm-s-amber", posted: "pm-s-green", rejected: "pm-s-red", cancelled: "pm-s-grey" };

async function call(apiBase, token, path, opts = {}) {
  const res = await fetch(`${apiBase}${path}`, {
    ...opts,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...(opts.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const d = data.detail;
    throw new Error(Array.isArray(d) ? "Please check the details and try again" : d || `Request failed (${res.status})`);
  }
  return data;
}

export default function JobPromotion({ apiBase, token, justPostedJobId = null, onOpenPackages }) {
  const [elig, setElig] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [items, setItems] = useState([]);
  const [jobId, setJobId] = useState("");
  const [youtube, setYoutube] = useState(true);
  const [whatsapp, setWhatsapp] = useState(true);
  const [note, setNote] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(() => {
    call(apiBase, token, "/promotions/eligibility").then(setElig).catch((e) => setError(e.message));
    call(apiBase, token, "/promotions/mine").then((d) => setItems(d.items || [])).catch(() => {});
    call(apiBase, token, "/jobs/mine/list").then((list) => setJobs((list || []).filter((j) => j.is_active))).catch(() => {});
  }, [apiBase, token]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (justPostedJobId) setJobId(String(justPostedJobId)); }, [justPostedJobId]);

  const busyJobIds = new Set(items.filter((p) => p.status === "pending" || p.status === "approved").map((p) => p.job && p.job.id));

  async function submit(e) {
    e.preventDefault();
    setError("");
    setMsg("");
    if (!jobId) return setError("Choose the job to advertise");
    if (!youtube && !whatsapp) return setError("Choose YouTube, WhatsApp or both");
    if (!consent) return setError("Please tick the consent box");
    setBusy(true);
    try {
      const res = await call(apiBase, token, "/promotions", {
        method: "POST",
        body: JSON.stringify({ job_id: Number(jobId), youtube, whatsapp, consent: true, consent_version: elig.consent_version, note: note.trim() || undefined }),
      });
      setMsg(res.message);
      setConsent(false);
      setNote("");
      setJobId("");
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function cancel(p) {
    if (!window.confirm(`Cancel ad request ${p.request_code}?`)) return;
    try {
      const res = await call(apiBase, token, `/promotions/${p.id}`, { method: "DELETE" });
      setMsg(res.message);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (!elig && !error) return null;

  return (
    <section className="pm-recruiter">
      <div className="pm-rhead">
        <div>
          <h3>📣 Advertise on YouTube &amp; WhatsApp <span className="pm-premium">Premium</span></h3>
          <p>CoreTech Talents designs an ad from your job and posts it as a YouTube Short and on our WhatsApp channel. Each ad gets a Post ID.</p>
        </div>
      </div>

      {elig && !elig.allowed && (
        <div className="pm-locked">
          🔒 {elig.reason}
          {onOpenPackages && <button type="button" className="btn-link" onClick={onOpenPackages}>Open Packages →</button>}
        </div>
      )}

      {elig && elig.allowed && (
        <form className="pm-form" onSubmit={submit}>
          <label>
            <span>Job to advertise</span>
            <select value={jobId} onChange={(e) => setJobId(e.target.value)}>
              <option value="">Choose a job...</option>
              {jobs.map((j) => (
                <option key={j.id} value={j.id} disabled={busyJobIds.has(j.id)}>
                  {j.title}{j.job_code ? ` (${j.job_code})` : ""}{busyJobIds.has(j.id) ? " · request in progress" : ""}
                </option>
              ))}
            </select>
          </label>
          <div className="pm-channels">
            <label className="pm-check"><input type="checkbox" checked={youtube} onChange={(e) => setYoutube(e.target.checked)} /> ▶ YouTube Short</label>
            <label className="pm-check"><input type="checkbox" checked={whatsapp} onChange={(e) => setWhatsapp(e.target.checked)} /> 💬 WhatsApp</label>
          </div>
          <label>
            <span>Anything we should highlight? (optional)</span>
            <textarea rows={2} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. walk-in interview on Saturday, free transport" />
          </label>
          <label className="pm-consent">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>{elig.consent_text}</span>
          </label>
          <button type="submit" className="btn-primary" disabled={busy || !consent}>{busy ? "Sending..." : "Send ad request to CoreTech"}</button>
          <p className="pm-muted">Your request goes to the CoreTech team for approval. We'll email you when it's approved and when it's live.</p>
        </form>
      )}

      {msg && <p className="msg-success">{msg}</p>}
      {error && <p className="msg-error">{error}</p>}

      {items.length > 0 && (
        <div className="pm-mine">
          <h4>Your ad requests</h4>
          {items.map((p) => (
            <div key={p.id} className="pm-row">
              <div className="pm-row-main">
                <b>{p.request_code}</b> · {p.job ? p.job.title : "Job removed"}{p.job && p.job.job_code ? ` (${p.job.job_code})` : ""}
                <div className="pm-muted">{p.channels.map((c) => ({ youtube: "YouTube Short", whatsapp: "WhatsApp", minis: "Coretech Minis" }[c])).join(" + ")}{p.source === "admin" ? " · promoted by CoreTech" : ""}</div>
                {(p.youtube_post_id || p.whatsapp_post_id || p.minis_post_id) && (
                  <div className="pm-ids">
                    {p.youtube_post_id && <span>▶ {p.youtube_post_id} {p.youtube_url && <a href={p.youtube_url} target="_blank" rel="noopener noreferrer">watch ↗</a>}</span>}
                    {p.whatsapp_post_id && <span>💬 {p.whatsapp_post_id}</span>}
                    {p.minis_post_id && !p.minis_hidden && <span>🎬 {p.minis_post_id}</span>}
                  </div>
                )}
                {p.status === "rejected" && p.admin_note && <div className="pm-muted">Reason: {p.admin_note}</div>}
              </div>
              <div className="pm-row-side">
                <span className={"pm-status " + (STATUS_STYLE[p.status] || "pm-s-grey")}>{p.status_label}</span>
                {p.status === "pending" && <button type="button" className="btn-link" onClick={() => cancel(p)}>Cancel</button>}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
