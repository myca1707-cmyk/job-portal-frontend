import { useState, useEffect, useRef, useCallback } from "react";
import { Proctor, PROCTOR_MESSAGES, STATUS_LABELS } from "./proctor";
import "./NatashaAssessment.css";

// Full-screen chat where Natasha runs the recruiter's screening assessment.
// Props: jobId, token, apiBase, candidateName, onClose(finished:boolean)

function Avatar({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="na-avatar">
      <circle cx="24" cy="24" r="24" fill="#5B4BDB" />
      <circle cx="21" cy="17" r="7" fill="#fff" />
      <path d="M8 41c0-9 6-15 13-15s13 6 13 15" fill="#fff" />
      <rect x="26" y="24" width="12" height="15" rx="1.5" fill="#1B1A24" />
      <line x1="29" y1="29" x2="35" y2="29" stroke="#fff" strokeWidth="1.2" />
      <line x1="29" y1="32.5" x2="35" y2="32.5" stroke="#fff" strokeWidth="1.2" />
      <line x1="29" y1="36" x2="33" y2="36" stroke="#fff" strokeWidth="1.2" />
    </svg>
  );
}

function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

async function api(apiBase, token, path, method = "GET", body) {
  const res = await fetch(`${apiBase}${path}`, {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(typeof data.detail === "string" ? data.detail : "Something went wrong"), { status: res.status });
  return data;
}

export default function NatashaAssessment({ jobId, token, apiBase, candidateName: givenName, onClose }) {
  const [phase, setPhase] = useState("loading"); // loading, intro, camera, running, done, error
  const [info, setInfo] = useState(null);
  const [run, setRun] = useState(null); // { attempt, assessment, job_title, company_name }
  const [messages, setMessages] = useState([]);
  const [qIndex, setQIndex] = useState(0);
  const [, setAnswers] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [left, setLeft] = useState(null);
  const [warnings, setWarnings] = useState(0);
  const [camStatus, setCamStatus] = useState("loading");
  const [ending, setEnding] = useState("");

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const proctorRef = useRef(null);
  const chatEndRef = useRef(null);
  const offsetRef = useRef(0);
  const finishedRef = useRef(false);
  const runRef = useRef(null);

  const [proctorConsent, setProctorConsent] = useState(false);
  const [candidateName, setCandidateName] = useState(givenName || "");
  const first = (candidateName || "").split(" ")[0] || "there";

  useEffect(() => {
    if (givenName) return;
    api(apiBase, token, "/candidates/me").then((me) => setCandidateName(me.full_name || "")).catch(() => {});
  }, [apiBase, token, givenName]);
  const say = useCallback((text, kind = "bot") => setMessages((m) => [...m, { id: `${Date.now()}-${Math.random()}`, text, kind }]), []);

  // ---------- load ----------
  useEffect(() => {
    api(apiBase, token, `/assessments/job/${jobId}/for-me`)
      .then((d) => {
        setInfo(d);
        if (!d.has_assessment) { setPhase("error"); setError("This job doesn't have an assessment."); return; }
        if (d.attempt && d.attempt.status !== "in_progress") { setPhase("done"); setEnding("already"); return; }
        setPhase("intro");
      })
      .catch((e) => { setPhase("error"); setError(e.message); });
  }, [apiBase, token, jobId]);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages, qIndex, phase]);

  // ---------- camera + proctoring ----------
  function stopAll() {
    proctorRef.current?.stop();
    proctorRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }
  useEffect(() => () => stopAll(), []);

  async function reportEvent(type) {
    if (finishedRef.current || !runRef.current) return;
    say(PROCTOR_MESSAGES[type] || "Please stay focused on the assessment.", "warn");
    try {
      const r = await api(apiBase, token, `/assessments/attempts/${runRef.current.attempt.id}/event`, "POST", { type });
      setWarnings(r.warnings);
      if (r.status === "terminated") {
        finish("terminated");
      } else if (r.max_warnings && r.warnings === r.max_warnings) {
        say(`That's warning ${r.warnings} of ${r.max_warnings}. One more and I'll have to submit your assessment as it is.`, "warn");
      } else if (r.max_warnings) {
        say(`Warning ${r.warnings} of ${r.max_warnings}.`, "warn-small");
      }
    } catch {
      /* the warning still showed on screen */
    }
  }

  async function startCamera() {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: "user" }, audio: false });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      return true;
    } catch {
      setError("I couldn't open your camera. Please allow camera access in your browser and try again.");
      return false;
    }
  }

  // ---------- start ----------
  async function begin() {
    setError("");
    if (info.proctoring) {
      setPhase("camera");
      const ok = await startCamera();
      if (!ok) { setPhase("intro"); return; }
    }
    try {
      const d = await api(apiBase, token, `/assessments/job/${jobId}/start`, "POST");
      offsetRef.current = new Date(d.server_now).getTime() - Date.now();
      runRef.current = d;
      setRun(d);
      const saved = d.attempt.answers || {};
      setAnswers(saved);
      setWarnings(d.attempt.warnings || 0);
      const firstOpen = d.assessment.questions.findIndex((q) => saved[String(q.id)] === undefined);
      setQIndex(firstOpen === -1 ? d.assessment.questions.length : firstOpen);
      say(
        Object.keys(saved).length
          ? `Welcome back, ${first}. Let's continue where you left off.`
          : `Great, let's begin. ${d.assessment.questions.length} questions. Tap an answer to choose it.`
      );
      setPhase("running");
      if (info.proctoring && videoRef.current) {
        const p = new Proctor({ video: videoRef.current, onEvent: reportEvent, onStatus: setCamStatus });
        proctorRef.current = p;
        p.start();
      }
    } catch (e) {
      stopAll();
      if (e.status === 409) { setPhase("done"); setEnding("already"); return; }
      setPhase("intro");
      setError(e.message);
    }
  }

  // keep the video element attached when React re-renders
  useEffect(() => {
    if (videoRef.current && streamRef.current && videoRef.current.srcObject !== streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  });

  // ---------- timer ----------
  useEffect(() => {
    if (phase !== "running" || !run) return undefined;
    const deadline = new Date(run.attempt.deadline_at).getTime();
    const tick = () => {
      const s = (deadline - (Date.now() + offsetRef.current)) / 1000;
      setLeft(s);
      if (s <= 0) finish("time");
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, run]);

  // ---------- answering ----------
  const questions = run?.assessment.questions || [];
  const current = questions[qIndex];

  async function choose(value, label) {
    if (!current || saving) return;
    setSaving(true);
    setError("");
    try {
      await api(apiBase, token, `/assessments/attempts/${run.attempt.id}/answer`, "POST", { question_id: current.id, value: String(value) });
      setAnswers((a) => ({ ...a, [String(current.id)]: String(value) }));
      setMessages((m) => [
        ...m,
        { id: `q-${current.id}`, text: current.text, kind: "bot", label: `Question ${qIndex + 1} of ${questions.length}` },
        { id: `a-${current.id}`, text: label, kind: "me" },
      ]);
      setQIndex((i) => i + 1);
    } catch (e) {
      if (e.status === 409) finish("time");
      else setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function finish(reason) {
    if (finishedRef.current) return;
    finishedRef.current = true;
    stopAll();
    try {
      if (reason !== "terminated" && runRef.current) {
        await api(apiBase, token, `/assessments/attempts/${runRef.current.attempt.id}/submit`, "POST");
      }
    } catch {
      /* the server finalises it anyway once time runs out */
    }
    setEnding(reason);
    setPhase("done");
  }

  // ---------- render ----------
  const allAnswered = run && qIndex >= questions.length;
  const lowTime = left != null && left < 60;
  const company = run?.company_name || "the recruiter";

  return (
    <div className="na-overlay" role="dialog" aria-modal="true" aria-label="Assessment with Natasha">
      <div className="na-shell">
        <header className="na-head">
          <Avatar size={38} />
          <div className="na-head-text">
            <strong>Natasha</strong>
            <span>{run ? `${run.job_title || "Assessment"} · ${company}` : "Screening assessment"}</span>
          </div>
          {phase === "running" && (
            <div className={`na-timer${lowTime ? " is-low" : ""}`} aria-live="polite">{fmtTime(left ?? 0)}</div>
          )}
          {phase !== "running" && (
            <button type="button" className="na-x" aria-label="Close" onClick={() => onClose(phase === "done")}>✕</button>
          )}
        </header>

        {(phase === "camera" || phase === "running") && info?.proctoring && (
          <div className={`na-cam is-${camStatus}`}>
            <video ref={videoRef} autoPlay playsInline muted />
            <span className="na-cam-status"><i />{STATUS_LABELS[camStatus] || ""}</span>
            {warnings > 0 && <span className="na-cam-warn">{warnings}/{info.max_warnings} warnings</span>}
          </div>
        )}

        <div className="na-chat">
          {phase === "loading" && <p className="na-sys">Loading...</p>}

          {(phase === "intro" || phase === "camera") && info && (
            <>
              <Bubble>Hi {first}! I'm Natasha. The recruiter has a short assessment for this job before they review applications.</Bubble>
              <Bubble>
                <strong>{info.question_count} questions · {info.time_limit_min} minutes</strong>
                {info.title ? <><br />{info.title}</> : null}
                {info.instructions ? <><br /><span className="na-soft">{info.instructions}</span></> : null}
              </Bubble>
              {info.proctoring && (
                <Bubble>
                  This assessment is proctored. Before you start:
                  <ul className="na-rules">
                    <li>Sit alone in a well-lit place, facing the camera.</li>
                    <li>Keep looking at the screen. Don't turn away or look down at your phone.</li>
                    <li>Stay on this page. Switching tabs or apps is recorded.</li>
                    <li>After {info.max_warnings} warnings I'll submit your answers automatically.</li>
                  </ul>
                  <span className="na-soft">Your video stays on your device. Only the warnings are shared with the recruiter and kept for 90 days. See our <a href="/privacy-policy#p-proctor" target="_blank" rel="noopener noreferrer">Privacy Policy</a>.</span>
                  <label className="na-consent">
                    <input type="checkbox" checked={proctorConsent} onChange={(e) => setProctorConsent(e.target.checked)} />
                    <span>I agree to camera and activity checks during this assessment.</span>
                  </label>
                </Bubble>
              )}
              <Bubble>You get one attempt, and the timer starts when you press Start. Ready?</Bubble>
              {error && <p className="na-error">{error}</p>}
              <div className="na-actions">
                <button type="button" className="na-btn na-primary" disabled={phase === "camera" || (info.proctoring && !proctorConsent)} onClick={begin}>
                  {phase === "camera" ? "Starting camera..." : info.proctoring ? "Turn on camera and start" : "Start assessment"}
                </button>
                <button type="button" className="na-btn" onClick={() => onClose(false)}>Take it later</button>
              </div>
            </>
          )}

          {phase === "running" && (
            <>
              {messages.map((m) => (
                <Bubble key={m.id} kind={m.kind} label={m.label}>{m.text}</Bubble>
              ))}
              {current && (
                <div className="na-q">
                  <Bubble label={`Question ${qIndex + 1} of ${questions.length}`}>{current.text}</Bubble>
                  <div className={`na-options${current.kind === "yesno" ? " is-yesno" : ""}`}>
                    {current.kind === "yesno"
                      ? [["yes", "Yes"], ["no", "No"]].map(([v, l]) => (
                        <button key={v} type="button" disabled={saving} onClick={() => choose(v, l)}>{l}</button>
                      ))
                      : current.options.map((o, i) => (
                        <button key={i} type="button" disabled={saving} onClick={() => choose(i, o)}>
                          <b>{String.fromCharCode(65 + i)}</b>{o}
                        </button>
                      ))}
                  </div>
                  <div className="na-progress" aria-hidden="true"><i style={{ width: `${(qIndex / questions.length) * 100}%` }} /></div>
                </div>
              )}
              {allAnswered && (
                <>
                  <Bubble>That's all {questions.length} questions. Shall I send your answers to {company}?</Bubble>
                  <div className="na-actions">
                    <button type="button" className="na-btn na-primary" onClick={() => finish("submitted")}>Submit answers</button>
                  </div>
                </>
              )}
              {error && <p className="na-error">{error}</p>}
            </>
          )}

          {phase === "done" && (
            <>
              {ending === "already" ? (
                <Bubble>You've already completed this assessment. The recruiter has your answers.</Bubble>
              ) : ending === "terminated" ? (
                <Bubble kind="warn">There were too many warnings, so I've submitted your assessment as it was. The recruiter will see the warnings with your answers.</Bubble>
              ) : ending === "time" ? (
                <Bubble>Time's up! I've sent the answers you gave to the recruiter.</Bubble>
              ) : (
                <Bubble>Thank you, {first}! Your answers are with the recruiter. You can follow this application under Applications.</Bubble>
              )}
              <div className="na-actions">
                <button type="button" className="na-btn na-primary" onClick={() => onClose(true)}>Done</button>
              </div>
            </>
          )}

          {phase === "error" && (
            <>
              <Bubble kind="warn">{error}</Bubble>
              <div className="na-actions"><button type="button" className="na-btn" onClick={() => onClose(false)}>Close</button></div>
            </>
          )}
          <div ref={chatEndRef} />
        </div>
      </div>
    </div>
  );
}

function Bubble({ children, kind = "bot", label }) {
  const me = kind === "me";
  return (
    <div className={`na-row${me ? " is-me" : ""}`}>
      {!me && <Avatar size={28} />}
      <div className={`na-bubble is-${kind}`}>
        {label && <span className="na-label">{label}</span>}
        {children}
      </div>
    </div>
  );
}
