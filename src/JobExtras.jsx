// JobExtras.jsx — job details that fit every kind of hiring, IT and non-IT:
// roles & responsibilities, work mode, shift / working hours and benefits.
// Used by the recruiter's Post a job / Edit job forms and shown to candidates on the job.

export const WORK_MODES = ["Work from office", "Hybrid", "Remote", "On-site / field work"];

export const SHIFT_OPTIONS = [
  "General shift (day)",
  "Rotational shifts",
  "Night shift",
  "A / B / C shifts",
  "UK shift",
  "US shift",
  "Flexible",
];

export const BENEFITS = [
  ["canteen", "Free / subsidised food", "M4 3v8a3 3 0 0 0 6 0V3M7 3v18M17 3c-2 2-2 6 0 8v10"],
  ["transport", "Company bus / transport", "M5 17h14V7a3 3 0 0 0-3-3H8a3 3 0 0 0-3 3zM5 12h14M8 17v3M16 17v3"],
  ["pf", "PF", "M4 21V10l8-6 8 6v11zM9 21v-6h6v6"],
  ["esi", "ESI / medical", "M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10zM12 9v5M9.5 11.5h5"],
  ["accommodation", "Accommodation / hostel", "M3 21V9l9-6 9 6v12M9 21v-5h6v5M3 12h18"],
  ["overtime", "Overtime pay", "M12 7v5l3 2M21 12a9 9 0 1 1-9-9"],
  ["uniform", "Uniform & safety shoes", "M8 3 4 6v4l3 1v10h10V11l3-1V6l-4-3c0 2-2 3-4 3s-4-1-4-3z"],
  ["bonus", "Attendance / annual bonus", "M12 8v13M5 12h14v9H5zM3 8h18v4H3zM12 8c-2-4-6-4-6-1s6 1 6 1zm0 0c2-4 6-4 6-1s-6 1-6 1z"],
  ["training", "On-the-job training", "M3 7l9-4 9 4-9 4zM7 9v5c3 2 7 2 10 0V9"],
  ["insurance", "Health / accident insurance", "M12 3 4 6v6c0 5 3.4 8.3 8 9 4.6-.7 8-4 8-9V6z"],
  ["fiveday", "5-day work week", "M3 5h18v16H3zM3 10h18M8 3v4M16 3v4"],
  ["flexible", "Flexible working hours", "M12 7v5l3 2M21 12a9 9 0 1 1-9-9M17 3l4 2-2 4"],
  ["laptop", "Laptop provided", "M4 5h16v10H4zM2 19h20"],
  ["wfh", "Work-from-home allowance", "M3 11l9-7 9 7v10H3zM9 21v-6h6v6"],
  ["learning", "Certifications & learning", "M4 4h11a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3zM18 20a2 2 0 0 0 2-2V6"],
  ["incentives", "Performance incentives", "M3 17l6-6 4 4 8-8M15 7h6v6"],
];

// Example responsibilities that match the job's domain.
const EXAMPLES = {
  it: "e.g.\nBuild and test new features for our web app (React, Node.js)\nFix bugs and review teammates' code\nWrite clear documentation",
  factory: "e.g.\nSet up and run CNC turning machines (Fanuc)\nCheck parts with vernier and micrometer\nKeep the machine area clean (5S)",
  general: "e.g.\nHandle customer enquiries and follow-ups\nPrepare daily and weekly reports\nWork with the team lead on targets",
};
function exampleFor(domain) {
  const d = (domain || "").toLowerCase();
  if (/\b(it|ites|software|tech|developer|data|cloud|digital|web)\b/.test(d)) return EXAMPLES.it;
  if (/manufactur|production|factory|plant|automo|mechanical|machin|industrial|aero/.test(d)) return EXAMPLES.factory;
  return EXAMPLES.general;
}

const BENEFIT_LABEL = Object.fromEntries(BENEFITS.map(([k, l]) => [k, l]));
const BENEFIT_ICON = Object.fromEntries(BENEFITS.map(([k, , d]) => [k, d]));

export function parseBenefits(value) {
  return (value || "").split(",").map((s) => s.trim()).filter((k) => BENEFIT_LABEL[k]);
}

export function parseLines(value) {
  return (value || "").split(/\n+/).map((s) => s.replace(/^[-•*\d.)\s]+/, "").trim()).filter(Boolean);
}

/* ---------- Recruiter form fields ---------- */

export function ResponsibilitiesField({ value, onChange, labelStyle, fieldStyle, domain }) {
  return (
    <div className="field">
      <label htmlFor="job-resp" style={labelStyle}>Roles &amp; responsibilities (one per line)</label>
      <textarea
        id="job-resp"
        rows={5}
        maxLength={3000}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={exampleFor(domain)}
        style={{ ...(fieldStyle || {}), minHeight: 110, resize: "vertical", width: "100%", boxSizing: "border-box" }}
      />
    </div>
  );
}

export function ShiftBenefitsFields({ workMode, onWorkMode, shift, onShift, benefits, onBenefits, labelStyle, fieldStyle }) {
  const picked = new Set(parseBenefits(benefits));
  function toggle(key) {
    const next = new Set(picked);
    if (next.has(key)) next.delete(key); else next.add(key);
    onBenefits(BENEFITS.map(([k]) => k).filter((k) => next.has(k)).join(","));
  }
  return (
    <>
      {onWorkMode && (
        <div className="field">
          <span style={labelStyle}>Work mode</span>
          <div role="radiogroup" aria-label="Work mode" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {WORK_MODES.map((m) => {
              const on = workMode === m;
              return (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => onWorkMode(on ? "" : m)}
                  style={{
                    minHeight: 40, padding: "0 14px", borderRadius: 999, cursor: "pointer", fontSize: 13, fontWeight: 600,
                    border: `1px solid ${on ? "#5B4BDB" : "#E3E2EC"}`, background: on ? "#F2F0FD" : "#fff", color: on ? "#3F31B5" : "#3B3960",
                  }}
                >
                  {m}
                </button>
              );
            })}
          </div>
        </div>
      )}
      <div className="field">
        <label htmlFor="job-shift" style={labelStyle}>Shift / working hours</label>
        <select id="job-shift" value={shift} onChange={(e) => onShift(e.target.value)} style={{ ...(fieldStyle || {}), width: "100%" }}>
          <option value="">Not specified</option>
          {SHIFT_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div className="field">
        <span style={labelStyle}>Benefits (tick all that apply)</span>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 8 }}>
          {BENEFITS.map(([k, label, d]) => {
            const on = picked.has(k);
            return (
              <label
                key={k}
                style={{
                  display: "flex", alignItems: "center", gap: 8, padding: "9px 10px", borderRadius: 10, cursor: "pointer",
                  border: `1px solid ${on ? "#5B4BDB" : "#E3E2EC"}`, background: on ? "#F2F0FD" : "#fff", fontSize: 13, fontWeight: 600,
                  color: on ? "#3F31B5" : "#3B3960", minHeight: 44, boxSizing: "border-box",
                }}
              >
                <input type="checkbox" checked={on} onChange={() => toggle(k)} style={{ margin: 0, flexShrink: 0 }} />
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}><path d={d} /></svg>
                {label}
              </label>
            );
          })}
        </div>
      </div>
    </>
  );
}

/* ---------- What candidates see ---------- */

export function JobExtrasView({ job, compact = false }) {
  const resp = parseLines(job?.responsibilities);
  const perks = parseBenefits(job?.benefits);
  if (!resp.length && !perks.length && !job?.shift && !job?.work_mode) return null;
  const h = { fontSize: compact ? 14 : 15, fontWeight: 700, color: "#17153B", margin: "16px 0 8px" };
  return (
    <div>
      {resp.length > 0 && (
        <>
          <h4 style={h}>Roles &amp; responsibilities</h4>
          <ul style={{ margin: 0, paddingLeft: 20, color: "#3B3960", fontSize: 14, lineHeight: 1.65 }}>
            {resp.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        </>
      )}
      {(job?.shift || job?.work_mode) && (
        <>
          <h4 style={h}>Work mode &amp; hours</h4>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {job?.work_mode && (
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#EEF2FF", border: "1px solid #C7D2FE", borderRadius: 999, padding: "5px 12px", fontSize: 13, fontWeight: 600, color: "#3F31B5" }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7v10H3z" /></svg>
              {job.work_mode}
            </span>
          )}
          {job?.shift && <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#F6F5FB", border: "1px solid #E3E2EC", borderRadius: 999, padding: "5px 12px", fontSize: 13, fontWeight: 600, color: "#17153B" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M12 7v5l3 2M21 12a9 9 0 1 1-9-9" /></svg>
            {job.shift}
          </span>}
          </div>
        </>
      )}
      {perks.length > 0 && (
        <>
          <h4 style={h}>Benefits</h4>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {perks.map((k) => (
              <span key={k} style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#ECFDF5", border: "1px solid #BBF7D0", color: "#166534", borderRadius: 999, padding: "6px 12px", fontSize: 13, fontWeight: 600 }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={BENEFIT_ICON[k]} /></svg>
                {BENEFIT_LABEL[k]}
              </span>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* Small row of benefit labels for job cards in lists */
export function BenefitBadges({ job, max = 3 }) {
  const perks = parseBenefits(job?.benefits);
  if (!perks.length && !job?.shift && !job?.work_mode) return null;
  const shown = perks.slice(0, max);
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6 }}>
      {job?.work_mode && <span style={{ fontSize: 11.5, fontWeight: 600, background: "#EEF2FF", color: "#3F31B5", borderRadius: 999, padding: "3px 9px" }}>{job.work_mode}</span>}
      {job?.shift && <span style={{ fontSize: 11.5, fontWeight: 600, background: "#F6F5FB", color: "#3B3960", borderRadius: 999, padding: "3px 9px" }}>{job.shift}</span>}
      {shown.map((k) => <span key={k} style={{ fontSize: 11.5, fontWeight: 600, background: "#ECFDF5", color: "#166534", borderRadius: 999, padding: "3px 9px" }}>{BENEFIT_LABEL[k]}</span>)}
      {perks.length > max && <span style={{ fontSize: 11.5, color: "#55536E", padding: "3px 4px" }}>+{perks.length - max} more</span>}
    </div>
  );
}
