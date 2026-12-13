import { useState, useMemo, useEffect } from "react";
import "./InterviewCalendar.css";
import { istParts, todayIstKey, modeOf, formatIST } from "./InterviewUtils";

// Outlook-style interview calendar: Day / Week / Month views on an IST time grid.
// Props:
//   items          interviews [{ id, scheduled_at, duration_min, status, mode, venue, ... }]
//   slots          recruiter-blocked slots [{ id, start_at, end_at, mode, venue, status }] (optional)
//   titleOf(iv)    text shown on an interview block
//   renderCard(iv) details panel for a selected interview
//   renderSlot(s)  details panel for a selected slot (optional)
//   onEmptyClick(dateKey, "HH:MM")  click on an empty time cell (optional, recruiter uses it to block time)

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const HOUR_PX = 64;
const HIDDEN_BY_DEFAULT = ["cancelled"];

function pad(n) {
  return String(n).padStart(2, "0");
}

function keyToUtc(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function addDays(key, n) {
  const d = keyToUtc(key);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function weekStart(key) {
  const wd = (keyToUtc(key).getUTCDay() + 6) % 7; // Monday = 0
  return addDays(key, -wd);
}

function fmtKey(key, opts) {
  return keyToUtc(key).toLocaleDateString("en-IN", { timeZone: "UTC", ...opts });
}

function hourLabel(h) {
  const suffix = h < 12 || h === 24 ? "AM" : "PM";
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh} ${suffix}`;
}

// Turns interviews + slots into one list of calendar entries with IST positions.
function buildEntries(items, slots, showCancelled) {
  const out = [];
  for (const iv of items) {
    if (!iv.scheduled_at) continue;
    if (!showCancelled && HIDDEN_BY_DEFAULT.includes(iv.status)) continue;
    const p = istParts(iv.scheduled_at);
    out.push({ kind: "iv", id: `iv-${iv.id}`, ref: iv, key: p.key, start: p.minutes, end: p.minutes + (iv.duration_min || 30), status: iv.status, mode: modeOf(iv) });
  }
  for (const s of slots) {
    if (!s.start_at || !s.end_at) continue;
    if (s.status === "booked") continue; // the booked interview itself is drawn instead
    const a = istParts(s.start_at);
    const b = istParts(s.end_at);
    const end = b.key === a.key ? b.minutes : 24 * 60;
    out.push({ kind: "slot", id: `slot-${s.id}`, ref: s, key: a.key, start: a.minutes, end, status: "open", mode: modeOf(s) });
  }
  return out;
}

// Side-by-side lanes for overlapping entries in one day column.
function layoutDay(entries) {
  const sorted = [...entries].sort((a, b) => a.start - b.start || b.end - a.end);
  const placed = [];
  let cluster = [];
  let clusterEnd = -1;
  function flush() {
    const lanes = Math.max(1, ...cluster.map((e) => e.lane + 1));
    cluster.forEach((e) => placed.push({ ...e, lanes }));
    cluster = [];
  }
  for (const e of sorted) {
    if (e.start >= clusterEnd && cluster.length) flush();
    const used = cluster.filter((c) => c.end > e.start).map((c) => c.lane);
    let lane = 0;
    while (used.includes(lane)) lane++;
    cluster.push({ ...e, lane });
    clusterEnd = Math.max(clusterEnd, e.end);
  }
  if (cluster.length) flush();
  return placed;
}

export default function InterviewCalendar({ items, slots = [], titleOf, renderCard, renderSlot, onEmptyClick }) {
  const todayKey = todayIstKey();
  const narrow = typeof window !== "undefined" && window.innerWidth < 700;
  const [view, setView] = useState(narrow ? "day" : "week");
  const [anchor, setAnchor] = useState(todayKey);
  const [selectedId, setSelectedId] = useState(null);
  const [showCancelled, setShowCancelled] = useState(false);
  const [nowTick, setNowTick] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setNowTick(Date.now()), 60000);
    return () => clearInterval(t);
  }, []);

  const entries = useMemo(() => buildEntries(items, slots, showCancelled), [items, slots, showCancelled]);
  const byDay = useMemo(() => {
    const map = {};
    for (const e of entries) (map[e.key] = map[e.key] || []).push(e);
    return map;
  }, [entries]);

  const selected = entries.find((e) => e.id === selectedId);

  // Days on screen for the current view
  let days = [];
  if (view === "day") days = [anchor];
  else if (view === "week") {
    const ws = weekStart(anchor);
    days = Array.from({ length: 7 }, (_, i) => addDays(ws, i));
  }

  // Visible hour range: 8 AM - 8 PM, widened to fit any entry on screen
  let startH = 8;
  let endH = 20;
  for (const k of days) {
    for (const e of byDay[k] || []) {
      startH = Math.min(startH, Math.floor(e.start / 60));
      endH = Math.max(endH, Math.ceil(e.end / 60));
    }
  }
  endH = Math.min(24, endH);
  const hours = [];
  for (let h = startH; h < endH; h++) hours.push(h);

  function move(dir) {
    if (view === "day") setAnchor(addDays(anchor, dir));
    else if (view === "week") setAnchor(addDays(anchor, 7 * dir));
    else {
      const d = keyToUtc(anchor);
      d.setUTCDate(1);
      d.setUTCMonth(d.getUTCMonth() + dir);
      setAnchor(d.toISOString().slice(0, 10));
    }
  }

  let title;
  if (view === "day") title = fmtKey(anchor, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  else if (view === "week") title = `${fmtKey(days[0], { day: "numeric", month: "short" })} – ${fmtKey(days[6], { day: "numeric", month: "short", year: "numeric" })}`;
  else title = fmtKey(anchor, { month: "long", year: "numeric" });

  const nowParts = istParts(new Date(nowTick).toISOString());

  function entryLabel(e) {
    if (e.kind === "slot") return e.mode === "in_person" ? "Open · In person" : "Open · Virtual";
    return titleOf ? titleOf(e.ref) : "Interview";
  }

  function timeRange(e) {
    const s = `${pad(Math.floor(e.start / 60))}:${pad(e.start % 60)}`;
    const en = `${pad(Math.floor((e.end % 1440) / 60))}:${pad(e.end % 60)}`;
    return `${s}–${en}`;
  }

  function onGridClick(dayKey, ev) {
    if (!onEmptyClick) return;
    const rect = ev.currentTarget.getBoundingClientRect();
    const y = ev.clientY - rect.top;
    let mins = startH * 60 + Math.floor((y / HOUR_PX) * 2) * 30; // snap to 30 min
    mins = Math.max(0, Math.min(23 * 60 + 30, mins));
    onEmptyClick(dayKey, `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`);
  }

  // ---------- Month view ----------
  function renderMonth() {
    const first = anchor.slice(0, 8) + "01";
    const gridStart = weekStart(first);
    const month = anchor.slice(0, 7);
    const cells = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
    return (
      <div className="ivc-month">
        {DAY_NAMES.map((n) => <div key={n} className="ivc-month-head">{n}</div>)}
        {cells.map((k) => {
          const list = (byDay[k] || []).sort((a, b) => a.start - b.start);
          const out = k.slice(0, 7) !== month;
          return (
            <div
              key={k}
              className={`ivc-month-cell${out ? " is-out" : ""}${k === todayKey ? " is-today" : ""}`}
              onClick={() => { setAnchor(k); setView("day"); }}
            >
              <span className="ivc-month-num">{Number(k.slice(8))}</span>
              {list.slice(0, 3).map((e) => (
                <button
                  key={e.id}
                  className={`ivc-chip ivc-s-${e.status} ivc-m-${e.mode}${e.kind === "slot" ? " is-slot" : ""}`}
                  onClick={(ev) => { ev.stopPropagation(); setSelectedId(e.id); }}
                >
                  {timeRange(e).slice(0, 5)} {entryLabel(e)}
                </button>
              ))}
              {list.length > 3 && <span className="ivc-more">+{list.length - 3} more</span>}
            </div>
          );
        })}
      </div>
    );
  }

  // ---------- Day / Week time grid ----------
  function renderGrid() {
    return (
      <div className="ivc-scroll">
        <div className="ivc-grid" style={{ gridTemplateColumns: `56px repeat(${days.length}, minmax(${view === "week" ? 96 : 0}px, 1fr))` }}>
          <div className="ivc-corner" />
          {days.map((k) => (
            <div key={k} className={`ivc-dayhead${k === todayKey ? " is-today" : ""}`} onClick={() => { setAnchor(k); setView("day"); }}>
              <span>{fmtKey(k, { weekday: "short" })}</span>
              <strong>{Number(k.slice(8))}</strong>
            </div>
          ))}

          <div className="ivc-hours">
            {hours.map((h) => <div key={h} className="ivc-hour" style={{ height: HOUR_PX }}>{hourLabel(h)}</div>)}
          </div>

          {days.map((k) => {
            const placed = layoutDay(byDay[k] || []);
            const past = k < todayKey;
            return (
              <div
                key={k}
                className={`ivc-col${past ? " is-past" : ""}${onEmptyClick ? " is-clickable" : ""}`}
                style={{ height: hours.length * HOUR_PX }}
                onClick={(ev) => onGridClick(k, ev)}
              >
                {hours.map((h) => <div key={h} className="ivc-line" style={{ top: (h - startH) * HOUR_PX }} />)}
                {k === nowParts.key && nowParts.minutes >= startH * 60 && nowParts.minutes <= endH * 60 && (
                  <div className="ivc-now" style={{ top: ((nowParts.minutes - startH * 60) / 60) * HOUR_PX }} />
                )}
                {placed.map((e) => {
                  const top = ((e.start - startH * 60) / 60) * HOUR_PX;
                  const height = Math.max(22, ((e.end - e.start) / 60) * HOUR_PX - 2);
                  const width = 100 / e.lanes;
                  const compact = height < 44;
                  return (
                    <button
                      key={e.id}
                      className={`ivc-event ivc-s-${e.status} ivc-m-${e.mode}${e.kind === "slot" ? " is-slot" : ""}${compact ? " is-compact" : ""}${selectedId === e.id ? " is-selected" : ""}`}
                      style={{ top, height, left: `calc(${e.lane * width}% + 2px)`, width: `calc(${width}% - 4px)` }}
                      onClick={(ev) => { ev.stopPropagation(); setSelectedId(e.id); }}
                      title={`${timeRange(e)} ${entryLabel(e)}`}
                    >
                      <span className="ivc-event-time">{compact ? timeRange(e).slice(0, 5) : timeRange(e)}</span>
                      <span className="ivc-event-title">{entryLabel(e)}</span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="ivc">
      <div className="ivc-toolbar">
        <div className="ivc-nav">
          <button onClick={() => setAnchor(todayKey)}>Today</button>
          <button aria-label="Previous" onClick={() => move(-1)}>‹</button>
          <button aria-label="Next" onClick={() => move(1)}>›</button>
          <span className="ivc-title">{title}</span>
        </div>
        <div className="ivc-views">
          {["day", "week", "month"].map((v) => (
            <button key={v} className={view === v ? "is-active" : ""} onClick={() => setView(v)}>
              {v[0].toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="ivc-legend">
        <span><i className="ivc-dot ivc-s-confirmed" />Confirmed</span>
        <span><i className="ivc-dot ivc-s-scheduled" />Waiting for reply</span>
        <span><i className="ivc-dot ivc-s-completed" />Completed</span>
        {slots.length > 0 && <span><i className="ivc-dot is-slot" />Blocked slot (open)</span>}
        <span className="ivc-legend-mode">▮ left edge: <b className="ivc-m-text-virtual">virtual</b> / <b className="ivc-m-text-in_person">in person</b></span>
        <label className="ivc-toggle">
          <input type="checkbox" checked={showCancelled} onChange={(e) => setShowCancelled(e.target.checked)} /> Show cancelled
        </label>
        <span className="ivc-tz">Times in IST</span>
      </div>

      {view === "month" ? renderMonth() : renderGrid()}

      {selected && (
        <div className="ivc-detail">
          <div className="ivc-detail-head">
            <span>{selected.kind === "slot" ? `Blocked slot · ${formatIST(selected.ref.start_at)}` : "Interview details"}</span>
            <button className="btn-link" onClick={() => setSelectedId(null)}>Close ✕</button>
          </div>
          {selected.kind === "iv" ? renderCard(selected.ref) : renderSlot ? renderSlot(selected.ref) : null}
        </div>
      )}
    </div>
  );
}
