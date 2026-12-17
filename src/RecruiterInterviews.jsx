import { useState, useEffect } from "react";
import InterviewCalendar from "./InterviewCalendar";
import { formatIST, istToIso, istParts, todayIstKey, ModeBadge, VenueLine, modeOf, downloadIcs, MODE_LABELS } from "./InterviewUtils";

const UPCOMING = ["scheduled", "confirmed", "reschedule_requested"];

function canJoin(iv) {
  if (modeOf(iv) !== "virtual") return false;
  if (iv.status !== "scheduled" && iv.status !== "confirmed") return false;
  const start = new Date(iv.scheduled_at).getTime();
  const end = start + iv.duration_min * 60000;
  const now = Date.now();
  return now >= start - 10 * 60000 && now <= end + 30 * 60000;
}

const STATUS_LABELS = {
  scheduled: "Invite sent, waiting for the candidate",
  confirmed: "Confirmed by the candidate",
  reschedule_requested: "Candidate asked for another time",
  cancelled: "Cancelled",
  completed: "Completed",
  no_show_candidate: "Candidate didn't join",
  no_show_recruiter: "Marked as recruiter no-show",
};

const RESULT_LABELS = { selected: "Selected", rejected: "Rejected", on_hold: "On hold" };
const PROCTOR_LABELS = {
  looking_away: "Looked away from the screen",
  no_face: "Face not visible",
  multiple_faces: "Another person in view",
  tab_switch: "Switched tab or window",
  camera_off: "Camera turned off",
};

async function apiCall(apiBase, token, path, method, body) {
  const res = await fetch(`${apiBase}${path}`, {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(Array.isArray(data.detail) ? "Check the details and try again" : data.detail || "Something went wrong");
  }
  return data;
}

function InterviewRow({ iv, token, apiBase, onChanged }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [panel, setPanel] = useState(""); // "", "reschedule", "complete"
  const [date, setDate] = useState("");
  const [time, setTime] = useState("11:00");
  const [result, setResult] = useState("selected");
  const [notes, setNotes] = useState("");

  async function call(path, body) {
    setBusy(true);
    setError("");
    try {
      await apiCall(apiBase, token, `/interviews/${iv.id}/${path}`, "PATCH", body);
      setPanel("");
      onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function sendReschedule() {
    const when = date && time ? istToIso(date, time) : null;
    if (!when) {
      setError("Choose a valid date and time");
      return;
    }
    call("reschedule", { scheduled_at: when });
  }

  function cancel() {
    if (window.confirm("Cancel this interview? The candidate will be told by email.")) call("cancel");
  }

  const isUpcoming = UPCOMING.includes(iv.status);
  const canCall = iv.status === "scheduled" || iv.status === "confirmed";
  const startMs = iv.scheduled_at ? new Date(iv.scheduled_at).getTime() : 0;
  const canMarkNoShow = canCall && Date.now() > startMs + 15 * 60 * 1000;
  const joinUrl = `${window.location.origin}/interview/${iv.room_token}?role=recruiter&id=${iv.id}`;

  return (
    <div className="card" style={{ marginBottom: "0.75rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
        <p style={{ fontWeight: 600, margin: 0 }}>{iv.candidate_name || `Candidate #${iv.candidate_id}`}</p>
        <ModeBadge iv={iv} />
      </div>
      <p className="card-meta" style={{ margin: "0.2rem 0 0" }}>{iv.job_title || "Job"}</p>
      <p style={{ margin: "0.5rem 0 0" }}>{formatIST(iv.scheduled_at)} · {iv.duration_min} min</p>
      <VenueLine iv={iv} />
      <p className="hint" style={{ marginTop: "0.35rem" }}>{STATUS_LABELS[iv.status] || iv.status}</p>

      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
        {canJoin(iv) && (
          <a className="btn-primary" style={{ padding: "0.4rem 0.9rem", textDecoration: "none" }} href={joinUrl} target="_blank" rel="noreferrer">
            Join call
          </a>
        )}
        {isUpcoming && (
          <button onClick={() => downloadIcs(iv, { title: `Interview: ${iv.candidate_name || "Candidate"} · ${iv.job_title || ""}`, joinUrl: modeOf(iv) === "virtual" ? joinUrl : "" })}>
            Add to my calendar
          </button>
        )}
      </div>

      {iv.status === "reschedule_requested" && iv.proposed_at && (
        <p style={{ marginTop: "0.35rem" }}>Candidate asked for: {formatIST(iv.proposed_at)}</p>
      )}
      {iv.status === "completed" && iv.result && (
        <p className="card-meta" style={{ marginTop: "0.35rem" }}>Result: {RESULT_LABELS[iv.result] || iv.result}</p>
      )}
      {iv.recruiter_notes && (
        <p className="card-meta" style={{ marginTop: "0.35rem" }}>Your notes: {iv.recruiter_notes}</p>
      )}
      {iv.proctor_warnings > 0 && (
        <details style={{ marginTop: "0.35rem" }}>
          <summary style={{ cursor: "pointer", color: "#B7791F", fontWeight: 600, fontSize: 13.5 }}>
            {iv.proctor_warnings} proctoring warning{iv.proctor_warnings > 1 ? "s" : ""} during the call
          </summary>
          <ul style={{ margin: "0.35rem 0 0", paddingLeft: 18, fontSize: 13 }}>
            {(iv.proctor_log || []).map((e, i) => (
              <li key={i}>{formatIST(e.at)} · {PROCTOR_LABELS[e.type] || e.type}</li>
            ))}
          </ul>
        </details>
      )}

      {isUpcoming && (
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "0.75rem" }}>
          {iv.status === "reschedule_requested" && iv.proposed_at && (
            <button className="btn-primary" disabled={busy} onClick={() => call("reschedule", { scheduled_at: iv.proposed_at })}>
              Accept new time
            </button>
          )}
          <button disabled={busy} onClick={() => setPanel(panel === "reschedule" ? "" : "reschedule")}>Choose another time</button>
          {canCall && (
            <button disabled={busy} onClick={() => setPanel(panel === "complete" ? "" : "complete")}>Mark complete</button>
          )}
          {canMarkNoShow && (
            <button disabled={busy} onClick={() => call("no-show")}>Candidate didn't join</button>
          )}
          <button disabled={busy} onClick={cancel} style={{ color: "#B3261E" }}>Cancel</button>
        </div>
      )}

      {panel === "reschedule" && (
        <div style={{ marginTop: "0.75rem", display: "flex", flexDirection: "column", gap: "0.5rem", maxWidth: 280 }}>
          <label className="hint">New date (IST)</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <label className="hint">New time (IST)</label>
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          <button className="btn-primary" disabled={busy} onClick={sendReschedule}>{busy ? "Saving..." : "Send new time"}</button>
        </div>
      )}

      {panel === "complete" && (
        <div style={{ marginTop: "0.75rem", display: "flex", flexDirection: "column", gap: "0.5rem", maxWidth: 320 }}>
          <label className="hint">Result</label>
          <select value={result} onChange={(e) => setResult(e.target.value)}>
            <option value="selected">Selected</option>
            <option value="on_hold">On hold</option>
            <option value="rejected">Rejected</option>
          </select>
          <label className="hint">Private notes (optional)</label>
          <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
          <button className="btn-primary" disabled={busy} onClick={() => call("complete", { result, recruiter_notes: notes })}>
            {busy ? "Saving..." : "Save result"}
          </button>
        </div>
      )}

      {error && <p className="msg-error" style={{ marginTop: "0.5rem" }}>{error}</p>}
    </div>
  );
}

function SlotCard({ slot, token, apiBase, onChanged, onBook }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const mins = Math.round((new Date(slot.end_at) - new Date(slot.start_at)) / 60000);

  async function remove() {
    if (!window.confirm("Remove this blocked slot?")) return;
    setBusy(true);
    setError("");
    try {
      await apiCall(apiBase, token, `/interviews/slots/${slot.id}`, "DELETE");
      onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card">
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
        <p style={{ fontWeight: 600, margin: 0 }}>Open interview slot</p>
        <ModeBadge iv={slot} />
      </div>
      <p style={{ margin: "0.5rem 0 0" }}>{formatIST(slot.start_at)} · {mins} min</p>
      <VenueLine iv={slot} />
      {slot.note && <p className="card-meta" style={{ marginTop: "0.35rem" }}>{slot.note}</p>}
      <p className="hint" style={{ marginTop: "0.5rem" }}>Not booked yet. Choose who this interview is with.</p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: "0.5rem" }}>
        {onBook && <button className="btn-primary" onClick={() => onBook(slot)}>Book for a candidate</button>}
        <button disabled={busy} onClick={remove} style={{ color: "#B3261E" }}>
          {busy ? "Removing..." : "Remove slot"}
        </button>
      </div>
      {error && <p className="msg-error" style={{ marginTop: "0.5rem" }}>{error}</p>}
    </div>
  );
}

const STAGE_NAMES = { applied: "Applied", shortlisted: "Shortlisted", interview: "Interview", offer: "Offer", hired: "Hired" };

// Book an interview with a specific applicant: find them by email, name or Job ID, pick a time,
// and they get an email invite with a calendar file. The time is blocked on your calendar.
function BookInterviewForm({ token, apiBase, preset, onDone }) {
  const slot = preset?.slot || null;
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [picked, setPicked] = useState(null);
  const [date, setDate] = useState(preset?.date || todayIstKey());
  const [time, setTime] = useState(preset?.time || "11:00");
  const [duration, setDuration] = useState(30);
  const [mode, setMode] = useState(slot ? (slot.mode === "in_person" ? "in_person" : "virtual") : "virtual");
  const [venue, setVenue] = useState(slot?.venue || "");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (preset?.date) setDate(preset.date);
    if (preset?.time) setTime(preset.time);
  }, [preset]);

  useEffect(() => {
    const q = query.trim();
    if (picked || q.length < 2) { setResults(null); return undefined; }
    const t = setTimeout(() => {
      setSearching(true);
      fetch(`${apiBase}/interviews/find-candidates?q=${encodeURIComponent(q)}`, { headers: { Authorization: `Bearer ${token}` } })
        .then((res) => (res.ok ? res.json() : []))
        .then((list) => setResults(Array.isArray(list) ? list : []))
        .catch(() => setResults([]))
        .finally(() => setSearching(false));
    }, 350);
    return () => clearTimeout(t);
  }, [query, picked, apiBase, token]);

  async function book() {
    setError("");
    if (!picked) { setError("Choose who the interview is with"); return; }
    const when = slot ? slot.start_at : istToIso(date, time);
    if (!when || new Date(when) < new Date()) { setError("Choose a time in the future"); return; }
    if (!slot && mode === "in_person" && !venue.trim()) { setError("Add the venue address for an in-person interview"); return; }
    setBusy(true);
    try {
      await apiCall(apiBase, token, "/interviews", "POST", {
        application_id: picked.application_id,
        scheduled_at: when,
        duration_min: slot ? Math.max(15, Math.min(60, Math.round((new Date(slot.end_at) - new Date(slot.start_at)) / 60000 / 15) * 15)) : Number(duration),
        instructions: note.trim() || null,
        mode,
        venue: mode === "in_person" ? (venue.trim() || slot?.venue || null) : null,
        slot_id: slot ? slot.id : null,
      });
      onDone(`Interview booked with ${picked.candidate_name}. They've been emailed the invite with a calendar file, and you got a copy. The time is now blocked on your calendar.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const q = query.trim();
  const isEmail = q.includes("@");

  return (
    <>
      <p style={{ fontWeight: 700, margin: "0 0 6px" }}>1. Who is the interview with?</p>
      {picked ? (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap", background: "#F5F3FF", border: "1px solid #DDD6FE", borderRadius: 10, padding: "10px 12px", marginBottom: 12 }}>
          <div>
            <strong>{picked.candidate_name}</strong>
            <div className="hint" style={{ margin: 0 }}>{picked.job_code ? `${picked.job_code} · ` : ""}{picked.job_title} · {STAGE_NAMES[picked.stage] || picked.stage}</div>
          </div>
          <button type="button" className="btn-link" onClick={() => { setPicked(null); setQuery(""); }}>Change</button>
        </div>
      ) : (
        <div style={{ marginBottom: 12 }}>
          <input
            type="text"
            aria-label="Candidate email, name or Job ID"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Candidate's email, name or Job ID (e.g. CT-J-2026-0001)"
            style={{ width: "100%", boxSizing: "border-box" }}
          />
          {searching && <p className="hint" style={{ margin: "6px 0 0" }}>Searching your applicants...</p>}
          {results && results.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8, maxHeight: 260, overflowY: "auto" }}>
              {results.map((r) => (
                <button
                  key={r.application_id}
                  type="button"
                  onClick={() => setPicked(r)}
                  style={{ textAlign: "left", display: "flex", flexDirection: "column", gap: 2, padding: "9px 12px", borderRadius: 10, border: "1px solid #E4E3EF", background: "#fff", cursor: "pointer" }}
                >
                  <strong>{r.candidate_name}</strong>
                  <span className="hint" style={{ margin: 0 }}>{r.job_code ? `${r.job_code} · ` : ""}{r.job_title} · {STAGE_NAMES[r.stage] || r.stage}</span>
                  {r.has_interview_at && <span style={{ fontSize: 12, color: "#92400E" }}>Already has an interview on {formatIST(r.has_interview_at)}</span>}
                </button>
              ))}
            </div>
          )}
          {results && results.length === 0 && !searching && (
            <p className="hint" style={{ margin: "6px 0 0" }}>
              {isEmail
                ? "No applicant with this email. Interviews can only be booked with people who applied to one of your jobs. Share the job link and ask them to apply first."
                : "No applicant matches. Try their email, full name or the Job ID."}
            </p>
          )}
          {!results && <p className="hint" style={{ margin: "6px 0 0" }}>Only people who applied to your jobs can be found. Rejected applicants aren't shown.</p>}
        </div>
      )}

      <p style={{ fontWeight: 700, margin: "0 0 6px" }}>2. When and how?</p>
      {slot ? (
        <p className="hint" style={{ marginTop: 0 }}>Using your open slot: <b>{formatIST(slot.start_at)}</b> · {MODE_LABELS[mode]}{slot.venue ? ` · ${slot.venue}` : ""}</p>
      ) : (
        <>
          <div style={{ marginBottom: 10 }}>
            <div className="ivc-segment" role="group" aria-label="Interview type">
              {Object.entries(MODE_LABELS).map(([k, label]) => (
                <button key={k} type="button" className={mode === k ? "is-active" : ""} onClick={() => setMode(k)}>{label}</button>
              ))}
            </div>
          </div>
          <div className="ivc-form">
            <label>Date (IST)<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
            <label>Time (IST)<input type="time" value={time} onChange={(e) => setTime(e.target.value)} /></label>
            <label>Duration
              <select value={duration} onChange={(e) => setDuration(e.target.value)}>
                <option value={15}>15 minutes</option>
                <option value={30}>30 minutes</option>
                <option value={45}>45 minutes</option>
                <option value={60}>60 minutes</option>
              </select>
            </label>
            {mode === "in_person" && (
              <label style={{ gridColumn: "1 / -1" }}>Venue address
                <input type="text" value={venue} onChange={(e) => setVenue(e.target.value)} placeholder="Office address, floor, who to ask for at reception" />
              </label>
            )}
          </div>
        </>
      )}
      <div className="ivc-form" style={{ marginTop: 6 }}>
        <label style={{ gridColumn: "1 / -1" }}>Note for the candidate (optional)
          <input type="text" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Keep your resume and ID ready" />
        </label>
      </div>
      <button className="btn-primary" style={{ marginTop: 12 }} disabled={busy || !picked} onClick={book}>
        {busy ? "Booking..." : picked ? `Book & email invite to ${picked.candidate_name.split(" ")[0]}` : "Book & email invite"}
      </button>
      <p className="hint" style={{ margin: "6px 0 0" }}>The candidate gets an email with the details and a calendar file. You get a copy, so the time is blocked in your own calendar too.</p>
      {error && <p className="msg-error" style={{ marginTop: "0.5rem" }}>{error}</p>}
    </>
  );
}

// One panel for both: book with a candidate, or keep slots open for anyone
function CalendarActionPanel({ token, apiBase, preset, initialKind = "book", onDone, onClose }) {
  const [kind, setKind] = useState(preset?.slot ? "book" : initialKind);
  useEffect(() => { if (preset?.slot) setKind("book"); }, [preset]);
  return (
    <div className="card" style={{ marginBottom: "1rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10, gap: 10, flexWrap: "wrap" }}>
        <div className="ivc-segment" role="group" aria-label="What do you want to do?">
          <button type="button" className={kind === "book" ? "is-active" : ""} onClick={() => setKind("book")}>Book with a candidate</button>
          {!preset?.slot && <button type="button" className={kind === "open" ? "is-active" : ""} onClick={() => setKind("open")}>Keep slots open</button>}
        </div>
        <button className="btn-link" onClick={onClose}>Close ✕</button>
      </div>
      {kind === "book"
        ? <BookInterviewForm token={token} apiBase={apiBase} preset={preset} onDone={onDone} />
        : <BlockTimeForm token={token} apiBase={apiBase} preset={preset} onDone={onDone} onClose={onClose} embedded />}
    </div>
  );
}

function BlockTimeForm({ token, apiBase, preset, onDone, onClose, embedded = false }) {
  const [date, setDate] = useState(preset?.date || todayIstKey());
  const [start, setStart] = useState(preset?.time || "10:00");
  const [end, setEnd] = useState(() => {
    const [h, m] = (preset?.time || "10:00").split(":").map(Number);
    return `${String(Math.min(23, h + 2)).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  });
  const [mode, setMode] = useState("virtual");
  const [venue, setVenue] = useState("");
  const [split, setSplit] = useState(30);
  const [repeatDays, setRepeatDays] = useState(1);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (preset?.date) setDate(preset.date);
    if (preset?.time) {
      setStart(preset.time);
      const [h, m] = preset.time.split(":").map(Number);
      setEnd(`${String(Math.min(23, h + 2)).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
    }
  }, [preset]);

  async function save() {
    setError("");
    const startIso = istToIso(date, start);
    const endIso = istToIso(date, end);
    if (!startIso || !endIso || new Date(endIso) <= new Date(startIso)) {
      setError("End time must be after the start time");
      return;
    }
    if (new Date(startIso) < new Date()) {
      setError("Choose a time in the future");
      return;
    }
    if (mode === "in_person" && !venue.trim()) {
      setError("Add the venue address for in-person interviews");
      return;
    }
    setBusy(true);
    try {
      const data = await apiCall(apiBase, token, "/interviews/slots", "POST", {
        start_at: startIso,
        end_at: endIso,
        mode,
        venue: mode === "in_person" ? venue.trim() : null,
        slot_minutes: Number(split) || null,
        repeat_days: Number(repeatDays) || 1,
        note: note.trim() || null,
      });
      const created = Array.isArray(data) ? data.length : 1;
      onDone(`${created} slot${created === 1 ? "" : "s"} blocked`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={embedded ? "" : "card"} style={embedded ? undefined : { marginBottom: "1rem" }}>
      {!embedded && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <h3 style={{ margin: 0 }}>Block interview slots</h3>
          <button className="btn-link" onClick={onClose}>Close ✕</button>
        </div>
      )}
      {embedded && <p className="hint" style={{ marginTop: 0 }}>Open slots aren't for anyone yet. Book them later for a candidate from this calendar or from an applicant's card.</p>}
      <div style={{ marginBottom: 10 }}>
        <div className="ivc-segment" role="group" aria-label="Interview type">
          {Object.entries(MODE_LABELS).map(([k, label]) => (
            <button key={k} className={mode === k ? "is-active" : ""} onClick={() => setMode(k)}>{label}</button>
          ))}
        </div>
      </div>
      <div className="ivc-form">
        <label>Date (IST)<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <label>From<input type="time" value={start} onChange={(e) => setStart(e.target.value)} /></label>
        <label>To<input type="time" value={end} onChange={(e) => setEnd(e.target.value)} /></label>
        <label>Split into
          <select value={split} onChange={(e) => setSplit(e.target.value)}>
            <option value={0}>One block</option>
            <option value={15}>15-min slots</option>
            <option value={30}>30-min slots</option>
            <option value={45}>45-min slots</option>
            <option value={60}>60-min slots</option>
          </select>
        </label>
        <label>Repeat
          <select value={repeatDays} onChange={(e) => setRepeatDays(e.target.value)}>
            <option value={1}>Just this day</option>
            <option value={5}>Next 5 working days (skips Sat/Sun)</option>
            <option value={10}>Next 10 working days</option>
          </select>
        </label>
        {mode === "in_person" && (
          <label style={{ gridColumn: "1 / -1" }}>Venue address
            <input type="text" value={venue} onChange={(e) => setVenue(e.target.value)} placeholder="Office address, floor, who to ask for at reception" />
          </label>
        )}
        <label style={{ gridColumn: "1 / -1" }}>Note (optional)
          <input type="text" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Machinist walk-in drive" />
        </label>
      </div>
      <button className="btn-primary" style={{ marginTop: 12 }} disabled={busy} onClick={save}>
        {busy ? "Blocking..." : "Block slots"}
      </button>
      {error && <p className="msg-error" style={{ marginTop: "0.5rem" }}>{error}</p>}
    </div>
  );
}

export default function RecruiterInterviews({ token, apiBase }) {
  const [items, setItems] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState("calendar");
  const [error, setError] = useState("");
  const [blockPreset, setBlockPreset] = useState(null);
  const [showBlock, setShowBlock] = useState(false);
  const [panelKind, setPanelKind] = useState("book");
  const [flash, setFlash] = useState("");

  function load() {
    setError("");
    const headers = { Authorization: `Bearer ${token}` };
    Promise.all([
      fetch(`${apiBase}/interviews/recruiter/mine`, { headers }).then(async (res) => {
        const data = await res.json().catch(() => []);
        if (!res.ok) throw new Error(data.detail || "Couldn't load your interviews");
        return Array.isArray(data) ? data : [];
      }),
      // Slots are optional: if the endpoint isn't deployed yet, the calendar still works
      fetch(`${apiBase}/interviews/slots/mine`, { headers })
        .then((res) => (res.ok ? res.json() : []))
        .catch(() => []),
    ])
      .then(([ivs, sl]) => {
        setItems(ivs);
        setSlots(Array.isArray(sl) ? sl : []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const attention = items.filter((i) => i.status === "reschedule_requested");
  const upcoming = items
    .filter((i) => i.status === "scheduled" || i.status === "confirmed")
    .sort((a, b) => new Date(a.scheduled_at) - new Date(b.scheduled_at));
  const past = items
    .filter((i) => !UPCOMING.includes(i.status))
    .sort((a, b) => new Date(b.scheduled_at) - new Date(a.scheduled_at));
  const openSlots = slots.filter((s) => s.status !== "booked" && new Date(s.start_at) > new Date());
  const todayKey = todayIstKey();
  const todayCount = upcoming.filter((i) => istParts(i.scheduled_at).key === todayKey).length;

  const row = (iv) => <InterviewRow key={iv.id} iv={iv} token={token} apiBase={apiBase} onChanged={load} />;

  return (
    <div>
      <h2 className="page-title shell-dup-title">Interviews</h2>

      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", margin: "0.5rem 0 1rem" }}>
        <div className="card" style={{ padding: "0.6rem 0.9rem" }}><strong>{todayCount}</strong> <span className="hint">today</span></div>
        <div className="card" style={{ padding: "0.6rem 0.9rem" }}><strong>{upcoming.length}</strong> <span className="hint">upcoming</span></div>
        <div className="card" style={{ padding: "0.6rem 0.9rem" }}><strong>{attention.length}</strong> <span className="hint">need your answer</span></div>
        <div className="card" style={{ padding: "0.6rem 0.9rem" }}><strong>{openSlots.length}</strong> <span className="hint">open slots</span></div>
      </div>

      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", margin: "0 0 1rem" }}>
        <button className={mode === "calendar" ? "btn-primary" : ""} onClick={() => setMode("calendar")}>Calendar</button>
        <button className={mode === "list" ? "btn-primary" : ""} onClick={() => setMode("list")}>List</button>
        <button className="btn-primary" style={{ marginLeft: "auto" }} onClick={() => { setBlockPreset(null); setPanelKind("book"); setShowBlock(true); }}>
          + Book interview
        </button>
        <button onClick={() => { setBlockPreset(null); setPanelKind("open"); setShowBlock(true); }}>
          Block open slots
        </button>
      </div>

      {flash && <p className="hint" style={{ marginBottom: "0.75rem" }}>{flash}</p>}

      {showBlock && (
        <CalendarActionPanel
          key={`${panelKind}-${blockPreset?.slot?.id || blockPreset?.date || "new"}-${blockPreset?.time || ""}`}
          token={token}
          apiBase={apiBase}
          preset={blockPreset}
          initialKind={panelKind}
          onClose={() => setShowBlock(false)}
          onDone={(msg) => { setShowBlock(false); setFlash(msg); load(); }}
        />
      )}

      {loading && <p className="hint">Loading your interviews...</p>}
      {error && <p className="msg-error">{error}</p>}

      {mode === "calendar" && !loading && (
        <>
          <p className="hint" style={{ marginBottom: "0.5rem" }}>Click an empty time to book an interview with a candidate there, or to keep slots open.</p>
          <InterviewCalendar
            items={items}
            slots={slots}
            titleOf={(iv) => iv.candidate_name || "Interview"}
            renderCard={row}
            renderSlot={(s) => (
              <SlotCard slot={s} token={token} apiBase={apiBase} onChanged={load}
                onBook={(slot) => { setBlockPreset({ slot }); setPanelKind("book"); setShowBlock(true); window.scrollTo({ top: 0, behavior: "smooth" }); }} />
            )}
            onEmptyClick={(date, time) => { setBlockPreset({ date, time }); setPanelKind("book"); setShowBlock(true); window.scrollTo({ top: 0, behavior: "smooth" }); }}
          />
        </>
      )}

      {mode === "list" && !loading && !error && items.length === 0 && (
        <p className="hint">No interviews yet. Use “+ Book interview” and type the candidate's email, name or Job ID.</p>
      )}

      {mode === "list" && attention.length > 0 && (<><h3 style={{ marginTop: "1rem" }}>Needs your answer</h3>{attention.map(row)}</>)}
      {mode === "list" && upcoming.length > 0 && (<><h3 style={{ marginTop: "1rem" }}>Upcoming</h3>{upcoming.map(row)}</>)}
      {mode === "list" && past.length > 0 && (<><h3 style={{ marginTop: "1.5rem" }}>Past and completed</h3>{past.map(row)}</>)}
    </div>
  );
}
