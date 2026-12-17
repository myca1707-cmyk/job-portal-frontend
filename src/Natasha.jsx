import { useEffect, useRef, useState } from "react";
import { natashaAnswer, NATASHA_RESUME_QUICK_REPLIES } from "./NatashaKnowledge";
import NatashaAvatar from "./NatashaAvatar";
import "./Natasha.css";

// Natasha — friendly FAQ assistant on the public pages (rule-based, no AI / API cost).

const FAQS = [
  {
    keywords: ["hi", "hello", "hey", "hii", "vanakkam", "namaste", "good morning", "good evening"],
    answer: "Hello! 😊 Lovely to meet you. I'm Natasha, your career buddy at CoreTech Talents. Are you looking for a job, or hiring for your company?",
  },
  {
    keywords: ["thank", "thanks", "thx", "nandri"],
    answer: "You're most welcome! 💜 I'm right here if you need anything else. All the best with your job search!",
  },
  {
    keywords: ["money", "fee", "pay", "payment", "deposit", "scam", "fraud", "fake", "cheat", "report"],
    answer: "Please be careful! 🛡️ Genuine employers on CoreTech Talents NEVER ask for money, registration fees, OTPs or bank details. If someone does, don't pay. Tap \"Report job\" on that job so our team can act fast. If you've lost money, call 1930 or visit cybercrime.gov.in right away.",
  },
  {
    keywords: ["it job", "it jobs", "non it", "non-it", "software", "developer", "programmer", "tester", "it company", "it field", "only factory", "which jobs", "what jobs", "type of jobs", "kind of jobs"],
    answer: "CoreTech Talents is for both IT and non-IT jobs! 💼 Software, testing, cloud, data and IT support, as well as engineering, manufacturing, sales, HR, accounts, healthcare and office roles. Browse jobs and filter by domain to see what fits you. Hiring? Recruiters can post IT and non-IT jobs for free.",
  },
  {
    keywords: ["recruiter", "hire", "hiring", "post a job", "post job", "employer", "company"],
    answer: "Wonderful, you're hiring! 💼 Sign up as a Recruiter from \"Log in / Sign up\". Once our team approves your account, you can post jobs, search candidates, set screening tests and schedule interviews, all for free.",
  },
  {
    keywords: ["fresher", "freshers", "no experience", "first job", "iti", "diploma", "polytechnic"],
    answer: "Freshers are very welcome here! 🎓 Create your free profile, add your course and college, and build a neat resume with our free Resume Builder: /services/resume-building. Companies hire IT and non-IT freshers here, from engineering, arts & science, ITI, diploma and degree courses.",
  },
  {
    keywords: ["interview", "schedule", "video call"],
    answer: "Interviews happen right inside CoreTech Talents 🎥. When a recruiter schedules one, you'll get an email and see it under My Interviews. Join a few minutes early from a quiet place with good light, and you'll do great!",
  },
  {
    keywords: ["assessment", "test", "screening", "proctor", "exam"],
    answer: "Some jobs have a short screening test that I run for the recruiter 📝. It's usually a few multiple-choice or yes/no questions. Keep the test window open and stay in front of the camera, and don't worry, I'll gently remind you if anything looks off.",
  },
  {
    keywords: ["campus", "college drive", "campus drive", "placement"],
    answer: "Our Campus Exploration helps recruiters find colleges, ITIs and polytechnics across Tamil Nadu for hiring drives 🏫. It's available to approved recruiter accounts.",
  },
  {
    keywords: ["privacy", "my data", "delete my", "delete account", "personal data"],
    answer: "Your privacy matters to us 💜. Recruiters see your phone and email only when they open your full profile, and we never sell your data. You can delete your account any time from your profile. Read more in our Privacy Policy: /privacy-policy",
  },
  {
    keywords: ["forgot password", "reset password", "password", "otp"],
    answer: "No worries, it happens to everyone! 🔑 On the log-in screen, tap \"Forgot password\" and we'll email you a one-time code to set a new password.",
  },
  {
    keywords: ["signup", "sign up", "register", "account", "login", "log in"],
    answer: "Easy! Tap \"Log in / Sign up\" at the top, choose Candidate or Recruiter, and sign up with your email. Recruiter accounts are checked by our team before the first login.",
  },
  {
    keywords: ["free", "cost", "price", "charge", "charges"],
    answer: "CoreTech Talents is completely free for candidates: your profile, applications, Resume Builder, everything 🎁. Recruiter services are free right now too.",
  },
  {
    keywords: ["tamil", "kannada", "telugu", "language"],
    answer: "You can use the portal in English, தமிழ், ಕನ್ನಡ or తెలుగు 🌏. Just tap the language button at the top of the page.",
  },
  {
    keywords: ["contact", "support", "human", "talk to", "call", "email", "complaint"],
    answer: "I'd love to connect you with my team! 💬 Use the Contact Us button on the home page, or email info@coretechtalents.com. We usually reply within a working day.",
  },
  {
    keywords: ["job", "jobs", "opening", "vacancy", "vacancies", "apply", "work"],
    answer: "Let's find you something great! ✨ You can browse all open jobs right here on the home page. To apply, tap \"Log in / Sign up\" at the top and create your free candidate profile. It only takes about 2 minutes.",
  },
];

const FALLBACK =
  "Hmm, I'm not sure about that one yet 🤔. Try asking me about jobs, signing up, the Resume Builder, interviews, or staying safe from job scams. Or email my team at info@coretechtalents.com and they'll help you personally.";

const TOPICS = [
  { label: "🔎 Find a job", q: "How do I find a job?" },
  { label: "📄 Free resume builder", q: "Build my resume" },
  { label: "🎓 I'm a fresher", q: "I'm a fresher" },
  { label: "🏭 I'm hiring", q: "I want to post a job" },
  { label: "🛡️ Avoid job scams", q: "Someone asked me to pay money" },
  { label: "💬 Talk to the team", q: "How do I contact support?" },
];

function answerFor(text) {
  const fromKnowledge = natashaAnswer(text);
  if (fromKnowledge) return fromKnowledge;
  const t = " " + text.toLowerCase().replace(/[^a-z0-9:' ஀-౿]/g, " ").replace(/\s+/g, " ") + " ";
  for (const faq of FAQS) {
    if (faq.keywords.some((kw) => (kw.length <= 3 ? t.includes(" " + kw + " ") : t.includes(kw)))) return faq.answer;
  }
  return FALLBACK;
}

// Turn site paths, emails and web addresses in Natasha's answers into tappable links
const LINK_RE = /(\/services\/resume-building|\/privacy-policy|\/terms-of-service|\/disclaimer|[\w.+-]+@[\w-]+\.[\w.]+|cybercrime\.gov\.in|https?:\/\/[^\s)]+)/g;
function Linkify({ text }) {
  const parts = String(text).split(LINK_RE);
  return parts.map((p, i) => {
    if (i % 2 === 0) return p;
    const label = { "/services/resume-building": "Resume Builder", "/privacy-policy": "Privacy Policy", "/terms-of-service": "Terms of Service", "/disclaimer": "Disclaimer" }[p] || p;
    const href = p.includes("@") ? `mailto:${p}` : p.startsWith("/") || p.startsWith("http") ? p : `https://${p}`;
    const external = !p.startsWith("/");
    return (
      <a key={i} href={href} target={external || p === "/services/resume-building" ? "_blank" : undefined} rel="noopener noreferrer">
        {label}
      </a>
    );
  });
}

const GREETING = "Hi there, I'm Natasha! 👋\nI'm here to make your job search a little easier. What can I help you with today?";

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState([{ from: "bot", text: GREETING }]);
  const [showTopics, setShowTopics] = useState(true);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const timer = useRef(null);

  // Friendly nudge once per visit
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("natasha_teaser") === "1";
    } catch {
      /* ignore */
    }
    if (seen) return undefined;
    const t = setTimeout(() => setTeaser(true), 6000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, typing, open]);

  useEffect(() => () => clearTimeout(timer.current), []);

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
    setOpen(true);
    setTimeout(() => inputRef.current && inputRef.current.focus(), 250);
  }

  function send(raw) {
    const text = String(raw || "").trim();
    if (!text || typing) return;
    setMessages((m) => [...m, { from: "user", text }]);
    setInput("");
    setShowTopics(false);
    setTyping(true);
    const reply = answerFor(text);
    const delay = Math.min(1400, 500 + reply.length * 4);
    timer.current = setTimeout(() => {
      setTyping(false);
      setMessages((m) => [...m, { from: "bot", text: reply }]);
    }, delay);
  }

  function restart() {
    clearTimeout(timer.current);
    setTyping(false);
    setMessages([{ from: "bot", text: GREETING }]);
    setShowTopics(true);
  }

  return (
    <div className={"nt-root" + (open ? " is-open" : "")}>
      {open && (
        <section className="nt-panel" role="dialog" aria-label="Chat with Natasha">
          <header className="nt-head">
            <div className="nt-head-av">
              <NatashaAvatar size={46} ring />
              <span className="nt-online" aria-hidden="true" />
            </div>
            <div className="nt-head-text">
              <strong>Natasha</strong>
              <span>Your career buddy · online</span>
            </div>
            <button type="button" className="nt-icon" onClick={restart} aria-label="Start over" title="Start over">↺</button>
            <button type="button" className="nt-icon" onClick={() => setOpen(false)} aria-label="Close chat" title="Close">✕</button>
          </header>

          <div className="nt-body" ref={listRef}>
            <div className="nt-day">Today</div>
            {messages.map((m, i) => (
              <div key={i} className={"nt-row " + (m.from === "bot" ? "is-bot" : "is-user")}>
                {m.from === "bot" && <NatashaAvatar size={28} className="nt-mini" />}
                <div className="nt-bubble">
                  <Linkify text={m.text} />
                </div>
              </div>
            ))}
            {typing && (
              <div className="nt-row is-bot">
                <NatashaAvatar size={28} className="nt-mini" />
                <div className="nt-bubble nt-typing" aria-label="Natasha is typing">
                  <i /><i /><i />
                </div>
              </div>
            )}
            {showTopics && !typing && (
              <div className="nt-topics">
                {TOPICS.map((t) => (
                  <button key={t.label} type="button" onClick={() => send(t.q)}>{t.label}</button>
                ))}
              </div>
            )}
          </div>

          {!showTopics && (
            <div className="nt-chips" aria-label="Suggested questions">
              <button type="button" className="is-strong" onClick={() => setShowTopics(true)}>✨ Topics</button>
              {NATASHA_RESUME_QUICK_REPLIES.slice(0, 5).map((q) => (
                <button key={q} type="button" onClick={() => send(q)}>{q}</button>
              ))}
            </div>
          )}

          <form className="nt-input" onSubmit={(e) => { e.preventDefault(); send(input); }}>
            <input
              ref={inputRef}
              type="text"
              value={input}
              maxLength={300}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your question..."
              aria-label="Your message"
            />
            <button type="submit" className="nt-send" disabled={!input.trim() || typing} aria-label="Send">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12 20 4l-6 16-3-7-7-1Z" /></svg>
            </button>
          </form>
          <p className="nt-fine">Natasha answers common questions automatically. For anything else, email info@coretechtalents.com</p>
        </section>
      )}

      {!open && teaser && (
        <div className="nt-teaser" role="status">
          <button type="button" className="nt-teaser-x" onClick={closeTeaser} aria-label="Dismiss">×</button>
          <button type="button" className="nt-teaser-body" onClick={openChat}>
            <strong>Hi there! 👋 I'm Natasha.</strong>
            <span>Need help finding a job or building your resume?</span>
          </button>
        </div>
      )}

      {!open && (
        <button type="button" className="nt-launcher" onClick={openChat} aria-label="Chat with Natasha">
          <span className="nt-launcher-av">
            <NatashaAvatar size={52} ring />
            <span className="nt-online" aria-hidden="true" />
          </span>
          <span className="nt-launcher-text">
            <strong>Ask Natasha</strong>
            <small>Here to help 💜</small>
          </span>
        </button>
      )}
    </div>
  );
}
