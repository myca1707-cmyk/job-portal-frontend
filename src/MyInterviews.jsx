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
  scheduled: "Waiting for your confirmation",
  confirmed: "Confirmed",
  reschedule_requested: "You asked for a new time",
  cancelled: "Cancelled by the recruiter",
  completed: "Completed",
  no_show_candidate: "Missed",
  no_show_recruiter: "Recruiter didn't join",
};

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

function InterviewCard({ iv, token, apiBase, onChanged }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showPropose, setShowPropose] = useState(false);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("11:00");

  async function call(path, method, body) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`${apiBase}/interviews/${iv.id}/${path}`, {
        method,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(Array.isArray(data.detail) ? "Check the details and try again" : data.detail || "Something went wrong");
      }
      setShowPropose(false);
      onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function sendProposal() {
    if (!date || !time) {
      setError("Choose a date and time");
      return;
    }
    const when = new Date(`${date}T${time}:00+05:30`);
    if (isNaN(when.getTime())) {
      setError("That date or time isn't valid");
      return;
    }
    call("request-reschedule", "PATCH", { proposed_at: when.toISOString() });
  }

  const isUpcoming = UPCOMING.includes(iv.status);

  return (
    <div className="card" style={{ marginBottom: "0.75rem" }}>
      <p style={{ fontWeight: 600, margin: 0 }}>{iv.job_title || "Interview"}</p>
      {iv.company_name && <p className="card-meta" style={{ margin: "0.2rem 0 0" }}>{iv.company_name}</p>}
      <p style={{ margin: "0.5rem 0 0" }}>{formatIST(iv.scheduled_at)} · {iv.duration_min} min</p>
      <p className="hint" style={{ marginTop: "0.35rem" }}>{STATUS_LABELS[iv.status] || iv.status}</p>
      {canJoin(iv) && (
        <a
          className="btn-primary"
          style={{ display: "inline-block", marginTop: "0.5rem", padding: "0.4rem 0.9rem", textDecoration: "none" }}
          href={`/interview/${iv.room_token}?role=candidate&id=${iv.id}`}
          target="_blank"
          rel="noreferrer"
        >
          Join call
        </a>
      )}
      {iv.instructions && (
        <p className="card-meta" style={{ marginTop: "0.35rem" }}>Note from the recruiter: {iv.instructions}</p>
      )}
      {iv.status === "reschedule_requested" && iv.proposed_at && (
        <p className="card-meta" style={{ marginTop: "0.35rem" }}>
          Time you asked for: {formatIST(iv.proposed_at)}
        </p>
      )}

      {isUpcoming && (
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "0.75rem" }}>
          {iv.status === "scheduled" && (
            <button className="btn-primary" disabled={busy} onClick={() => call("confirm", "PATCH")}>
              Confirm
            </button>
          )}
          {iv.status !== "reschedule_requested" && (
            <button disabled={busy} onClick={() => setShowPropose((s) => !s)}>
              Ask for another time
            </button>
          )}
        </div>
      )}

      {showPropose && (
        <div style={{ marginTop: "0.75rem", display: "flex", flexDirection: "column", gap: "0.5rem", maxWidth: 280 }}>
          <label className="hint">Date (IST)</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <label className="hint">Time (IST)</label>
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          <button className="btn-primary" disabled={busy} onClick={sendProposal}>
            {busy ? "Sending..." : "Send request"}
          </button>
        </div>
      )}

      {error && <p className="msg-error" style={{ marginTop: "0.5rem" }}>{error}</p>}
    </div>
  );
}

export default function MyInterviews({ token, apiBase, onBack }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState("list");
  const [error, setError] = useState("");

  function load() {
    setError("");
    fetch(`${apiBase}/interviews/candidate/mine`, { headers: { Authorization: `Bearer ${token}` } })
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

  const upcoming = items
    .filter((i) => UPCOMING.includes(i.status))
    .sort((a, b) => new Date(a.scheduled_at) - new Date(b.scheduled_at));
  const past = items.filter((i) => !UPCOMING.includes(i.status));

  return (
    <div>
      {onBack && (
        <button className="btn-link" onClick={onBack}>← Back</button>
      )}
      <h2 className="page-title shell-dup-title">My Interviews</h2>
      <div style={{ display: "flex", gap: "0.5rem", margin: "0.5rem 0 1rem" }}>
        <button className={mode === "list" ? "btn-primary" : ""} onClick={() => setMode("list")}>List</button>
        <button className={mode === "calendar" ? "btn-primary" : ""} onClick={() => setMode("calendar")}>Calendar</button>
      </div>
      {mode === "calendar" && !loading && (
        <InterviewCalendar items={items} renderCard={(iv) => (<InterviewCard key={iv.id} iv={iv} token={token} apiBase={apiBase} onChanged={load} />)} />
      )}

      {loading && <p className="hint">Loading your interviews...</p>}
      {error && <p className="msg-error">{error}</p>}

      {!loading && !error && items.length === 0 && (
        <p className="hint">No interviews yet. When a recruiter invites you, it will show up here.</p>
      )}

      {mode === "list" && upcoming.length > 0 && (
        <>
          <h3 style={{ marginTop: "1rem" }}>Upcoming</h3>
          {upcoming.map((iv) => (
            <InterviewCard key={iv.id} iv={iv} token={token} apiBase={apiBase} onChanged={load} />
          ))}
        </>
      )}

      {mode === "list" && past.length > 0 && (
        <>
          <h3 style={{ marginTop: "1.5rem" }}>Past</h3>
          {past.map((iv) => (
            <InterviewCard key={iv.id} iv={iv} token={token} apiBase={apiBase} onChanged={load} />
          ))}
        </>
      )}
    </div>
  );
}