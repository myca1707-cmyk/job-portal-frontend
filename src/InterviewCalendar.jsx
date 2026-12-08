import { useState, useMemo } from "react";

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const NEEDS_ANSWER = ["scheduled", "reschedule_requested"];

function pad(n) {
  return String(n).padStart(2, "0");
}

function istKey(value) {
  return new Date(value).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

function dotColor(list) {
  if (list.some((i) => NEEDS_ANSWER.includes(i.status))) return "#E8A200";
  if (list.some((i) => i.status === "confirmed" || i.status === "completed")) return "#1E8E3E";
  return "#9AA5B8";
}

export default function InterviewCalendar({ items, renderCard }) {
  const todayKey = istKey(new Date());
  const [ty, tm] = todayKey.split("-").map(Number);
  const [year, setYear] = useState(ty);
  const [month, setMonth] = useState(tm);
  const [selected, setSelected] = useState(todayKey);

  const byDay = useMemo(() => {
    const map = {};
    for (const iv of items) {
      if (!iv.scheduled_at) continue;
      const key = istKey(iv.scheduled_at);
      (map[key] = map[key] || []).push(iv);
    }
    for (const key of Object.keys(map)) {
      map[key].sort((a, b) => new Date(a.scheduled_at) - new Date(b.scheduled_at));
    }
    return map;
  }, [items]);

  const firstWeekday = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(`${year}-${pad(month)}-${pad(d)}`);

  function shift(delta) {
    let m = month + delta;
    let y = year;
    if (m < 1) {
      m = 12;
      y -= 1;
    } else if (m > 12) {
      m = 1;
      y += 1;
    }
    setMonth(m);
    setYear(y);
  }

  const monthTitle = new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  const dayList = byDay[selected] || [];
  const [sy, sm, sd] = selected.split("-").map(Number);
  const selectedTitle = new Date(Date.UTC(sy, sm - 1, sd)).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });

  return (
    <div style={{ display: "flex", gap: "1.25rem", flexWrap: "wrap", alignItems: "flex-start" }}>
      <div className="card" style={{ flex: "1 1 300px", maxWidth: 380 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
          <button aria-label="Previous month" onClick={() => shift(-1)}>?</button>
          <span style={{ fontWeight: 600 }}>{monthTitle}</span>
          <button aria-label="Next month" onClick={() => shift(1)}>?</button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 4, textAlign: "center", fontSize: 12, color: "#6B7280", marginBottom: 4 }}>
          {DAY_NAMES.map((n) => <span key={n}>{n}</span>)}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 4, textAlign: "center" }}>
          {cells.map((key, idx) => {
            if (!key) return <span key={`blank-${idx}`} />;
            const list = byDay[key] || [];
            const isSelected = key === selected;
            const isToday = key === todayKey;
            return (
              <button
                key={key}
                onClick={() => setSelected(key)}
                aria-label={`${key}${list.length ? `, ${list.length} interviews` : ""}`}
                style={{
                  position: "relative",
                  padding: "8px 0",
                  borderRadius: 8,
                  cursor: "pointer",
                  border: isToday && !isSelected ? "1px solid #0A1930" : "1px solid transparent",
                  background: isSelected ? "#0A1930" : "transparent",
                  color: isSelected ? "#fff" : "inherit",
                  fontWeight: isSelected || isToday ? 600 : 400,
                }}
              >
                {Number(key.slice(8))}
                {list.length > 0 && (
                  <i
                    style={{
                      position: "absolute",
                      left: "50%",
                      bottom: 3,
                      width: 6,
                      height: 6,
                      marginLeft: -3,
                      borderRadius: "50%",
                      background: isSelected ? "#fff" : dotColor(list),
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 12, fontSize: 12, color: "#6B7280" }}>
          <span><i style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: "#1E8E3E", marginRight: 5 }} />Confirmed</span>
          <span><i style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: "#E8A200", marginRight: 5 }} />Needs an answer</span>
        </div>
      </div>

      <div style={{ flex: "2 1 280px", minWidth: 0 }}>
        <h3 style={{ margin: "0 0 0.25rem" }}>{selectedTitle}</h3>
        <p className="hint" style={{ marginBottom: "0.75rem" }}>
          {dayList.length === 0 ? "No interviews on this day." : `${dayList.length} interview${dayList.length > 1 ? "s" : ""}, times in IST`}
        </p>
        {dayList.map((iv) => renderCard(iv))}
      </div>
    </div>
  );
}
