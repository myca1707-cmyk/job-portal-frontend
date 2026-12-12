import { useState, useEffect } from "react";
import InterviewCalendar from "./InterviewCalendar";

const UPCOMING = ["scheduled", "confirmed", "reschedule_requested"];

function canJoin(iv) {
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

function formatIST(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }) + " IST";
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
      const res = await fetch(`${apiBase}/interviews/${iv.id}/${path}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(Array.isArray(data.detail) ? "Check the details and try again" : data.detail || "Something went wrong");
      }
      setPanel("");
      onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function sendReschedule() {
    if (!date || !time) {
      setError("Choose a date and time");
      return;
    }
    const when = new Date(`${date}T${time}:00+05:30`);
    if (isNaN(when.getTime())) {
      setError("That date or time isn't valid");
      return;
    }
    call("reschedule", { scheduled_at: when.toISOString() });
  }

  function cancel() {
    if (window.confirm("Cancel this interview?")) call("cancel");
  }

  const isUpcoming = UPCOMING.includes(iv.status);
  const canCall = iv.status === "scheduled" || iv.status === "confirmed";
  const startMs = iv.scheduled_at ? new Date(iv.scheduled_at).getTime() : 0;
  const canMarkNoShow = canCall && Date.now() > startMs + 15 * 60 * 1000;

  return (
    <div className="card" style={{ marginBottom: "0.75rem" }}>
      <p style={{ fontWeight: 600, margin: 0 }}>{iv.candidate_name || `Candidate #${iv.candidate_id}`}</p>
      <p className="card-meta" style={{ margin: "0.2rem 0 0" }}>{iv.job_title || "Job"}</p>
      <p style={{ margin: "0.5rem 0 0" }}>{formatIST(iv.scheduled_at)} · {iv.duration_min} min</p>
      <p className="hint" style={{ marginTop: "0.35rem" }}>{STATUS_LABELS[iv.status] || iv.status}</p>
      {canJoin(iv) && (
        <a
          className="btn-primary"
          style={{ display: "inline-block", marginTop: "0.5rem", padding: "0.4rem 0.9rem", textDecoration: "none" }}
          href={`/interview/${iv.room_token}?role=recruiter&id=${iv.id}`}
          target="_blank"
          rel="noreferrer"
        >
          Join call
        </a>
      )}

      {iv.status === "reschedule_requested" && iv.proposed_at && (
        <p style={{ marginTop: "0.35rem" }}>Candidate asked for: {formatIST(iv.proposed_at)}</p>
      )}
      {iv.status === "completed" && iv.result && (
        <p className="card-meta" style={{ marginTop: "0.35rem" }}>Result: {RESULT_LABELS[iv.result] || iv.result}</p>
      )}
      {iv.recruiter_notes && (
        <p className="card-meta" style={{ marginTop: "0.35rem" }}>Your notes: {iv.recruiter_notes}</p>
      )}

      {isUpcoming && (
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "0.75rem" }}>
          {iv.status === "reschedule_requested" && iv.proposed_at && (
            <button className="btn-primary" disabled={busy} onClick={() => call("reschedule", { scheduled_at: iv.proposed_at })}>
              Accept new time
            </button>
          )}
          <button disabled={busy} onClick={() => setPanel(panel === "reschedule" ? "" : "reschedule")}>
            Choose another time
          </button>
          {canCall && (
            <button disabled={busy} onClick={() => setPanel(panel === "complete" ? "" : "complete")}>
              Mark complete
            </button>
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
          <button className="btn-primary" disabled={busy} onClick={sendReschedule}>
            {busy ? "Saving..." : "Send new time"}
          </button>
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

export default function RecruiterInterviews({ token, apiBase }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState("list");
  const [error, setError] = useState("");

  function load() {
    setError("");
    fetch(`${apiBase}/interviews/recruiter/mine`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (res) => {
        const data = await res.json().catch(() => []);
        if (!res.ok) throw new Error(data.detail || "Couldn't load your interviews");
        setItems(Array.isArray(data) ? data : []);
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
  const past = items.filter((i) => !UPCOMING.includes(i.status));

  return (
    <div>
      <h2 className="page-title shell-dup-title">Interviews</h2>
      <div style={{ display: "flex", gap: "0.5rem", margin: "0.5rem 0 1rem" }}>
        <button className={mode === "list" ? "btn-primary" : ""} onClick={() => setMode("list")}>List</button>
        <button className={mode === "calendar" ? "btn-primary" : ""} onClick={() => setMode("calendar")}>Calendar</button>
      </div>
      {mode === "calendar" && !loading && (
        <InterviewCalendar items={items} renderCard={(iv) => (<InterviewRow key={iv.id} iv={iv} token={token} apiBase={apiBase} onChanged={load} />)} />
      )}

      {loading && <p className="hint">Loading your interviews...</p>}
      {error && <p className="msg-error">{error}</p>}

      {!loading && !error && items.length === 0 && (
        <p className="hint">No interviews yet. Open an applicant from My Dashboard and choose Schedule interview.</p>
      )}

      {mode === "list" && attention.length > 0 && (
        <>
          <h3 style={{ marginTop: "1rem" }}>Needs your answer</h3>
          {attention.map((iv) => (
            <InterviewRow key={iv.id} iv={iv} token={token} apiBase={apiBase} onChanged={load} />
          ))}
        </>
      )}

      {mode === "list" && upcoming.length > 0 && (
        <>
          <h3 style={{ marginTop: "1rem" }}>Upcoming</h3>
          {upcoming.map((iv) => (
            <InterviewRow key={iv.id} iv={iv} token={token} apiBase={apiBase} onChanged={load} />
          ))}
        </>
      )}

      {mode === "list" && past.length > 0 && (
        <>
          <h3 style={{ marginTop: "1.5rem" }}>Past</h3>
          {past.map((iv) => (
            <InterviewRow key={iv.id} iv={iv} token={token} apiBase={apiBase} onChanged={load} />
          ))}
        </>
      )}
    </div>
  );
}