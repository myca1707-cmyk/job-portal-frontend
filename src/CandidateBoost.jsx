// CandidateBoost.jsx — on the candidate's profile:
//   ProfileViews     how many recruiters looked at their profile this week
//   ProfileStrength  the profile meter, with every missing item as a one-tap "Add" button

import { useEffect, useState } from "react";

function timeAgo(iso) {
  if (!iso) return "";
  const t = new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(iso) ? iso : `${iso}Z`).getTime();
  const mins = Math.max(1, Math.round((Date.now() - t) / 60000));
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs === 1 ? "" : "s"} ago`;
  const days = Math.round(hrs / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

export function ProfileViews({ apiBase, token, complete }) {
  const [a, setA] = useState(null);

  useEffect(() => {
    fetch(`${apiBase}/candidates/me/activity`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => (res.ok ? res.json() : null))
      .then(setA)
      .catch(() => {});
  }, [apiBase, token]);

  if (!a) return null;
  const n = a.recruiters_this_week;
  const good = n > 0;

  return (
    <section
      aria-live="polite"
      style={{
        display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap", borderRadius: 14, padding: "14px 18px",
        background: a.profile_hidden ? "#FFF7ED" : good ? "linear-gradient(135deg,#EEF2FF,#F5F3FF)" : "#fff",
        border: `1px solid ${a.profile_hidden ? "#FED7AA" : good ? "#C7D2FE" : "#E4E3EF"}`, textAlign: "left",
      }}
    >
      <div style={{ width: 46, height: 46, borderRadius: 12, background: good ? "#4338CA" : "#EFEEF7", color: good ? "#fff" : "#55536E", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>
      </div>
      <div style={{ flex: "1 1 220px", minWidth: 0 }}>
        {a.profile_hidden ? (
          <>
            <p style={{ margin: 0, fontWeight: 800, fontSize: 16, color: "#9A3412" }}>Your profile is hidden from recruiters</p>
            <p style={{ margin: "2px 0 0", fontSize: 13, color: "#9A3412" }}>Turn on “Show my profile to recruiters” in Privacy &amp; data to be found again.</p>
          </>
        ) : (
          <>
            <p style={{ margin: 0, fontWeight: 800, fontSize: 16, color: "#17153B" }}>
              {good ? `${n} recruiter${n === 1 ? "" : "s"} viewed your profile this week` : "No recruiter has viewed your profile this week"}
            </p>
            <p style={{ margin: "2px 0 0", fontSize: 13, color: "#55536E" }}>
              {good
                ? `Last viewed ${timeAgo(a.last_viewed_at)} · ${a.recruiters_30d} in the last 30 days`
                : complete
                  ? "Keep applying to jobs that match your skills. Recruiters see your applications first."
                  : "Complete profiles show up first in recruiter searches. Fill in what's missing below."}
            </p>
          </>
        )}
      </div>
      {a.applications_in_progress > 0 && (
        <div style={{ textAlign: "center", flexShrink: 0 }}>
          <div style={{ fontWeight: 800, fontSize: 22, color: "#17153B", lineHeight: 1 }}>{a.applications_in_progress}</div>
          <div style={{ fontSize: 11.5, color: "#55536E" }}>applications<br />in progress</div>
        </div>
      )}
    </section>
  );
}

const ITEMS = [
  // [key, label, field id, check, points-weight]
  ["photo", "Profile photo", "cp-photo", (p, x) => x.hasPhoto],
  ["resume", "Resume", "cp-resume", (p) => !!p.resume_file],
  ["designation", "Current role", "cp-des", (p) => !!p.designation],
  ["skills", "Skills", "cp-skills", (p) => !!p.skills],
  ["experience", "Years of experience", "cp-yrs", (p) => p.years_of_experience !== null && p.years_of_experience !== undefined && p.years_of_experience !== ""],
  ["mobile", "Mobile number", "cp-mobile", (p) => !!p.mobile_number],
  ["location", "Location", "cp-loc", (p) => !!p.location],
  ["education", "Education", "cp-edu", (p) => !!p.education_level],
  ["field", "Field of study", "cp-field", (p) => !!p.field_of_study],
  ["institution", "College / institute", "cp-inst", (p) => !!p.institution_name],
  ["company", "Current company", "cp-co", (p) => !!p.current_company],
  ["cctc", "Current salary", "cp-cctc", (p) => p.current_ctc !== null && p.current_ctc !== undefined && p.current_ctc !== ""],
  ["ectc", "Expected salary", "cp-ectc", (p) => p.expected_ctc !== null && p.expected_ctc !== undefined && p.expected_ctc !== ""],
  ["notice", "Notice period", "cp-notice", (p) => !!p.notice_period],
  ["headline", "One-line headline", "cp-head", (p) => !!p.resume_headline],
  ["mother_tongue", "Mother tongue", "cp-mt", (p) => !!p.mother_tongue],
  ["languages", "Languages known", "cp-langs", (p) => !!p.languages_known],
  ["preferred", "Preferred job locations", "cp-pref", (p) => !!p.preferred_locations],
];

export function ProfileStrength({ profile, completion, hasPhoto, onFix }) {
  const [showAll, setShowAll] = useState(false);
  const missing = ITEMS.filter(([, , , ok]) => !ok(profile, { hasPhoto }));
  const level = completion >= 90 ? ["Excellent", "#166534", "#16A34A"] : completion >= 70 ? ["Good", "#3F31B5", "#5B4BDB"] : completion >= 40 ? ["Fair", "#92400E", "#D97706"] : ["Just started", "#991B1B", "#DC2626"];
  const shown = showAll ? missing : missing.slice(0, 5);
  const noTech = !profile.technical_skills;

  return (
    <div style={{ marginTop: 14, textAlign: "left" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10, flexWrap: "wrap", marginBottom: 6 }}>
        <span style={{ fontWeight: 700, fontSize: 14 }}>
          Profile strength: <span style={{ color: level[1] }}>{level[0]}</span>
        </span>
        <span style={{ fontWeight: 800, fontSize: 14, color: level[1] }}>{completion}%</span>
      </div>
      <div role="progressbar" aria-valuenow={completion} aria-valuemin={0} aria-valuemax={100} aria-label="Profile completion"
        style={{ height: 8, borderRadius: 999, background: "#EFEEF7", overflow: "hidden" }}>
        <div style={{ width: `${completion}%`, height: "100%", background: level[2], borderRadius: 999, transition: "width .4s" }} />
      </div>

      {missing.length > 0 ? (
        <>
          <p style={{ margin: "10px 0 6px", fontSize: 13, color: "#55536E" }}>
            Add {missing.length === 1 ? "this" : `these ${missing.length}`} to reach 100% and show up higher in recruiter searches:
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {shown.map(([key, label, id]) => (
              <button
                key={key}
                type="button"
                onClick={() => onFix(id)}
                style={{ display: "inline-flex", alignItems: "center", gap: 5, minHeight: 36, padding: "0 12px", borderRadius: 999, border: "1px dashed #A5B4FC", background: "#F5F3FF", color: "#3F31B5", fontWeight: 600, fontSize: 13, cursor: "pointer" }}
              >
                <span aria-hidden="true" style={{ fontSize: 15, lineHeight: 1 }}>+</span> {label}
              </button>
            ))}
            {missing.length > 5 && (
              <button type="button" onClick={() => setShowAll((v) => !v)} style={{ minHeight: 36, padding: "0 10px", border: 0, background: "none", color: "#55536E", fontSize: 13, cursor: "pointer", textDecoration: "underline" }}>
                {showAll ? "Show less" : `+${missing.length - 5} more`}
              </button>
            )}
          </div>
        </>
      ) : (
        <p style={{ margin: "10px 0 0", fontSize: 13, color: "#166534", fontWeight: 600 }}>Your profile is complete. Recruiters see everything they need.</p>
      )}
      {noTech && (
        <p style={{ margin: "10px 0 0", fontSize: 12.5, color: "#55536E" }}>
          Optional:{" "}
          <button type="button" onClick={() => onFix("cp-tech")} style={{ border: 0, background: "none", padding: 0, color: "#3F31B5", fontWeight: 700, cursor: "pointer", fontSize: 12.5 }}>
            add your technical skills
          </button>{" "}
          (machines, software, tools) so recruiters can find you by them.
        </p>
      )}
    </div>
  );
}
