import { useCallback, useEffect, useRef, useState } from "react";
import { adminApi as api } from "./adminApi";
import { AD_SIZES, downloadAd, drawAd } from "./adDesign";
import "./Promotions.css";

// Super Admin: recruiters' requests to advertise jobs on CoreTech's YouTube (Shorts) and WhatsApp.
// Approve -> design & download the ad -> post it -> mark as posted (creates the Post ID).

const STATUS_STYLE = { pending: "ac-b-violet", approved: "ac-b-amber", posted: "ac-b-green", rejected: "ac-b-red", cancelled: "ac-b-grey" };
const CHANNEL_LABEL = { youtube: "▶ YouTube Short", whatsapp: "💬 WhatsApp", minis: "🎬 Coretech Minis" };

function fmt(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
  } catch {
    return iso;
  }
}

function AdPreview({ ad, sizeKey }) {
  const ref = useRef(null);
  useEffect(() => {
    let alive = true;
    const draw = () => alive && ref.current && drawAd(ref.current, ad, sizeKey);
    draw();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
    return () => { alive = false; };
  }, [ad, sizeKey]);
  return <canvas ref={ref} className={"pm-canvas " + (sizeKey === "youtube" ? "is-tall" : "is-square")} aria-label="Ad preview" />;
}

function PromoCard({ p, apiBase, adminKey, onChanged, setMsg, setError }) {
  const [open, setOpen] = useState(p.status === "pending" || p.status === "approved");
  const [note, setNote] = useState(p.admin_note || "");
  const [design, setDesign] = useState({ ad_headline: p.ad_headline || "", ad_tagline: p.ad_tagline || "", ad_cta: p.ad_cta || "" });
  const [sizeKey, setSizeKey] = useState(p.channels.includes("youtube") ? "youtube" : "whatsapp");
  const [ytLink, setYtLink] = useState("");
  const [fixLink, setFixLink] = useState("");
  const [waRef, setWaRef] = useState("");
  const [busy, setBusy] = useState("");
  const job = p.job || {};
  const rec = p.recruiter || {};
  const ad = { ...p, ...design, job };

  async function call(path, body, method = "POST", key = path) {
    setBusy(key);
    setError("");
    try {
      const res = await api(apiBase, adminKey, `/admin/promotions/${p.id}${path}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body || {}),
      });
      setMsg(res.message);
      onChanged();
      return res;
    } catch (e) {
      setError(e.message);
      return null;
    } finally {
      setBusy("");
    }
  }

  async function saveDesign() {
    await call("/design", design, "PATCH", "design");
  }

  async function download(key) {
    setBusy("dl-" + key);
    try {
      await downloadAd(ad, key);
    } finally {
      setBusy("");
    }
  }

  const ytDone = !!p.youtube_post_id;
  const waDone = !!p.whatsapp_post_id;
  const canWork = p.status === "approved" || p.status === "posted";

  return (
    <div className={"pm-card" + (p.status === "pending" ? " is-new" : "")}>
      <button type="button" className="pm-head" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <div>
          <div className="pm-code">{p.request_code} · <span className={"ac-badge " + (STATUS_STYLE[p.status] || "ac-b-grey")}>{p.status_label}</span>{p.source === "admin" && <> · <span className="ac-badge ac-b-grey">Promoted by CoreTech</span></>}</div>
          <div className="pm-title">{job.title || "Job removed"} {job.job_code && <small>({job.job_code})</small>}</div>
          <div className="pm-sub">
            {job.company_name || rec.company_name || "—"} · {p.channels.map((c) => CHANNEL_LABEL[c]).join(" + ")} · requested {fmt(p.created_at)}
          </div>
        </div>
        <span className="pm-chev">{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div className="pm-body">
          <div className="pm-grid">
            <div>
              <p className="pm-label">Recruiter</p>
              <p>{rec.full_name} · {rec.email}{rec.mobile_number ? ` · ${rec.mobile_number}` : ""}</p>
              <p className="pm-label">{p.source === "admin" ? "Started by" : "Consent"}</p>
              <p>{p.source === "admin" ? `Super Admin on ${fmt(p.created_at)}` : `✅ Given in the portal on ${fmt(p.consent_at)} (version ${p.consent_version})`}</p>
              {p.recruiter_note && (<><p className="pm-label">Recruiter's note</p><p className="pm-quote">{p.recruiter_note}</p></>)}
              {p.job_link && <p><a className="ac-link" href={p.job_link} target="_blank" rel="noopener noreferrer">Open the job on the portal ↗</a></p>}
            </div>
            <div>
              <p className="pm-label">Post IDs</p>
              {p.channels.includes("youtube") && (
                <p>▶ YouTube: {ytDone ? <><b>{p.youtube_post_id}</b> · <a className="ac-link" href={p.youtube_url} target="_blank" rel="noopener noreferrer">watch ↗</a></> : <span className="pm-muted">not posted yet</span>}</p>
              )}
              {p.channels.includes("whatsapp") && (
                <p>💬 WhatsApp: {waDone ? <b>{p.whatsapp_post_id}</b> : <span className="pm-muted">not posted yet</span>}</p>
              )}
              <p>🎬 Coretech Minis: {p.minis_post_id ? <><b>{p.minis_post_id}</b>{p.minis_hidden ? <span className="pm-muted"> · hidden</span> : <span className="pm-muted"> · live on Services &amp; Career pages</span>}</> : <span className="pm-muted">{p.channels.includes("minis") ? "not published yet" : "not added"}</span>}</p>
            </div>
          </div>

          {p.status === "pending" && (
            <div className="pm-decide">
              <label className="ac-field">
                <span>Note to the recruiter (optional; shown in the email)</span>
                <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} />
              </label>
              <div className="ac-actions">
                <button type="button" className="ac-btn" disabled={!!busy} onClick={() => call("/approve", { admin_note: note || undefined }, "POST", "approve")}>
                  {busy === "approve" ? "Approving..." : "✓ Approve request"}
                </button>
                <button type="button" className="ac-btn ac-btn-danger" disabled={!!busy || !note.trim()} title={!note.trim() ? "Write the reason in the note first" : ""} onClick={() => call("/reject", { admin_note: note }, "POST", "reject")}>
                  {busy === "reject" ? "Rejecting..." : "Reject"}
                </button>
              </div>
              <p className="pm-muted">To reject, write the reason in the note: the recruiter receives it by email.</p>
            </div>
          )}

          {canWork && (
            <>
              <h3 className="pm-h3">1. Design the ad</h3>
              <div className="pm-designer">
                <div className="pm-fields">
                  <label className="ac-field"><span>Headline</span>
                    <input value={design.ad_headline} maxLength={80} onChange={(e) => setDesign({ ...design, ad_headline: e.target.value })} />
                  </label>
                  <label className="ac-field"><span>Tagline</span>
                    <input value={design.ad_tagline} maxLength={120} onChange={(e) => setDesign({ ...design, ad_tagline: e.target.value })} />
                  </label>
                  <label className="ac-field"><span>Call to action</span>
                    <input value={design.ad_cta} maxLength={80} onChange={(e) => setDesign({ ...design, ad_cta: e.target.value })} />
                  </label>
                  <p className="pm-muted">Location, salary, experience, skills and Job ID come from the job post. No candidate data is used.</p>
                  <div className="ac-actions">
                    <button type="button" className="ac-btn ac-btn-ghost ac-btn-sm" disabled={!!busy} onClick={saveDesign}>{busy === "design" ? "Saving..." : "Save text"}</button>
                  </div>
                  <div className="ac-chips" style={{ marginTop: 10 }}>
                    {Object.entries(AD_SIZES).map(([k, s]) => (
                      <button key={k} type="button" className={"ac-chip" + (sizeKey === k ? " is-active" : "")} onClick={() => setSizeKey(k)}>{s.label}</button>
                    ))}
                  </div>
                  <div className="ac-actions" style={{ marginTop: 10 }}>
                    {p.channels.map((k) => (
                      <button key={k} type="button" className="ac-btn ac-btn-sm" disabled={!!busy} onClick={() => download(k)}>
                        {busy === "dl-" + k ? "Preparing..." : `⬇ Download ${k === "youtube" ? "YouTube Short" : "WhatsApp"} image`}
                      </button>
                    ))}
                  </div>
                </div>
                <AdPreview ad={ad} sizeKey={sizeKey} />
              </div>

              <h3 className="pm-h3">2. Post it, then mark it as posted</h3>
              <p className="pm-muted">Marking a channel as posted creates its Post ID and emails it to the recruiter.</p>
              {p.channels.includes("youtube") && !ytDone && (
                <div className="pm-post">
                  <input placeholder="https://youtube.com/shorts/..." value={ytLink} onChange={(e) => setYtLink(e.target.value)} />
                  <button type="button" className="ac-btn ac-btn-sm" disabled={!!busy || !ytLink.trim()} onClick={() => call("/posted", { channel: "youtube", link: ytLink.trim() }, "POST", "yt")}>
                    {busy === "yt" ? "Saving..." : "▶ Mark YouTube as posted"}
                  </button>
                </div>
              )}
              {ytDone && (
                <div className="pm-post">
                  <input placeholder="Change the YouTube video link: https://youtube.com/shorts/..." value={fixLink} onChange={(e) => setFixLink(e.target.value)} />
                  <button type="button" className="ac-btn ac-btn-ghost ac-btn-sm" disabled={!!busy || !fixLink.trim()} onClick={async () => { if (await call("/youtube-link", { link: fixLink.trim() }, "POST", "fix")) setFixLink(""); }}>
                    {busy === "fix" ? "Saving..." : "Update YouTube link"}
                  </button>
                </div>
              )}
              {p.channels.includes("whatsapp") && !waDone && (
                <div className="pm-post">
                  <input placeholder="Channel or group name / link (optional)" value={waRef} onChange={(e) => setWaRef(e.target.value)} />
                  <button type="button" className="ac-btn ac-btn-sm" disabled={!!busy} onClick={() => call("/posted", { channel: "whatsapp", link: waRef.trim() || undefined }, "POST", "wa")}>
                    {busy === "wa" ? "Saving..." : "💬 Mark WhatsApp as posted"}
                  </button>
                </div>
              )}
              <div className="pm-post">
                {!p.minis_post_id ? (
                  <button type="button" className="ac-btn ac-btn-sm" disabled={!!busy || !p.youtube_url} title={!p.youtube_url ? "Post the YouTube Short first: Minis plays that video" : ""} onClick={() => call("/posted", { channel: "minis" }, "POST", "mn")}>
                    {busy === "mn" ? "Publishing..." : "🎬 Publish on Coretech Minis (Services page)"}
                  </button>
                ) : (
                  <button type="button" className="ac-btn ac-btn-ghost ac-btn-sm" disabled={!!busy} onClick={() => call("/minis", { hidden: !p.minis_hidden }, "POST", "mnh")}>
                    {p.minis_hidden ? "Show on Coretech Minis again" : "Hide from Coretech Minis"}
                  </button>
                )}
              </div>
              {p.status === "approved" && (
                <div className="ac-actions" style={{ marginTop: 12 }}>
                  <button type="button" className="ac-btn ac-btn-ghost ac-btn-sm" disabled={!!busy || !note.trim()} title={!note.trim() ? "Write the reason in the note below first" : ""} onClick={() => call("/reject", { admin_note: note }, "POST", "reject")}>Withdraw approval (reject)</button>
                  <input className="pm-inline-note" placeholder="Reason (emailed to the recruiter)" value={note} onChange={(e) => setNote(e.target.value)} />
                </div>
              )}
            </>
          )}

          {(p.status === "rejected" || p.status === "cancelled") && p.admin_note && <p className="pm-quote">Note: {p.admin_note}</p>}
        </div>
      )}
    </div>
  );
}

function NewJobs({ apiBase, adminKey, onPromoted, setMsg, setError }) {
  const [items, setItems] = useState(null);
  const [opts, setOpts] = useState({ youtube: true, minis: true, whatsapp: false });
  const [busy, setBusy] = useState(null);

  const load = useCallback(() => {
    api(apiBase, adminKey, "/admin/promotions/new-jobs").then((d) => setItems(d.items)).catch(() => setItems([]));
  }, [apiBase, adminKey]);
  useEffect(() => { load(); }, [load]);

  async function promote(job) {
    setBusy(job.id);
    setError("");
    try {
      const res = await api(apiBase, adminKey, "/admin/promotions/promote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ job_id: job.id, ...opts }),
      });
      setMsg(res.message);
      load();
      onPromoted();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(null);
    }
  }

  if (!items || items.length === 0) return null;
  return (
    <div className="ac-card pm-newjobs">
      <h3 className="pm-h3" style={{ marginTop: 0 }}>🆕 New jobs to promote <small>({items.length}, last 30 days)</small></h3>
      <p className="pm-muted">Promote any new job yourself: it opens below, ready to design and post. Coretech Minis plays the job's YouTube Short, so post on YouTube first.</p>
      <div className="pm-channels" style={{ margin: "10px 0" }}>
        {[["youtube", "▶ YouTube Short"], ["minis", "🎬 Coretech Minis"], ["whatsapp", "💬 WhatsApp"]].map(([k, label]) => (
          <label key={k} className="pm-check"><input type="checkbox" checked={opts[k]} onChange={(e) => setOpts({ ...opts, [k]: e.target.checked })} /> {label}</label>
        ))}
      </div>
      <div className="pm-newlist">
        {items.slice(0, 15).map((j) => (
          <div key={j.id} className="pm-newrow">
            <div>
              <b>{j.title}</b> {j.job_code && <small className="pm-muted">({j.job_code})</small>}
              <div className="pm-muted">{[j.company_name, j.location, j.salary].filter(Boolean).join(" · ")} · posted {fmt(j.created_at)}</div>
            </div>
            <button type="button" className="ac-btn ac-btn-sm" disabled={busy !== null || !(opts.youtube || opts.minis || opts.whatsapp)} onClick={() => promote(j)}>
              {busy === j.id ? "Creating..." : "📣 Promote"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminPromotions({ apiBase, adminKey, onCountChange }) {
  const [status, setStatus] = useState("open");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  const load = useCallback(() => {
    const params = new URLSearchParams({ status, page: String(page), page_size: "20" });
    api(apiBase, adminKey, `/admin/promotions?${params}`)
      .then((d) => { setData(d); setError(""); })
      .catch((e) => setError(e.message));
    api(apiBase, adminKey, "/admin/promotions/summary")
      .then((s) => onCountChange && onCountChange(s.pending))
      .catch(() => {});
  }, [apiBase, adminKey, status, page, onCountChange]);

  useEffect(() => { load(); }, [load]);

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.page_size)) : 1;

  return (
    <>
      <div className="ac-pagehead">
        <div>
          <small>Premium</small>
          <h1>Ad requests</h1>
          <p>Advertise jobs on CoreTech's YouTube Shorts, WhatsApp and the Coretech Minis feed on the Services page. Recruiters' requests are also emailed to info@coretechtalents.com.</p>
        </div>
      </div>

      <NewJobs apiBase={apiBase} adminKey={adminKey} onPromoted={() => { setStatus("open"); setPage(1); load(); }} setMsg={setMsg} setError={setError} />

      <div className="ac-card">
        <div className="ac-toolbar">
          <div className="ac-chips">
            {[["open", "Open"], ["pending", "Pending"], ["approved", "Approved"], ["posted", "Posted"], ["rejected", "Rejected"], ["cancelled", "Cancelled"], ["all", "All"]].map(([k, label]) => (
              <button key={k} type="button" className={"ac-chip" + (status === k ? " is-active" : "")} onClick={() => { setStatus(k); setPage(1); }}>{label}</button>
            ))}
          </div>
        </div>

        {msg && <div className="ac-msg ok">{msg}</div>}
        {error && <div className="ac-msg err">{error}</div>}
        {!data && !error && <p className="ac-empty">Loading requests...</p>}
        {data && data.items.length === 0 && (
          <div className="ac-empty"><div style={{ fontSize: 30, textAlign: "center" }}>📣</div>No ad requests here.</div>
        )}
        <div className="pm-list">
          {data && data.items.map((p) => (
            <PromoCard key={p.id} p={p} apiBase={apiBase} adminKey={adminKey} onChanged={load} setMsg={setMsg} setError={setError} />
          ))}
        </div>

        {data && data.total > data.page_size && (
          <div className="ac-pager">
            <span>{data.total} requests · page {data.page} of {totalPages}</span>
            <div>
              <button type="button" className="ac-btn ac-btn-ghost ac-btn-sm" disabled={page <= 1} onClick={() => setPage((x) => x - 1)}>← Prev</button>
              <button type="button" className="ac-btn ac-btn-ghost ac-btn-sm" disabled={page >= totalPages} onClick={() => setPage((x) => x + 1)}>Next →</button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
