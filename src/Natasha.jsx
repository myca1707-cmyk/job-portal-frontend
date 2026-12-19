import { useEffect, useRef, useState } from "react";
import { natashaAnswer } from "./NatashaKnowledge";
import { natashaGuide, NATASHA_SMALL_TALK, NATASHA_START_CHIPS } from "./NatashaGuide";
import NatashaAvatar from "./NatashaAvatar";
import NatashaCharacter from "./NatashaCharacter";
import NatashaStage from "./NatashaStage";
import "./Natasha.css";

// Natasha: CoreTech Talents' guide on the public pages (rule-based, no AI / API cost).
// Knows every service for candidates and recruiters (NatashaGuide.js), the Resume Builder, roles and
// qualifications (NatashaKnowledge.jsx), and walks people through tasks one step at a time.

const FALLBACK = {
  mood: "think",
  text: "Hmm, I'm not sure about that one yet 🤔. I can guide you on jobs, your profile, the Resume Builder, interviews, offer letters, hiring, packages and staying safe from scams. Or email my team at info@coretechtalents.com and they'll help you personally.",
  chips: NATASHA_START_CHIPS,
};

function answerFor(text) {
  const guide = natashaGuide(text);
  if (guide && guide.score >= 3) return guide;              // a clear phrase match (or small talk)
  const fromKnowledge = natashaAnswer(text);                // resume, roles, skills, qualifications
  if (fromKnowledge) return { text: fromKnowledge, mood: "happy" };
  if (guide) return guide;                                  // a single-word match
  return FALLBACK;
}

// Turn site paths, emails and web addresses in Natasha's answers into tappable links
const LINK_RE = /(\/services\/resume-building|\/privacy-policy|\/terms-of-service|\/disclaimer|\/data-request|\/verify|[\w.+-]+@[\w-]+\.[\w.]+|cybercrime\.gov\.in|https?:\/\/[^\s)]+)/g;
const LINK_LABEL = {
  "/services/resume-building": "Resume Builder",
  "/privacy-policy": "Privacy Policy",
  "/terms-of-service": "Terms of Service",
  "/disclaimer": "Disclaimer",
  "/data-request": "data request form",
  "/verify": "Verify a letter",
};
function Linkify({ text }) {
  const parts = String(text).split(LINK_RE);
  return parts.map((p, i) => {
    if (i % 2 === 0) return p;
    const label = LINK_LABEL[p] || p;
    const href = p.includes("@") ? `mailto:${p}` : p.startsWith("/") || p.startsWith("http") ? p : `https://${p}`;
    const external = !p.startsWith("/");
    return (
      <a key={i} href={href} target={external || p === "/services/resume-building" ? "_blank" : undefined} rel="noopener noreferrer">
        {label}
      </a>
    );
  });
}

const GREETING = "Hi there, I'm Natasha! 👋\nYour guide at CoreTech Talents. Ask me anything, or tap a topic below and I'll walk you through it step by step.";

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [mood, setMood] = useState("idle");
  const [messages, setMessages] = useState([{ from: "bot", text: GREETING, chips: NATASHA_START_CHIPS }]);
  const [cue, setCue] = useState(null);
  const [roomHidden, setRoomHidden] = useState(() => {
    try { return localStorage.getItem("natasha_room") === "off"; } catch { return false; }
  });
  const cueSeq = useRef(0);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const timers = useRef([]);

  function later(fn, ms) {
    const t = setTimeout(fn, ms);
    timers.current.push(t);
    return t;
  }
  function clearTimers() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }
  // tell Natasha (in her room) what to act out
  function act(type, actMood) {
    cueSeq.current += 1;
    setCue({ seq: cueSeq.current, type, mood: actMood });
  }

  function toggleRoom() {
    setRoomHidden((h) => {
      try { localStorage.setItem("natasha_room", h ? "on" : "off"); } catch { /* ignore */ }
      if (h) later(() => act("enter"), 50);
      return !h;
    });
  }

  function showMood(m, ms = 2600) {
    setMood(m);
    if (m !== "idle") later(() => setMood((cur) => (cur === m ? "idle" : cur)), ms);
  }

  // Friendly nudge once per visit: Natasha waves from the corner
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("natasha_teaser") === "1";
    } catch {
      /* ignore */
    }
    if (seen) return undefined;
    const t = setTimeout(() => { setTeaser(true); showMood("wave", 3200); }, 6000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, typing, open]);

  useEffect(() => () => clearTimers(), []);

  function closeTeaser() {
    setTeaser(false);
    try {
      sessionStorage.setItem("natasha_teaser", "1");
    } catch {
      /* ignore */
    }
  }

  function openChat() {
    closeTeaser();
    setClosing(false);
    setOpen(true);
    showMood("wave", 2600);
    later(() => act("enter"), 120);
    later(() => inputRef.current && inputRef.current.focus(), 250);
  }

  function closeChat() {
    // wave goodbye, then close
    setClosing(true);
    setMood("bye");
    act("bye");
    later(() => { setOpen(false); setClosing(false); setMood("idle"); }, roomHidden ? 1300 : 2300);
  }

  // Natasha "says" a reply: typing dots + talking mouth, then the bubble and her reaction
  function say(reply) {
    setTyping(true);
    setMood("idle");
    const text = reply.text;
    // what she does while "finding" the answer
    const unsure = reply === FALLBACK || reply.mood === "stern";
    const small = reply.id && NATASHA_SMALL_TALK.has(reply.id);
    const pre = unsure ? "pace" : small ? "listen" : reply.steps || text.length > 160 ? "lookup" : "think";
    act(pre);
    const base = Math.min(1500, 500 + text.length * 3);
    const delay = roomHidden ? base : { pace: 2900, lookup: 2500, think: 1400, listen: 800 }[pre];
    later(() => {
      setTyping(false);
      const msg = { from: "bot", text, chips: reply.chips };
      const next = [msg];
      if (reply.steps && reply.steps.length) {
        next.push({ from: "bot", kind: "step", steps: reply.steps, index: 0, chips: reply.chips });
        msg.chips = null;
      }
      setMessages((m) => [...m, ...next]);
      showMood(reply.mood || "happy", reply.mood === "bye" ? 3000 : 2400);
      act("answer", reply.mood || "happy");
    }, delay);
  }

  function send(raw) {
    const text = String(raw || "").trim();
    if (!text || typing) return;
    setMessages((m) => [...m, { from: "user", text }]);
    setInput("");
    say(answerFor(text));
  }

  function nextStep(msgIndex) {
    setMessages((m) => {
      const cur = m[msgIndex];
      if (!cur || cur.index + 1 >= cur.steps.length) return m;
      const copy = m.slice();
      copy[msgIndex] = { ...cur, done: true };
      copy.push({ ...cur, index: cur.index + 1, done: false });
      return copy;
    });
    showMood("happy", 1400);
  }

  function restart() {
    clearTimers();
    setTyping(false);
    setMessages([{ from: "bot", text: GREETING, chips: NATASHA_START_CHIPS }]);
    showMood("wave", 2200);
  }

  const last = messages[messages.length - 1];
  const lastIsStep = last && last.kind === "step";
  const stepFinished = lastIsStep && last.index === last.steps.length - 1;
  const chips = typing ? null : lastIsStep ? (stepFinished ? last.chips || NATASHA_START_CHIPS : null) : last && last.from === "bot" ? last.chips : null;

  return (
    <div className={"nt-root" + (open ? " is-open" : "")}>
      {open && (
        <section className={"nt-panel" + (closing ? " is-closing" : "")} role="dialog" aria-label="Chat with Natasha">
          <header className="nt-head nt-head-slim">
            <div className="nt-head-av">
              <NatashaAvatar size={42} ring />
              <span className="nt-online" aria-hidden="true" />
            </div>
            <div className="nt-head-text">
              <strong>Natasha</strong>
              <span>{closing ? "Bye! See you soon 👋" : typing ? "typing..." : "Your CoreTech guide"}</span>
            </div>
            <button type="button" className="nt-icon" onClick={toggleRoom} aria-label={roomHidden ? "Show Natasha's room" : "Hide Natasha's room"} title={roomHidden ? "Show Natasha's room" : "Hide Natasha's room"}>{roomHidden ? "🏠" : "▴"}</button>
            <button type="button" className="nt-icon" onClick={restart} aria-label="Start over" title="Start over">↺</button>
            <button type="button" className="nt-icon" onClick={closeChat} aria-label="Close chat" title="Close">✕</button>
          </header>

          <NatashaStage cue={cue} hidden={roomHidden} />

          <div className="nt-body" ref={listRef}>
            <div className="nt-day">Today</div>
            {messages.map((m, i) => (
              m.kind === "step" ? (
                <div key={i} className="nt-row is-bot">
                  <NatashaAvatar size={28} className="nt-mini" />
                  <div className={"nt-bubble nt-step" + (m.done ? " is-done" : "")}>
                    <div className="nt-step-head">
                      <span>Step {m.index + 1} of {m.steps.length}</span>
                      <span className="nt-step-bar"><i style={{ width: `${((m.index + 1) / m.steps.length) * 100}%` }} /></span>
                    </div>
                    <Linkify text={m.steps[m.index]} />
                    {!m.done && i === messages.length - 1 && (
                      m.index + 1 < m.steps.length ? (
                        <button type="button" className="nt-next" onClick={() => nextStep(i)}>Next step ➜</button>
                      ) : (
                        <span className="nt-step-end">✓ All done! You've got this 💪</span>
                      )
                    )}
                  </div>
                </div>
              ) : (
                <div key={i} className={"nt-row " + (m.from === "bot" ? "is-bot" : "is-user")}>
                  {m.from === "bot" && <NatashaAvatar size={28} className="nt-mini" />}
                  <div className="nt-bubble">
                    <Linkify text={m.text} />
                  </div>
                </div>
              )
            ))}
            {typing && (
              <div className="nt-row is-bot">
                <NatashaAvatar size={28} className="nt-mini" />
                <div className="nt-bubble nt-typing" aria-label="Natasha is typing">
                  <i /><i /><i />
                </div>
              </div>
            )}
            {chips && chips.length > 0 && (
              <div className="nt-topics">
                {chips.map((c) => (
                  <button key={c} type="button" onClick={() => send(c)}>{c}</button>
                ))}
              </div>
            )}
          </div>

          <div className="nt-chips" aria-label="Quick topics">
            <button type="button" className="is-strong" onClick={() => send("help")}>✨ Topics</button>
            {["Find a job", "Build my resume", "I'm hiring", "Packages", "Avoid job scams"].map((q) => (
              <button key={q} type="button" onClick={() => send(q)}>{q}</button>
            ))}
          </div>

          <form className="nt-input" onSubmit={(e) => { e.preventDefault(); send(input); }}>
            <input
              ref={inputRef}
              type="text"
              value={input}
              maxLength={300}
              onChange={(e) => {
                if (!input && e.target.value && !typing) act("listen");
                setInput(e.target.value);
              }}
              onFocus={() => !typing && setMood("idle")}
              placeholder="Ask me anything..."
              aria-label="Your message"
            />
            <button type="submit" className="nt-send" disabled={!input.trim() || typing} aria-label="Send">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12 20 4l-6 16-3-7-7-1Z" /></svg>
            </button>
          </form>
          <p className="nt-fine">Natasha is a virtual assistant. For anything else, email info@coretechtalents.com</p>
        </section>
      )}

      {!open && teaser && (
        <div className="nt-teaser" role="status">
          <button type="button" className="nt-teaser-x" onClick={closeTeaser} aria-label="Dismiss">×</button>
          <button type="button" className="nt-teaser-body" onClick={openChat}>
            <strong>Hi there! 👋 I'm Natasha.</strong>
            <span>Looking for a job or hiring? I'll guide you step by step.</span>
          </button>
        </div>
      )}

      {!open && (
        <button type="button" className="nt-launcher" onClick={openChat} aria-label="Chat with Natasha">
          <span className="nt-launcher-char">
            <NatashaCharacter size={58} mood={teaser ? mood : "idle"} />
          </span>
          <span className="nt-launcher-text">
            <strong>Ask Natasha</strong>
            <small>Your CoreTech guide 💜</small>
          </span>
        </button>
      )}
    </div>
  );
}
