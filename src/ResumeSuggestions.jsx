import { useState } from "react";

// Shows what the resume parser found and lets the candidate choose what to copy into their profile.
// suggestions: [{ field, label, value, current }]
const LIST_FIELDS = ["skills", "languages_known"]; // merged with what's already there instead of replaced

function mergeList(current, found) {
  const out = [];
  const seen = new Set();
  for (const item of `${current || ""},${found || ""}`.split(",")) {
    const t = item.trim();
    if (t && !seen.has(t.toLowerCase())) {
      seen.add(t.toLowerCase());
      out.push(t);
    }
  }
  return out.join(", ");
}

function proposed(s) {
  return LIST_FIELDS.includes(s.field) && s.current ? mergeList(s.current, s.value) : String(s.value);
}

export default function ResumeSuggestions({ suggestions, token, apiBase, onApplied, onClose }) {
  const rows = suggestions.filter((s) => proposed(s).trim().toLowerCase() !== String(s.current || "").trim().toLowerCase());
  const [picked, setPicked] = useState(() => {
    const init = {};
    // Pre-tick fields that are empty in the profile, and list fields we can merge safely
    rows.forEach((s) => { init[s.field] = !s.current || LIST_FIELDS.includes(s.field); });
    return init;
  });
  const [values, setValues] = useState(() => Object.fromEntries(rows.map((s) => [s.field, proposed(s)])));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  if (rows.length === 0) {
    return (
      <div className="cp-parse">
        <p className="cp-muted">Your profile already has everything we could read from this resume.</p>
        <button type="button" className="cp-btn" onClick={onClose}>OK</button>
      </div>
    );
  }

  const count = rows.filter((s) => picked[s.field]).length;

  async function apply() {
    setSaving(true);
    setError("");
    const body = {};
    rows.forEach((s) => {
      if (picked[s.field] && String(values[s.field] || "").trim()) body[s.field] = String(values[s.field]).trim();
    });
    try {
      const res = await fetch(`${apiBase}/candidates/me`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Couldn't update your profile");
      onApplied(data, Object.keys(body).length);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="cp-parse">
      <div className="cp-parse-head">
        <div>
          <strong>We read your resume</strong>
          <span>Tick what you want on your profile. You can edit any value first.</span>
        </div>
        <button type="button" className="btn-link" onClick={onClose}>Skip</button>
      </div>

      <div className="cp-parse-list">
        {rows.map((s) => (
          <label key={s.field} className={`cp-parse-row${picked[s.field] ? " is-on" : ""}`}>
            <input
              type="checkbox"
              checked={!!picked[s.field]}
              onChange={(e) => setPicked((p) => ({ ...p, [s.field]: e.target.checked }))}
            />
            <span className="cp-parse-label">{s.label}</span>
            <span className="cp-parse-value">
              {s.field === "skills" || s.field === "certifications" ? (
                <textarea
                  rows={2}
                  value={values[s.field]}
                  onChange={(e) => setValues((v) => ({ ...v, [s.field]: e.target.value }))}
                />
              ) : (
                <input
                  value={values[s.field]}
                  onChange={(e) => setValues((v) => ({ ...v, [s.field]: e.target.value }))}
                />
              )}
              {s.current && (
                <small>
                  {LIST_FIELDS.includes(s.field) ? "Adds to what you have now" : `Now: ${s.current}`}
                </small>
              )}
            </span>
          </label>
        ))}
      </div>

      {error && <p className="msg-error">{error}</p>}
      <div className="cp-parse-actions">
        <button type="button" className="cp-btn cp-btn-primary" disabled={saving || count === 0} onClick={apply}>
          {saving ? "Saving..." : `Add ${count} to my profile`}
        </button>
        <button type="button" className="cp-btn" onClick={onClose}>Not now</button>
      </div>
      <p className="cp-muted" style={{ marginTop: 8, fontSize: 12 }}>
        Read automatically, so please check the values. Nothing changes until you press Add.
      </p>
    </div>
  );
}
