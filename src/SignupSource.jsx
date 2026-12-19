import { useEffect, useState } from "react";

// "How did you hear about us?": an optional question on both signup forms, plus tracking links.
// Share links like https://www.coretechtalents.com/?src=whatsapp and the answer is filled in for the visitor.
// Super Admin sees the counts on the overview (GET /admin/signup-sources).

export const HEARD_FROM = [
  ["whatsapp", "WhatsApp"],
  ["instagram", "Instagram"],
  ["youtube", "YouTube / Coretech Minis"],
  ["linkedin", "LinkedIn"],
  ["google", "Google search"],
  ["college", "College / ITI"],
  ["friend", "Friend or family"],
  ["poster", "Poster or notice"],
  ["event", "Job fair or event"],
  ["other", "Other"],
];
const LABEL = Object.fromEntries([...HEARD_FROM, ["not_answered", "Didn't say"]]);
const KEY = "ct_src";

// Remember ?src= from the first page someone lands on (the signup form may open later)
(function rememberSource() {
  try {
    const src = new URLSearchParams(window.location.search).get("src");
    if (src && LABEL[src.toLowerCase()]) sessionStorage.setItem(KEY, src.toLowerCase());
  } catch {
    /* ignore */
  }
})();

export function savedSource() {
  try {
    return sessionStorage.getItem(KEY) || "";
  } catch {
    return "";
  }
}

export function HeardFromField({ value, onChange }) {
  return (
    <div className="field">
      <label htmlFor="heard-from">How did you hear about us? <span style={{ fontWeight: 400, color: "#6D6B80" }}>(optional)</span></label>
      <select id="heard-from" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Choose one</option>
        {HEARD_FROM.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
      </select>
    </div>
  );
}

function Bars({ title, counts }) {
  const rows = Object.entries(counts || {}).sort((a, b) => b[1] - a[1]);
  const total = rows.reduce((n, [, c]) => n + c, 0);
  const max = Math.max(1, ...rows.map(([, c]) => c));
  return (
    <div style={{ flex: "1 1 260px", minWidth: 0 }}>
      <p style={{ margin: "0 0 8px", fontWeight: 700, color: "#17153B" }}>{title} <span style={{ fontWeight: 500, color: "#6D6B80" }}>· {total}</span></p>
      {rows.length === 0 && <p className="hint" style={{ margin: 0 }}>No sign-ups yet.</p>}
      {rows.map(([src, c]) => (
        <div key={src} style={{ display: "grid", gridTemplateColumns: "130px 1fr 34px", alignItems: "center", gap: 8, margin: "5px 0", fontSize: 13 }}>
          <span style={{ color: src === "not_answered" ? "#94A3B8" : "#1E1B4B", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{LABEL[src] || src}</span>
          <span style={{ height: 10, borderRadius: 999, background: "#F1EFFD", overflow: "hidden" }}>
            <span style={{ display: "block", height: "100%", width: `${(c / max) * 100}%`, borderRadius: 999, background: src === "not_answered" ? "#CBD5E1" : "#6D28D9" }} />
          </span>
          <b style={{ textAlign: "right", color: "#17153B" }}>{c}</b>
        </div>
      ))}
    </div>
  );
}

// Super Admin overview card
export function SignupSources({ apiBase, adminKey }) {
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch(`${apiBase}/admin/signup-sources?days=${days}`, { headers: { "X-Admin-Key": adminKey } })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("Couldn't load sign-up sources"))))
      .then((d) => { setData(d); setError(""); })
      .catch((e) => setError(e.message));
  }, [apiBase, adminKey, days]);
  return (
    <div className="ac-card">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 10 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 16, color: "#17153B" }}>📣 Where sign-ups came from</h3>
          <p className="hint" style={{ margin: "2px 0 0" }}>From "How did you hear about us?" and ?src= links (e.g. coretechtalents.com/?src=whatsapp)</p>
        </div>
        <div className="ac-chips">
          {[7, 30, 90].map((d) => (
            <button key={d} type="button" className={"ac-chip" + (days === d ? " is-active" : "")} onClick={() => setDays(d)}>{d} days</button>
          ))}
        </div>
      </div>
      {error && <p className="msg-error">{error}</p>}
      {data && (
        <div style={{ display: "flex", gap: 28, flexWrap: "wrap" }}>
          <Bars title="Candidates" counts={data.candidates} />
          <Bars title="Recruiters" counts={data.recruiters} />
        </div>
      )}
    </div>
  );
}
