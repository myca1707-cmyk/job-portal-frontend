import { useState, useEffect } from "react";
import "./RecruiterAssessment.css";

// Recruiter side of Natasha's screening assessments:
//   <AssessmentBuilder job token apiBase onClose onSaved />  build or edit the questions for one job
//   <AssessmentRanking job token apiBase applicants onStatusChanged onOpenApplicant />  best-fit ranking

async function api(apiBase, token, path, method = "GET", body) {
  const res = await fetch(`${apiBase}${path}`, {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = Array.isArray(data.detail) ? "Check the questions and try again" : data.detail;
    throw new Error(detail || "Something went wrong");
  }
  return data;
}

const blankMcq = () => ({ kind: "mcq", text: "", options: ["", "", ""], correct_index: 0, marks: 1 });
const blankYesNo = () => ({ kind: "yesno", text: "", required_answer: "yes", knockout: true, marks: 0 });

// Starter questions by job domain, so recruiters don't begin from an empty page
const STARTERS = {
  manufacturing: [
    { kind: "mcq", text: "Which G-code sets absolute positioning on a CNC machine?", options: ["G90", "G91", "G28", "G54"], correct_index: 0, marks: 2 },
    { kind: "mcq", text: "What is the least count of a standard vernier caliper?", options: ["0.1 mm", "0.02 mm", "0.5 mm", "1 mm"], correct_index: 1, marks: 2 },
    { kind: "mcq", text: "In 5S, what does 'Seiton' stand for?", options: ["Sort", "Set in order", "Shine", "Sustain"], correct_index: 1, marks: 1 },
    { kind: "yesno", text: "Are you willing to work in rotational shifts?", required_answer: "yes", knockout: true, marks: 0 },
  ],
  it: [
    { kind: "mcq", text: "Which HTTP method is normally used to update part of a resource?", options: ["GET", "PATCH", "DELETE", "HEAD"], correct_index: 1, marks: 2 },
    { kind: "mcq", text: "Which SQL keyword removes duplicate rows from a result?", options: ["UNIQUE", "DISTINCT", "GROUP", "FILTER"], correct_index: 1, marks: 2 },
    { kind: "yesno", text: "Can you join within 30 days?", required_answer: "yes", knockout: false, marks: 1 },
  ],
  general: [
    { kind: "yesno", text: "Are you comfortable with the job location?", required_answer: "yes", knockout: true, marks: 0 },
    { kind: "yesno", text: "Can you join within 30 days?", required_answer: "yes", knockout: false, marks: 1 },
  ],
};

function starterFor(job) {
  const d = `${job.domain || ""} ${job.title || ""} ${job.skills_required || ""}`.toLowerCase();
  if (/manufactur|cnc|machin|mechanical|production|quality|weld|fitter|operator|maintenance/.test(d)) return STARTERS.manufacturing;
  if (/\bit\b|software|developer|react|python|java|web|data/.test(d)) return STARTERS.it;
  return STARTERS.general;
}

export function AssessmentBuilder({ job, token, apiBase, onClose, onSaved }) {
  const [loading, setLoading] = useState(true);
  const [exists, setExists] = useState(false);
  const [locked, setLocked] = useState(false);
  const [form, setForm] = useState({ title: "", instructions: "", time_limit_min: 10, pass_percent: 60, max_warnings: 3, proctoring: true, is_active: true });
  const [questions, setQuestions] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    Promise.all([
      api(apiBase, token, `/assessments/job/${job.id}`),
      api(apiBase, token, `/assessments/job/${job.id}/results`).catch(() => ({ results: [] })),
    ])
      .then(([a, res]) => {
        if (a) {
          setExists(true);
          setForm({
            title: a.title || "", instructions: a.instructions || "", time_limit_min: a.time_limit_min,
            pass_percent: a.pass_percent, max_warnings: a.max_warnings, proctoring: a.proctoring, is_active: a.is_active,
          });
          setQuestions(a.questions.map((q) => ({ ...q, options: q.options?.length ? q.options : ["", ""] })));
          setLocked((res.results || []).length > 0);
        } else {
          setForm((f) => ({ ...f, title: `${job.title} screening` }));
          setQuestions(starterFor(job).map((q) => ({ ...q, options: q.options ? [...q.options] : undefined })));
        }
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [apiBase, token, job]);

  const total = questions.reduce((s, q) => s + (q.kind === "mcq" || q.required_answer ? Number(q.marks) || 0 : 0), 0);
  const setQ = (i, patch) => setQuestions((qs) => qs.map((q, n) => (n === i ? { ...q, ...patch } : q)));
  const move = (i, d) => setQuestions((qs) => {
    const j = i + d;
    if (j < 0 || j >= qs.length) return qs;
    const copy = [...qs];
    [copy[i], copy[j]] = [copy[j], copy[i]];
    return copy;
  });

  async function save() {
    setError("");
    setMsg("");
    setSaving(true);
    try {
      const payload = {
        ...form,
        time_limit_min: Number(form.time_limit_min),
        pass_percent: Number(form.pass_percent),
        max_warnings: Number(form.max_warnings),
        questions: questions.map((q) => (q.kind === "mcq"
          ? { kind: "mcq", text: q.text, options: q.options.filter((o) => o.trim()), correct_index: Number(q.correct_index), marks: Number(q.marks) || 0 }
          : { kind: "yesno", text: q.text, required_answer: q.required_answer || null, knockout: !!q.knockout && !!q.required_answer, marks: Number(q.marks) || 0 })),
      };
      await api(apiBase, token, `/assessments/job/${job.id}`, "PUT", payload);
      setExists(true);
      setMsg("Saved. New applicants will be asked to take this assessment.");
      onSaved && onSaved();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!window.confirm(locked ? "Stop using this assessment? Results so far are kept." : "Delete this assessment?")) return;
    try {
      await api(apiBase, token, `/assessments/job/${job.id}`, "DELETE");
      onSaved && onSaved();
      onClose();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div className="ra-overlay" onClick={onClose}>
      <div className="ra-modal" role="dialog" aria-modal="true" aria-label="Assessment builder" onClick={(e) => e.stopPropagation()}>
        <header className="ra-head">
          <div>
            <p className="ra-eyebrow">Natasha assessment</p>
            <h2>{job.title}</h2>
          </div>
          <button type="button" className="ra-x" aria-label="Close" onClick={onClose}>✕</button>
        </header>

        {loading ? <p className="ra-pad">Loading...</p> : (
          <div className="ra-body">
            {!exists && (
              <p className="ra-note">We've added starter questions for this kind of role. Edit, remove or add your own, then save.</p>
            )}
            {locked && (
              <p className="ra-note is-warn">Candidates have already taken this assessment. You can change wording, answers, marks and settings, but not add or remove questions.</p>
            )}

            <section className="ra-settings">
              <label className="ra-wide">Title<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} maxLength={150} /></label>
              <label className="ra-wide">Note for candidates (optional)<input value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} maxLength={1000} placeholder="e.g. Basic machining questions. No calculator needed." /></label>
              <label>Time limit
                <select value={form.time_limit_min} onChange={(e) => setForm({ ...form, time_limit_min: e.target.value })}>
                  {[3, 5, 10, 15, 20, 30].map((m) => <option key={m} value={m}>{m} minutes</option>)}
                </select>
              </label>
              <label>Pass mark
                <select value={form.pass_percent} onChange={(e) => setForm({ ...form, pass_percent: e.target.value })}>
                  {[40, 50, 60, 70, 80, 90].map((p) => <option key={p} value={p}>{p}%</option>)}
                </select>
              </label>
              <label>Proctoring
                <select value={form.proctoring ? "on" : "off"} onChange={(e) => setForm({ ...form, proctoring: e.target.value === "on" })}>
                  <option value="on">On (camera + tab checks)</option>
                  <option value="off">Off</option>
                </select>
              </label>
              <label>Auto-submit after
                <select value={form.max_warnings} disabled={!form.proctoring} onChange={(e) => setForm({ ...form, max_warnings: e.target.value })}>
                  {[2, 3, 4, 5].map((w) => <option key={w} value={w}>{w} warnings</option>)}
                </select>
              </label>
            </section>

            <div className="ra-qhead">
              <h3>Questions <span>{questions.length} · {total} marks</span></h3>
            </div>

            {questions.map((q, i) => (
              <div key={i} className="ra-q">
                <div className="ra-q-top">
                  <span className="ra-q-num">{i + 1}</span>
                  <span className={`ra-kind is-${q.kind}`}>{q.kind === "mcq" ? "Multiple choice" : "Yes / No screening"}</span>
                  <div className="ra-q-tools">
                    <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
                    <button type="button" aria-label="Move down" disabled={i === questions.length - 1} onClick={() => move(i, 1)}>↓</button>
                    {!locked && <button type="button" aria-label="Remove question" onClick={() => setQuestions((qs) => qs.filter((_, n) => n !== i))}>✕</button>}
                  </div>
                </div>
                <textarea rows={2} value={q.text} placeholder="Type the question" onChange={(e) => setQ(i, { text: e.target.value })} />

                {q.kind === "mcq" ? (
                  <>
                    <div className="ra-opts">
                      {q.options.map((o, oi) => (
                        <div key={oi} className={`ra-opt${Number(q.correct_index) === oi ? " is-correct" : ""}`}>
                          <input type="radio" name={`correct-${i}`} checked={Number(q.correct_index) === oi} onChange={() => setQ(i, { correct_index: oi })} aria-label="Correct answer" />
                          <input value={o} placeholder={`Option ${String.fromCharCode(65 + oi)}`} onChange={(e) => setQ(i, { options: q.options.map((x, n) => (n === oi ? e.target.value : x)) })} />
                          {q.options.length > 2 && (
                            <button type="button" aria-label="Remove option" onClick={() => setQ(i, {
                              options: q.options.filter((_, n) => n !== oi),
                              correct_index: Number(q.correct_index) === oi ? 0 : Number(q.correct_index) > oi ? q.correct_index - 1 : q.correct_index,
                            })}>✕</button>
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="ra-q-foot">
                      {q.options.length < 6 && <button type="button" className="ra-link" onClick={() => setQ(i, { options: [...q.options, ""] })}>+ Add option</button>}
                      <span className="ra-hint">Tick the correct answer</span>
                      <label className="ra-marks">Marks<input type="number" min={0} max={100} value={q.marks} onChange={(e) => setQ(i, { marks: e.target.value })} /></label>
                    </div>
                  </>
                ) : (
                  <div className="ra-q-foot">
                    <label>Expected answer
                      <select value={q.required_answer || ""} onChange={(e) => setQ(i, { required_answer: e.target.value || null, knockout: e.target.value ? q.knockout : false })}>
                        <option value="yes">Yes</option>
                        <option value="no">No</option>
                        <option value="">Any (just for info)</option>
                      </select>
                    </label>
                    <label>If the answer is different
                      <select value={q.knockout ? "reject" : "flag"} disabled={!q.required_answer} onChange={(e) => setQ(i, { knockout: e.target.value === "reject" })}>
                        <option value="reject">Screen out (knockout)</option>
                        <option value="flag">Flag for me to check</option>
                      </select>
                    </label>
                    <label className="ra-marks">Marks<input type="number" min={0} max={100} value={q.marks} disabled={!q.required_answer} onChange={(e) => setQ(i, { marks: e.target.value })} /></label>
                  </div>
                )}
              </div>
            ))}

            {!locked && (
              <div className="ra-add">
                <button type="button" onClick={() => setQuestions((qs) => [...qs, blankMcq()])}>+ Multiple choice</button>
                <button type="button" onClick={() => setQuestions((qs) => [...qs, blankYesNo()])}>+ Yes / No screening</button>
              </div>
            )}
          </div>
        )}

        <footer className="ra-foot">
          {error && <p className="ra-error">{error}</p>}
          {msg && <p className="ra-ok">{msg}</p>}
          <div className="ra-foot-row">
            {exists && <button type="button" className="ra-btn ra-danger" onClick={remove}>{locked ? "Stop using" : "Delete"}</button>}
            <span className="ra-spacer" />
            <button type="button" className="ra-btn" onClick={onClose}>Close</button>
            <button type="button" className="ra-btn ra-primary" disabled={saving || loading || questions.length === 0} onClick={save}>
              {saving ? "Saving..." : exists ? "Save changes" : "Save and turn on"}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}

function fmtTaken(sec) {
  if (sec == null) return "–";
  return `${Math.floor(sec / 60)}m ${String(sec % 60).padStart(2, "0")}s`;
}

const STATUS_TEXT = { submitted: "Submitted", expired: "Time ran out", terminated: "Auto-submitted (warnings)", in_progress: "Taking it now" };

export function AssessmentRanking({ job, token, apiBase, applicants, onStatusChanged, onOpenApplicant, onEdit }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [openLog, setOpenLog] = useState(null);

  function load() {
    setLoading(true);
    api(apiBase, token, `/assessments/job/${job.id}/results`)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }
  useEffect(load, [apiBase, token, job.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const byApp = Object.fromEntries((applicants || []).map((a) => [a.application_id, a]));
  const stageOf = (r) => {
    const s = byApp[r.application_id]?.status;
    return s === "pending" ? "applied" : s;
  };

  async function shortlist(rows) {
    setBusy(true);
    setError("");
    try {
      for (const r of rows) {
        const res = await fetch(`${apiBase}/jobs/${job.id}/applicants/${r.application_id}/status`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ status: "shortlisted" }),
        });
        const d = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(d.detail || "Couldn't shortlist");
        onStatusChanged && onStatusChanged(r.application_id, d.status || "shortlisted");
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <p className="ra-muted">Loading assessment results...</p>;
  if (error && !data) return <p className="ra-error">{error}</p>;
  if (!data?.assessment) {
    return (
      <div className="ra-empty">
        <strong>No assessment for this job yet</strong>
        <span>Add a short assessment and Natasha will run it with every new applicant, then rank them here.</span>
        <button type="button" className="ra-btn ra-primary" onClick={onEdit}>Create assessment</button>
      </div>
    );
  }

  const results = data.results || [];
  const passedToShortlist = results.filter((r) => r.passed && ["applied", undefined].includes(stageOf(r)));
  const notTaken = (applicants || []).filter((a) => !results.some((r) => r.application_id === a.application_id)).length;

  return (
    <div className="ra-rank">
      <div className="ra-rank-head">
        <div className="ra-rank-stats">
          <span><b>{results.length}</b> took it</span>
          <span><b>{results.filter((r) => r.passed).length}</b> passed ({data.assessment.pass_percent}%+)</span>
          <span><b>{results.filter((r) => r.knocked_out).length}</b> screened out</span>
          <span><b>{notTaken}</b> not taken yet</span>
        </div>
        <div className="ra-rank-actions">
          <button type="button" className="ra-btn" onClick={onEdit}>Edit questions</button>
          <button type="button" className="ra-btn ra-primary" disabled={busy || passedToShortlist.length === 0} onClick={() => shortlist(passedToShortlist)}>
            {busy ? "Shortlisting..." : `Shortlist all who passed (${passedToShortlist.length})`}
          </button>
        </div>
      </div>
      {error && <p className="ra-error">{error}</p>}

      {results.length === 0 ? (
        <div className="ra-empty"><strong>No one has taken it yet</strong><span>Results appear here as soon as applicants finish with Natasha.</span></div>
      ) : (
        <div className="ra-table" role="table" aria-label="Assessment ranking">
          <div className="ra-tr ra-th" role="row">
            <span>Rank</span><span>Candidate</span><span>Score</span><span>Result</span><span>Integrity</span><span>Time</span><span />
          </div>
          {results.map((r) => {
            const stage = stageOf(r);
            const pct = r.percent ?? 0;
            return (
              <div key={r.attempt_id} className={`ra-tr${r.rank <= 3 && r.passed ? " is-top" : ""}`} role="row">
                <span className="ra-rankno">{r.rank <= 3 && r.passed ? ["🥇", "🥈", "🥉"][r.rank - 1] : `#${r.rank}`}</span>
                <span className="ra-cand">
                  <button type="button" className="ra-link" onClick={() => byApp[r.application_id] && onOpenApplicant && onOpenApplicant(byApp[r.application_id])}>{r.candidate_name}</button>
                  <small>{STATUS_TEXT[r.status] || r.status}{stage ? ` · ${stage}` : ""}</small>
                </span>
                <span className="ra-score">
                  <i className="ra-bar"><i style={{ width: `${Math.min(100, pct)}%` }} className={r.passed ? "is-pass" : ""} /></i>
                  <b>{r.status === "in_progress" ? "–" : `${Math.round(pct)}%`}</b>
                  <small>{r.score != null ? `${r.score}/${r.max_score}` : ""}</small>
                </span>
                <span>
                  {r.status === "in_progress" ? <em className="ra-tag">In progress</em>
                    : r.knocked_out ? <em className="ra-tag is-bad">Screened out</em>
                      : r.passed ? <em className="ra-tag is-good">Passed</em>
                        : <em className="ra-tag">Below pass mark</em>}
                  {r.flags.length > 0 && !r.knocked_out && <em className="ra-tag is-flag" title={r.flags.join("\n")}>{r.flags.length} flag{r.flags.length > 1 ? "s" : ""}</em>}
                </span>
                <span>
                  <button type="button" className={`ra-warn${r.warnings === 0 ? " is-clean" : ""}`} onClick={() => setOpenLog(openLog === r.attempt_id ? null : r.attempt_id)} disabled={r.warnings === 0}>
                    {r.warnings === 0 ? "No warnings" : `${r.warnings} warning${r.warnings > 1 ? "s" : ""}`}
                  </button>
                </span>
                <span className="ra-muted">{fmtTaken(r.seconds_taken)}</span>
                <span>
                  {r.passed && stage === "applied" && (
                    <button type="button" className="ra-btn ra-sm" disabled={busy} onClick={() => shortlist([r])}>Shortlist</button>
                  )}
                </span>
                {openLog === r.attempt_id && (
                  <div className="ra-log">
                    {r.flags.length > 0 && <p><b>Answered differently than you wanted:</b> {r.flags.join(" · ")}</p>}
                    <ul>
                      {r.proctor_log.map((e, i) => (
                        <li key={i}>{new Date(e.at).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", second: "2-digit" })} · {e.label}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      <p className="ra-muted ra-foot-note">Ranked by result, then score, then fewest proctoring warnings, then fastest time.</p>
    </div>
  );
}
