// Shared helpers for the interview calendar (recruiter + candidate).
// All times are shown in IST (Asia/Kolkata, UTC+05:30, no daylight saving).

export const IST_OFFSET_MIN = 330;

export const MODE_LABELS = {
  virtual: "Virtual call",
  in_person: "In person",
};

export function modeOf(iv) {
  return iv && iv.mode === "in_person" ? "in_person" : "virtual";
}

export function formatIST(iso, withDate = true) {
  if (!iso) return "";
  const opts = withDate
    ? { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true }
    : { hour: "numeric", minute: "2-digit", hour12: true };
  return new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", ...opts }) + (withDate ? " IST" : "");
}

// "2026-12-14" + "10:30" (IST) -> ISO string in UTC
export function istToIso(dateKey, hhmm) {
  const d = new Date(`${dateKey}T${hhmm}:00+05:30`);
  return isNaN(d.getTime()) ? null : d.toISOString();
}

// ISO -> { key: "YYYY-MM-DD", minutes: minutes since IST midnight, hhmm }
export function istParts(iso) {
  const shifted = new Date(new Date(iso).getTime() + IST_OFFSET_MIN * 60000);
  const key = shifted.toISOString().slice(0, 10);
  const minutes = shifted.getUTCHours() * 60 + shifted.getUTCMinutes();
  const hhmm = `${String(shifted.getUTCHours()).padStart(2, "0")}:${String(shifted.getUTCMinutes()).padStart(2, "0")}`;
  return { key, minutes, hhmm };
}

export function todayIstKey() {
  return istParts(new Date().toISOString()).key;
}

export function ModeBadge({ iv }) {
  const m = modeOf(iv);
  const isVirtual = m === "virtual";
  return (
    <span className={`ivc-badge ${isVirtual ? "ivc-badge-virtual" : "ivc-badge-person"}`}>
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        {isVirtual ? (
          <path d="M15 10l5-3v10l-5-3M4 6h11v12H4z" />
        ) : (
          <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />
        )}
      </svg>
      {MODE_LABELS[m]}
    </span>
  );
}

export function VenueLine({ iv }) {
  if (modeOf(iv) !== "in_person" || !iv.venue) return null;
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(iv.venue)}`;
  return (
    <p className="card-meta" style={{ marginTop: "0.35rem" }}>
      Venue: {iv.venue}{" "}
      <a href={maps} target="_blank" rel="noreferrer">Open map</a>
    </p>
  );
}

function icsDate(iso) {
  return new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function icsEscape(text) {
  return String(text || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

// Downloads a .ics file so the interview can be added to Outlook / Google / Apple Calendar.
export function downloadIcs(iv, { title, joinUrl } = {}) {
  const start = new Date(iv.scheduled_at);
  const end = new Date(start.getTime() + (iv.duration_min || 30) * 60000);
  const location = modeOf(iv) === "in_person" ? iv.venue || "In person" : joinUrl || "Coretech virtual call";
  const desc = [
    `Mode: ${MODE_LABELS[modeOf(iv)]}`,
    iv.instructions ? `Note: ${iv.instructions}` : "",
    joinUrl ? `Join: ${joinUrl}` : "",
  ].filter(Boolean).join("\n");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Coretech Talents//Interviews//EN",
    "BEGIN:VEVENT",
    `UID:interview-${iv.id}@coretechtalents.com`,
    `DTSTAMP:${icsDate(new Date().toISOString())}`,
    `DTSTART:${icsDate(start.toISOString())}`,
    `DTEND:${icsDate(end.toISOString())}`,
    `SUMMARY:${icsEscape(title || "Interview")}`,
    `LOCATION:${icsEscape(location)}`,
    `DESCRIPTION:${icsEscape(desc)}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT30M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Interview reminder",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `interview-${iv.id}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
