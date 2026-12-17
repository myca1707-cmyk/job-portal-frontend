import { useState, useEffect, useMemo } from "react";
import "./CandidateJobs.css";
import NatashaAssessment from "./NatashaAssessment";
import ReportJobButton from "./ReportJob";
import { CandidateOffers } from "./OfferLetters";
import { BenefitBadges, JobExtrasView } from "./JobExtras";

// Candidate dashboard: "Jobs" and "Applications" screens in the home-page theme
// (navy hero, violet accents, eyebrow labels, stat tiles).

const PIPELINE = ["applied", "shortlisted", "interview", "offer", "hired"];
const STAGE_LABEL = { applied: "Applied", shortlisted: "Shortlisted", interview: "Interview", offer: "Offer", hired: "Hired", rejected: "Not selected" };

function normStatus(s) {
  if (!s || s === "pending") return "applied";
  if (s === "accepted") return "hired";
  return s;
}

function timeAgo(iso) {
  if (!iso) return "";
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} week${days < 14 ? "" : "s"} ago`;
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function splitList(text) {
  return (text || "").split(",").map((s) => s.trim()).filter((s) => s && s.toLowerCase() !== "none");
}

function initial(name) {
  return (name || "C").trim().charAt(0).toUpperCase();
}

const Icon = {
  pin: "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  bag: "M4 8h16v11H4zM9 8V5h6v3",
  clock: "M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z",
  rupee: "M7 5h10M7 9h10M9 5c4 0 5 2 5 4s-1 4-5 4H7l7 6",
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3",
  close: "M6 6l12 12M18 6 6 18",
  spark: "M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z",
};

function Svg({ d, size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function Hero({ eyebrow, title, sub, children, stats }) {
  return (
    <section className="cj-hero">
      <p className="cj-eyebrow">{eyebrow}</p>
      <h1 className="cj-hero-title">{title}</h1>
      {sub && <p className="cj-hero-sub">{sub}</p>}
      {children}
      {stats && (
        <div className="cj-stats">
          {stats.map((s) => (
            <div key={s.label} className="cj-stat">
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

// ======================================================================
// JOBS
// ======================================================================

function useApply(token, apiBase, onApplied) {
  const [state, setState] = useState({}); // jobId -> { status, message }
  async function apply(jobId) {
    setState((s) => ({ ...s, [jobId]: { status: "applying" } }));
    try {
      const res = await fetch(`${apiBase}/candidates/jobs/${jobId}/apply`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const detail = typeof data.detail === "string" ? data.detail : "Couldn't apply";
        if (res.status === 400 && detail.toLowerCase().includes("already applied")) {
          setState((s) => ({ ...s, [jobId]: { status: "applied" } }));
          onApplied(jobId);
          return;
        }
        throw new Error(detail);
      }
      setState((s) => ({ ...s, [jobId]: { status: "applied", message: "Application sent" } }));
      onApplied(jobId, true);
    } catch (err) {
      setState((s) => ({ ...s, [jobId]: { status: "error", message: err.message } }));
    }
  }
  return [state, apply];
}

function ApplyButton({ applied, st, onApply, big }) {
  if (applied) return <span className={`cj-applied${big ? " is-big" : ""}`}>Applied ✓</span>;
  return (
    <button
      type="button"
      className={`cj-btn cj-btn-primary${big ? " is-big" : ""}`}
      disabled={st?.status === "applying"}
      onClick={(e) => { e.stopPropagation(); onApply(); }}
    >
      {st?.status === "applying" ? "Applying..." : "Apply now"}
    </button>
  );
}

function JobTile({ job, match, applied, st, onOpen, onApply }) {
  const skills = splitList(job.skills_required);
  return (
    <article className="cj-job" onClick={onOpen} tabIndex={0} onKeyDown={(e) => e.key === "Enter" && onOpen()}>
      <div className="cj-job-top">
        <div className="cj-logo">{initial(job.company_name)}</div>
        <div className="cj-job-head">
          <h3>{job.title}</h3>
          <p>{job.company_name || "Company"}</p>
        </div>
        {match != null && <span className="cj-match">{match}% match</span>}
      </div>

      <div className="cj-meta">
        {job.location && <span><Svg d={Icon.pin} size={13} />{job.location}</span>}
        {job.employment_type && <span><Svg d={Icon.bag} size={13} />{job.employment_type}</span>}
        {job.experience_required && <span><Svg d={Icon.clock} size={13} />{job.experience_required}</span>}
        {job.salary && <span><Svg d={Icon.rupee} size={13} />{job.salary}</span>}
      </div>

      {skills.length > 0 && (
        <div className="cj-tags">
          {skills.slice(0, 4).map((s) => <span key={s}>{s}</span>)}
          {skills.length > 4 && <span className="is-more">+{skills.length - 4}</span>}
        </div>
      )}
      <BenefitBadges job={job} />

      <div className="cj-job-foot">
        <span className="cj-posted">{job.domain ? `${job.domain} · ` : ""}Posted {timeAgo(job.created_at)}</span>
        <ApplyButton applied={applied} st={st} onApply={onApply} />
      </div>
      {st?.status === "error" && <p className="cj-error" onClick={(e) => e.stopPropagation()}>{st.message}</p>}
    </article>
  );
}

function JobDrawer({ job, match, applied, st, onApply, onClose, token, apiBase }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);

  const skills = splitList(job.skills_required);
  const paragraphs = (job.description || "").split(/\n+/).map((p) => p.trim()).filter(Boolean);

  return (
    <div className="cj-overlay" onClick={onClose}>
      <aside className="cj-drawer" role="dialog" aria-modal="true" aria-label={job.title} onClick={(e) => e.stopPropagation()}>
        <div className="cj-drawer-hero">
          <button type="button" className="cj-close" aria-label="Close" onClick={onClose}><Svg d={Icon.close} size={18} /></button>
          <div className="cj-logo is-lg">{initial(job.company_name)}</div>
          <p className="cj-eyebrow">{job.company_name || "Company"}</p>
          <h2>{job.title}</h2>
          <p className="cj-drawer-sub">{[job.location, job.employment_type].filter(Boolean).join(" · ")} · Posted {timeAgo(job.created_at)}</p>
          {match != null && <span className="cj-match is-light">{match}% match with your profile</span>}
        </div>

        <div className="cj-drawer-body">
          <div className="cj-facts">
            {[
              ["Experience", job.experience_required],
              ["Salary", job.salary],
              ["Location", job.location],
              ["Domain", job.domain],
            ].filter(([, v]) => v).map(([k, v]) => (
              <div key={k}><span>{k}</span><strong>{v}</strong></div>
            ))}
          </div>

          {skills.length > 0 && (
            <>
              <h4>Skills required</h4>
              <div className="cj-tags">{skills.map((s) => <span key={s}>{s}</span>)}</div>
            </>
          )}

          <h4>About the role</h4>
          {paragraphs.length ? paragraphs.map((p, i) => <p key={i} className="cj-desc">{p}</p>) : <p className="cj-desc">No description provided.</p>}
          <JobExtrasView job={job} compact />
        </div>

        <div className="cj-drawer-foot">
          {st?.status === "error" && <p className="cj-error">{st.message}</p>}
          {st?.status === "applied" && st.message && <p className="cj-ok">{st.message}. Track it under Applications.</p>}
          <ApplyButton applied={applied} st={st} onApply={onApply} big />
          <ReportJobButton job={job} apiBase={apiBase} token={token} className="cj-report" />
        </div>
      </aside>
    </div>
  );
}

export function CandidateJobs({ token, apiBase }) {
  const [jobs, setJobs] = useState([]);
  const [matches, setMatches] = useState({});
  const [appliedIds, setAppliedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [loc, setLoc] = useState("");
  const [type, setType] = useState("All");
  const [domain, setDomain] = useState("All");
  const [sort, setSort] = useState("new");
  const [openId, setOpenId] = useState(null);
  const [assessJob, setAssessJob] = useState(null);

  const [applyState, apply] = useApply(token, apiBase, (id, fresh) => {
    setAppliedIds((s) => new Set(s).add(id));
    if (!fresh) return;
    // If the recruiter set an assessment, Natasha runs it straight away
    fetch(`${apiBase}/assessments/job/${id}/for-me`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && d.has_assessment && !d.attempt) {
          setOpenId(null);
          setAssessJob(id);
        }
      })
      .catch(() => {});
  });

  useEffect(() => {
    const auth = { headers: { Authorization: `Bearer ${token}` } };
    setLoading(true);
    Promise.all([
      fetch(`${apiBase}/jobs/`).then((r) => r.json()),
      fetch(`${apiBase}/jobs/me/matched-jobs`, auth).then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
      fetch(`${apiBase}/candidates/my-applications`, auth).then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
    ])
      .then(([jobList, matched, apps]) => {
        setJobs(Array.isArray(jobList) ? jobList : []);
        const m = {};
        for (const row of matched.matches || []) m[row.job_id] = row.match_score;
        setMatches(m);
        setAppliedIds(new Set((apps.applications || []).map((a) => a.job_id)));
      })
      .catch((err) => setError(err.message || "Couldn't load jobs"))
      .finally(() => setLoading(false));
  }, [token, apiBase]);

  const types = useMemo(() => ["All", ...new Set(jobs.map((j) => j.employment_type).filter(Boolean))], [jobs]);
  const domains = useMemo(() => ["All", ...new Set(jobs.map((j) => j.domain).filter(Boolean))], [jobs]);
  const locations = useMemo(() => [...new Set(jobs.map((j) => (j.location || "").trim()).filter(Boolean))].sort(), [jobs]);
  const companies = useMemo(() => new Set(jobs.map((j) => j.company_name).filter(Boolean)).size, [jobs]);
  const newThisWeek = jobs.filter((j) => Date.now() - new Date(j.created_at).getTime() < 7 * 86400000).length;

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = jobs.filter((j) => {
      if (type !== "All" && j.employment_type !== type) return false;
      if (domain !== "All" && j.domain !== domain) return false;
      if (loc && (j.location || "").trim() !== loc) return false;
      if (!needle) return true;
      return [j.title, j.company_name, j.skills_required, j.location, j.domain].some((v) => (v || "").toLowerCase().includes(needle));
    });
    if (sort === "match") list.sort((a, b) => (matches[b.id] ?? -1) - (matches[a.id] ?? -1));
    else list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return list;
  }, [jobs, q, type, domain, loc, sort, matches]);

  const recommended = jobs
    .filter((j) => matches[j.id] != null && !appliedIds.has(j.id))
    .sort((a, b) => matches[b.id] - matches[a.id])
    .slice(0, 6);
  const openJob = jobs.find((j) => j.id === openId);
  const anyFilter = q || loc || type !== "All" || domain !== "All";

  return (
    <div className="cj">
      <Hero
        eyebrow="Jobs · Verified companies only"
        title="Find your next role."
        sub="Openings from approved employers across IT, engineering, manufacturing and business teams."
        stats={[
          { value: loading ? "–" : jobs.length, label: "Open roles" },
          { value: loading ? "–" : companies, label: "Companies hiring" },
          { value: loading ? "–" : newThisWeek, label: "New this week" },
        ]}
      >
        <form className="cj-search" onSubmit={(e) => e.preventDefault()} role="search">
          <label className="cj-search-q">
            <Svg d={Icon.search} size={17} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Job title, skill or company" aria-label="Search jobs" />
          </label>
          <label className="cj-search-loc">
            <Svg d={Icon.pin} size={16} />
            <select value={loc} onChange={(e) => setLoc(e.target.value)} aria-label="Location">
              <option value="">All locations</option>
              {locations.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </label>
        </form>
      </Hero>

      {recommended.length > 0 && !anyFilter && (
        <section className="cj-section">
          <div className="cj-section-head">
            <div>
              <p className="cj-eyebrow is-dark"><Svg d={Icon.spark} size={12} /> Picked for you</p>
              <h2>Recommended jobs</h2>
            </div>
            <span className="cj-muted">Based on your skills and experience</span>
          </div>
          <div className="cj-rec">
            {recommended.map((j) => (
              <button key={j.id} type="button" className="cj-rec-card" onClick={() => setOpenId(j.id)}>
                <span className="cj-match">{matches[j.id]}% match</span>
                <strong>{j.title}</strong>
                <span>{j.company_name}</span>
                <span className="cj-muted">{[j.location, j.employment_type].filter(Boolean).join(" · ")}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="cj-section">
        <div className="cj-toolbar">
          <div className="cj-chips" role="group" aria-label="Job type">
            {types.map((t) => (
              <button key={t} type="button" className={type === t ? "is-on" : ""} onClick={() => setType(t)}>{t === "All" ? "All types" : t}</button>
            ))}
          </div>
          <div className="cj-toolbar-right">
            {domains.length > 2 && (
              <select value={domain} onChange={(e) => setDomain(e.target.value)} aria-label="Domain">
                {domains.map((d) => <option key={d} value={d}>{d === "All" ? "All domains" : d}</option>)}
              </select>
            )}
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
              <option value="new">Newest first</option>
              {Object.keys(matches).length > 0 && <option value="match">Best match</option>}
            </select>
          </div>
        </div>

        <div className="cj-count">
          <span>{loading ? "Loading openings..." : `${filtered.length} opening${filtered.length === 1 ? "" : "s"}`}</span>
          {anyFilter && (
            <button type="button" className="cj-link" onClick={() => { setQ(""); setLoc(""); setType("All"); setDomain("All"); }}>Clear filters</button>
          )}
        </div>

        {error && <p className="cj-error">{error}</p>}

        {!loading && filtered.length === 0 && !error && (
          <div className="cj-empty">
            <strong>No jobs match your search</strong>
            <span>Try a different skill or location, or clear the filters.</span>
          </div>
        )}

        <div className="cj-grid">
          {filtered.map((j) => (
            <JobTile
              key={j.id}
              job={j}
              match={matches[j.id]}
              applied={appliedIds.has(j.id)}
              st={applyState[j.id]}
              onOpen={() => setOpenId(j.id)}
              onApply={() => apply(j.id)}
            />
          ))}
        </div>
      </section>

      {assessJob && (
        <NatashaAssessment jobId={assessJob} token={token} apiBase={apiBase} onClose={() => setAssessJob(null)} />
      )}

      {openJob && (
        <JobDrawer
          job={openJob}
          match={matches[openJob.id]}
          applied={appliedIds.has(openJob.id)}
          st={applyState[openJob.id]}
          onApply={() => apply(openJob.id)}
          onClose={() => setOpenId(null)}
          token={token}
          apiBase={apiBase}
        />
      )}
    </div>
  );
}

// ======================================================================
// APPLICATIONS
// ======================================================================

function Tracker({ status }) {
  const s = normStatus(status);
  const rejected = s === "rejected";
  const idx = rejected ? -1 : PIPELINE.indexOf(s);
  return (
    <ol className={`cj-track${rejected ? " is-closed" : ""}`} aria-label={`Stage: ${STAGE_LABEL[s] || s}`}>
      {PIPELINE.map((stage, i) => (
        <li key={stage} className={`${i < idx ? "is-done" : ""}${i === idx ? " is-now" : ""}`}>
          <i />
          <span>{STAGE_LABEL[stage]}</span>
        </li>
      ))}
    </ol>
  );
}

const APP_TABS = [
  ["all", "All"],
  ["active", "In progress"],
  ["interview", "Interviews"],
  ["offer", "Offers"],
  ["closed", "Closed"],
];

function inTab(app, tab) {
  const s = normStatus(app.status);
  if (tab === "all") return true;
  if (tab === "active") return ["applied", "shortlisted", "interview", "offer"].includes(s);
  if (tab === "interview") return s === "interview";
  if (tab === "offer") return s === "offer" || s === "hired";
  if (tab === "closed") return s === "rejected" || s === "hired";
  return true;
}

const NEXT_STEP = {
  applied: "The recruiter is reviewing your profile.",
  shortlisted: "You're shortlisted. Expect an interview invite soon.",
  interview: "Interview stage. Check the Interviews tab for your schedule.",
  offer: "You have an offer. The recruiter will contact you with details.",
  hired: "Congratulations, you've been hired!",
  rejected: "Not selected this time. Keep applying, new roles come in every week.",
};

export function CandidateApplications({ token, apiBase, onBrowse, onInterviews }) {
  const [assessJob, setAssessJob] = useState(null);
  const [reload, setReload] = useState(0);
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("all");
  const [q, setQ] = useState("");

  useEffect(() => {
    setLoading(true);
    fetch(`${apiBase}/candidates/my-applications`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.detail || "Couldn't load your applications");
        setApps(data.applications || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token, apiBase, reload]);

  const pendingTests = apps.filter((a) => a.assessment_status === "pending" || a.assessment_status === "in_progress");
  const count = (t) => apps.filter((a) => inTab(a, t)).length;
  const needle = q.trim().toLowerCase();
  const shown = apps.filter((a) => inTab(a, tab) && (!needle || `${a.job_title} ${a.company_name} ${a.location}`.toLowerCase().includes(needle)));

  return (
    <div className="cj">
      <Hero
        eyebrow="My applications"
        title="Track every application."
        sub="See where each one stands, from applied to hired."
        stats={[
          { value: loading ? "–" : apps.length, label: "Applied" },
          { value: loading ? "–" : count("active"), label: "In progress" },
          { value: loading ? "–" : count("interview"), label: "Interviews" },
          { value: loading ? "–" : count("offer"), label: "Offers" },
        ]}
      />

      <CandidateOffers apiBase={apiBase} token={token} />

      {pendingTests.length > 0 && (
        <div className="cj-callout">
          <div>
            <strong>Natasha has {pendingTests.length} assessment{pendingTests.length > 1 ? "s" : ""} waiting for you</strong>
            <span>Recruiters review candidates who finish the assessment first.</span>
          </div>
          <button type="button" className="cj-btn cj-btn-primary" onClick={() => setAssessJob(pendingTests[0].job_id)}>Start now</button>
        </div>
      )}

      <section className="cj-section">
        <div className="cj-toolbar">
          <div className="cj-chips" role="tablist" aria-label="Filter applications">
            {APP_TABS.map(([key, label]) => (
              <button key={key} type="button" role="tab" aria-selected={tab === key} className={tab === key ? "is-on" : ""} onClick={() => setTab(key)}>
                {label} <em>{loading ? "" : count(key)}</em>
              </button>
            ))}
          </div>
          {apps.length > 4 && (
            <label className="cj-mini-search">
              <Svg d={Icon.search} size={14} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search applications" aria-label="Search applications" />
            </label>
          )}
        </div>

        {loading && <p className="cj-muted">Loading your applications...</p>}
        {error && <p className="cj-error">{error}</p>}

        {!loading && !error && apps.length === 0 && (
          <div className="cj-empty">
            <strong>You haven't applied to any jobs yet</strong>
            <span>Browse openings from verified companies and apply in one click.</span>
            {onBrowse && <button type="button" className="cj-btn cj-btn-primary" onClick={onBrowse}>Browse jobs</button>}
          </div>
        )}
        {!loading && apps.length > 0 && shown.length === 0 && (
          <div className="cj-empty"><strong>Nothing here yet</strong><span>No applications in this group.</span></div>
        )}

        <div className="cj-apps">
          {shown.map((a) => {
            const s = normStatus(a.status);
            return (
              <article key={a.application_id} className={`cj-app is-${s}`}>
                <div className="cj-app-top">
                  <div className="cj-logo">{initial(a.company_name)}</div>
                  <div className="cj-job-head">
                    <h3>{a.job_title}</h3>
                    <p>{[a.company_name, a.location, a.employment_type].filter(Boolean).join(" · ")}</p>
                  </div>
                  <span className={`cj-status is-${s}`}>{STAGE_LABEL[s] || s}</span>
                </div>
                <Tracker status={a.status} />
                <div className="cj-app-foot">
                  <span className="cj-muted">Applied {timeAgo(a.applied_at)}</span>
                  <span className="cj-next">{NEXT_STEP[s]}</span>
                  {s === "interview" && onInterviews && (
                    <button type="button" className="cj-link" onClick={onInterviews}>View interview →</button>
                  )}
                  {(a.assessment_status === "pending" || a.assessment_status === "in_progress") && (
                    <button type="button" className="cj-btn cj-btn-primary cj-btn-sm" onClick={() => setAssessJob(a.job_id)}>
                      {a.assessment_status === "in_progress" ? "Continue assessment" : `Take assessment${a.assessment_minutes ? ` (${a.assessment_minutes} min)` : ""}`}
                    </button>
                  )}
                  {a.assessment_status === "completed" && <span className="cj-done">Assessment done ✓</span>}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {assessJob && (
        <NatashaAssessment
          jobId={assessJob}
          token={token}
          apiBase={apiBase}
          onClose={(finished) => { setAssessJob(null); if (finished) setReload((n) => n + 1); }}
        />
      )}
    </div>
  );
}
