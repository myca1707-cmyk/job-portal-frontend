import { useEffect, useRef, useState } from "react";
import NatashaFigure from "./NatashaFigure";
import "./NatashaStage.css";

// Natasha's little room at the top of the chat. She walks around and acts out the conversation.
// The chat sends a `cue` ({ seq, type, mood }):
//   enter  - walks in from the door and waves         listen - tilts her head while you type
//   lookup - walks to the shelf, reaches, reads a book think   - hand on chin
//   pace   - paces back and forth, tense             answer - walks back and reacts (mood)
//   bye    - waves and walks out
// When nothing happens for a while she wanders: browses books, looks out of the window, strolls.

const POS = { door: -14, window: 20, center: 48, shelf: 77, exit: 118 };
const MS_PER_PCT = 24;      // walking speed
const MS_PER_PCT_FAST = 14; // tense pacing speed

const BOOKS = [
  ["#F472B6", 18], ["#A855F7", 22], ["#FBBF24", 16], ["#60A5FA", 20], ["#34D399", 17], ["#F87171", 21],
];

function plan(type, mood, x) {
  const far = Math.abs(x - POS.center) > 10;
  const back = far ? [{ walk: POS.center }] : [];
  switch (type) {
    case "enter":
      return [{ jump: POS.door }, { walk: POS.center }, { pose: "wave", ms: 1900 }, { pose: "idle" }];
    case "listen":
      return [{ pose: "listen" }];
    case "lookup":
      return [{ walk: POS.shelf }, { pose: "reach", ms: 800 }, { pose: "read", book: true }];
    case "pace":
      return [{ walk: 30, fast: true }, { walk: 68, fast: true }, { walk: 40, fast: true }, { pose: "chin" }];
    case "think":
      return [{ pose: "chin" }];
    case "answer": {
      const react = {
        happy: [{ pose: "hop", ms: 1500 }, { pose: "talk", ms: 2600 }],
        wave: [{ pose: "wave", ms: 2000 }, { pose: "talk", ms: 1600 }],
        think: [{ pose: "shrug", ms: 1500 }, { pose: "talk", ms: 2400 }],
        stern: [{ pose: "stern", ms: 2000 }, { pose: "talk", ms: 2400 }],
        bye: [{ pose: "wave", ms: 1600 }, { walk: POS.exit }],
      }[mood] || [{ pose: "talk", ms: 2800 }];
      return [{ book: false }, ...back, ...react, ...(mood === "bye" ? [] : [{ pose: "idle" }])];
    }
    case "bye":
      return [{ pose: "wave", ms: 1100 }, { walk: POS.exit }];
    default:
      return [{ pose: "idle" }];
  }
}

const WANDERS = [
  [{ walk: POS.shelf }, { pose: "reach", ms: 700 }, { pose: "read", book: true, ms: 2600 }, { book: false }, { walk: POS.center }, { pose: "idle" }],
  [{ walk: POS.window }, { pose: "chin", ms: 1800 }, { walk: POS.center }, { pose: "idle" }],
  [{ walk: 34 }, { pose: "idle", ms: 1200 }, { walk: 60 }, { pose: "idle", ms: 900 }, { walk: POS.center }, { pose: "idle" }],
  [{ pose: "wave", ms: 1500 }, { pose: "idle" }],
];

export default function NatashaStage({ cue, hidden = false }) {
  const [x, setX] = useState(POS.door);
  const [moveMs, setMoveMs] = useState(0);
  const [face, setFace] = useState("right");
  const [pose, setPose] = useState("idle");
  const [bookOut, setBookOut] = useState(false);
  const xRef = useRef(POS.door);
  const timers = useRef([]);
  const busyUntil = useRef(0);

  function clear() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }

  function run(steps) {
    clear();
    let t = 0;
    let cur = xRef.current;
    const at = (ms, fn) => timers.current.push(setTimeout(fn, ms));
    for (const s of steps) {
      if (s.jump !== undefined) {
        const to = s.jump;
        at(t, () => { setMoveMs(0); setX(to); xRef.current = to; });
        cur = to;
        t += 30;
      } else if (s.walk !== undefined) {
        const to = s.walk;
        const dur = Math.max(250, Math.abs(to - cur) * (s.fast ? MS_PER_PCT_FAST : MS_PER_PCT));
        const dir = to < cur ? "left" : "right";
        at(t, () => { setFace(dir); setPose(s.fast ? "pace" : "walk"); setMoveMs(dur); setX(to); xRef.current = to; });
        cur = to;
        t += dur;
      } else {
        if (s.book !== undefined && !s.pose) {
          at(t, () => setBookOut(s.book));
          continue;
        }
        at(t, () => {
          setPose(s.pose);
          if (s.book !== undefined) setBookOut(s.book);
          if (s.pose === "reach") setFace("right");
        });
        t += s.ms || 0;
      }
    }
    busyUntil.current = Date.now() + t;
  }

  // react to the chat
  useEffect(() => {
    if (!cue) return;
    run(plan(cue.type, cue.mood, xRef.current));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cue && cue.seq]);

  // wander when nothing is happening
  useEffect(() => {
    if (hidden) return undefined;
    const iv = setInterval(() => {
      const idleFor = Date.now() - busyUntil.current;
      if (idleFor > 9000 && xRef.current > 0 && xRef.current < 100) {
        run(WANDERS[Math.floor(Math.random() * WANDERS.length)]);
      }
    }, 3000);
    return () => { clearInterval(iv); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hidden]);

  useEffect(() => () => clear(), []);

  if (hidden) return null;
  return (
    <div className={"ns-stage" + (bookOut ? " book-out" : "")} aria-hidden="true">
      <div className="ns-scene">
      <div className="ns-door" />
      <div className="ns-window" />
      <div className="ns-poster">CORETECH<small>Talents · Hosur</small></div>
      <div className="ns-desk">
        <div className="ns-laptop" />
        <div className="ns-mug" />
        <div className="ns-desk-top" />
        <div className="ns-desk-leg l" />
        <div className="ns-desk-leg r" />
      </div>
      <div className="ns-plant"><i /><b /><b /><b /></div>
      <div className="ns-shelf">
        {[34, 70, 104].map((top, r) => (
          <div key={top}>
            <div className="ns-books" style={{ top: top - 24 + (r === 0 ? 2 : 0), height: 24 }}>
              {BOOKS.map(([c, h], i) => (
                <i key={i} className={r === 0 && i === 1 ? "pick" : ""} style={{ background: c, height: h - (r * 2) }} />
              ))}
            </div>
            <div className="ns-shelf-row" style={{ top }} />
          </div>
        ))}
      </div>
      <div className="ns-floor" />
      <div className="ns-skirting" />

      <div className="ns-walker" style={{ left: `${x}%`, transitionDuration: `${moveMs}ms` }}>
        <div className={"ns-face " + face}>
          <NatashaFigure pose={pose} talking={pose === "talk"} height={118} />
        </div>
      </div>
      </div>
    </div>
  );
}
