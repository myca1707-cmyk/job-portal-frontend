import { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { BrowserRouter, Routes, Route, useParams, useNavigate, Link } from "react-router-dom";
import "./App.css";
import logo from "./assets/coretech-logo.png";
import introVideo from "./assets/intro.mp4";
import CookieConsent from "./CookieConsent";
import ResumeServices from "./ResumeServices";
import CampusExplorationPage from "./CampusExploration";
import PrivacyPolicy from "./PrivacyPolicy";
import TermsOfService from "./TermsOfService";
import AudienceSplit from "./AudienceSplit";
import ReferFriend from './ReferFriend';
import ShareSheet from "./ShareSheet";
import ChatbotWidget from "./Natasha";
import Disclaimer from "./Disclaimer";
import MyInterviews from "./MyInterviews";
import RecruiterInterviews from "./RecruiterInterviews";
import ResumeSuggestions from "./ResumeSuggestions";
import { CandidateJobs, CandidateApplications } from "./CandidateJobs";
import { AssessmentBuilder, AssessmentRanking } from "./RecruiterAssessment";
import LanguagePicker from "./i18n/LanguagePicker";
import InterviewCall from "./InterviewCall";
import MaintenanceReports from "./MaintenanceReports";
import AdminCandidates from "./AdminCandidates";
import AdminJobs from "./AdminJobs";
import AdminJobReports from "./AdminJobReports";
import AdminPromotions from "./AdminPromotions";
import { HeardFromField, SignupSources, savedSource } from "./SignupSource";
import JobPromotion from "./JobPromotion";
import AdminPackages from "./AdminPackages";
import ReportJobButton from "./ReportJob";
import RecruiterPackages, { LockedFeature, TokenChip, TokenConfirm } from "./RecruiterPackages";
import { TAB_FEATURE, refreshPlanEverywhere, useRecruiterPlan } from "./recruiterPlan";
import InviteAccept from "./InviteAccept";
import PrivacyCenter, { TermsGate, DataRequestPage } from "./PrivacyCenter";
import AdminPrivacy from "./AdminPrivacy";
import { LetterChip, LetterResponses, OfferLetterEditor, OfferPage, VerifyLetterBox, VerifyLetterPage } from "./OfferLetters";
import RecruiterInsights from "./RecruiterInsights";
import { JobExtrasView, ResponsibilitiesField, ShiftBenefitsFields } from "./JobExtras";
import { ProfileStrength, ProfileViews } from "./CandidateBoost";
import "./AdminConsole.css";
import './responsive.css'

const API_BASE = "https://job-portal-backend-production-6d9d.up.railway.app";

// ================= ABOUT SECTION (tabbed: About Us / Founder / Vision / Mission / Achievements) =================
const ABOUT_SECTIONS = [
  ["about-what", "What we do"],
  ["about-vision", "Vision & mission"],
  ["about-how", "How we work"],
  ["about-founder", "Founder"],
  ["about-milestones", "Milestones"],
];

function AboutSection() {
  const [active, setActive] = useState(ABOUT_SECTIONS[0][0]);
  useRevealOnScroll([]);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return undefined;
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((x, y) => x.boundingClientRect.top - y.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-90px 0px -55% 0px" }
    );
    ABOUT_SECTIONS.forEach(([id]) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  function jump(id) {
    setActive(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const services = [
    {
      title: "IT & technology hiring",
      body: "Software developers, testers, cloud, data, IT support and ITES roles, from freshers to tech leads.",
      icon: "M3 5h18v11H3zM8 21h8M12 16v5",
    },
    {
      title: "Manufacturing & engineering hiring",
      body: "CNC and VMC operators, setters, maintenance, quality, production and design engineers for plants and workshops.",
      icon: "M3 21h18M5 21V9l5 3V9l5 3V5l4 2v14",
    },
    {
      title: "Corporate & business roles",
      body: "Sales, HR, accounts, operations, customer support and admin roles that keep a growing business running.",
      icon: "M4 7h16v13H4zM9 7V4h6v3M4 12h16",
    },
    {
      title: "Campus hiring",
      body: "Connecting employers with engineering, arts & science, polytechnic and ITI colleges for fresher drives.",
      icon: "M3 9l9-5 9 5-9 5zM7 11v5c3 2 7 2 10 0v-5",
    },
  ];

  const steps = [
    ["Understand the need", "We start with the role, the skills, the tools or machines, and the work mode or shift you actually need — not just a job title."],
    ["Find the right people", "We search our candidate pool and network, and screen for the skills and experience the role requires."],
    ["Shortlist and interview", "You see a focused shortlist and schedule interviews directly on the portal."],
    ["Join and follow up", "We stay in touch with both sides until the candidate has joined and settled in."],
  ];

  const milestones = [
    ["Launched the CoreTech Talents career portal", "Candidates and recruiters can now meet, apply and hire in one place."],
    ["Free resume builder", "Any job seeker can build and download a professional resume at no cost."],
    ["Campus exploration", "Recruiters can search colleges across Tamil Nadu by location, domain and course."],
    ["Interview scheduling", "Recruiters can schedule interviews with shortlisted candidates from the portal."],
  ];

  const founderParagraphs = [
    "The founder learned exactly what makes hiring work — and what holds businesses and candidates back. That depth of experience isn't just a line on a resume; it's the foundation this entire platform is built on.",
    "A constant drive to evolve and do better led him to build CoreTech Talents' own recruitment portal — a platform designed to ease the job search for candidates and simplify hiring for recruiters. Where traditional recruitment often felt slow and disconnected, he saw an opportunity to make it faster, fairer and more human.",
    "Hard work, consistency and a refusal to settle for 'good enough' define how he operates. Every improvement to this platform comes from the same mindset: show up, solve real problems and keep pushing forward.",
    "This platform is more than a business — it's a personal commitment to improving the job market so that everyone gets an equal opportunity. By closing the gap between skilled talent and the companies that need them, he hopes this initiative plays its part in building a stronger, more connected job market for the country.",
  ];

  return (
    <div className="ca-page ab-page ab-dark" id="about-section">
      <header className="ca-banner">
        <div className="ca-orb ca-orb-1" aria-hidden="true" />
        <div className="ca-orb ca-orb-2" aria-hidden="true" />
        <div className="ca-banner-inner">
        <p className="ca-eyebrow">About us</p>
        <h1>Connecting skilled people with the companies <span>that need them.</span></h1>
        <p className="ca-lead">
          CoreTech Talents is a recruitment and staffing company based in Hosur, Tamil Nadu. We hire for IT and non-IT roles
          across India: software and technology, engineering and manufacturing, and business functions such as sales, HR,
          finance and operations. As a lean, founder-led team, we work closely with every client — moving fast without
          compromising on candidate quality.
        </p>
        </div>
      </header>

      <nav className="ca-nav" aria-label="About page sections">
        {ABOUT_SECTIONS.map(([id, label]) => (
          <button key={id} type="button" className={active === id ? "on" : ""} aria-current={active === id ? "true" : undefined} onClick={() => jump(id)}>
            {label}
          </button>
        ))}
      </nav>

      <section id="about-what" className="ab-section">
        <h2>What we do</h2>
        <div className="ab-cards ab-cards-4">
          {services.map((sv) => (
            <article key={sv.title} className="ab-card ca-reveal">
              <div className="ab-icon" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={sv.icon} /></svg>
              </div>
              <h3>{sv.title}</h3>
              <p>{sv.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="about-vision" className="ab-section">
        <h2>Vision & mission</h2>
        <div className="ab-vm">
          <article className="ab-vm-card ab-vm-dark ca-reveal">
            <p className="ab-eyebrow">Our vision</p>
            <p className="ab-vm-text">
              To become the staffing partner of choice for businesses across India — from IT and technology companies to
              manufacturing plants and growing corporates — known for talent pipelines that are fast, reliable and built on genuine relationships with candidates and training
              communities, not one-off transactions.
            </p>
          </article>
          <article className="ab-vm-card ca-reveal">
            <p className="ab-eyebrow">Our mission</p>
            <p className="ab-vm-text">
              To bridge the gap between skilled talent and growing businesses by delivering fast, precise and dependable
              recruitment — combining industry expertise with a personal, relationship-driven approach that benefits both
              clients and candidates.
            </p>
          </article>
        </div>
      </section>

      <section id="about-how" className="ab-section">
        <h2>How we work</h2>
        <ol className="ab-steps">
          {steps.map(([t, d], i) => (
            <li key={t}>
              <span className="ab-step-num" aria-hidden="true">{i + 1}</span>
              <div>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="about-founder" className="ab-section">
        <h2>Meet the founder</h2>
        <div className="ab-founder ca-reveal">
          <div className="ab-founder-photo" data-picture-slot="founder">
            <img src={logo} alt="" className="ab-founder-mark" />
          </div>
          <div className="ab-founder-text">
            <blockquote>“Show up, solve real problems and keep pushing forward.”</blockquote>
            {founderParagraphs.map((para) => <p key={para.slice(0, 24)}>{para}</p>)}
          </div>
        </div>
      </section>

      <section id="about-milestones" className="ab-section">
        <h2>Milestones</h2>
        <ul className="ab-timeline">
          {milestones.map(([t, d]) => (
            <li key={t}>
              <span className="ab-dot" aria-hidden="true" />
              <div>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="ab-cta ca-reveal">
        <div>
          <h2>Let's work together</h2>
          <p>Hiring, or looking for your next role? Write to us and we'll get back to you.</p>
        </div>
        <a className="ab-cta-btn" href="mailto:info@coretechtalents.com">info@coretechtalents.com</a>
      </section>
    </div>
  );
}

// ================= SERVICES PAGE =================
function ResumeConsentModal({ onConfirm, onCancel }) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
      onClick={onCancel}
    >
      <div className="form-card" style={{ maxWidth: 420, width: "90%" }} onClick={(e) => e.stopPropagation()}>
        <h2>Leaving to Resume Builder</h2>
        <p className="card-meta" style={{ marginTop: "0.75rem" }}>
          This will open our Resume Building tool in a new tab. Do you want to continue?
        </p>
        <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.25rem" }}>
          <button className="btn-primary" onClick={onConfirm}>Yes, continue</button>
          <button onClick={onCancel}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

function SvIcon({ d, size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const SV_SERVICES = [
  {
    id: "tech",
    name: "Tech & non-tech hiring",
    tagline: "Permanent placements across technical and non-technical roles.",
    tag: "For employers",
    icon: "M4 7h16v13H4zM9 7V4h6v3M4 12h16",
  },
  {
    id: "rpo",
    name: "Coretech Expert Solutions",
    tagline: "A dedicated recruitment expert working in-office with your team.",
    tag: "For employers",
    icon: "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c0-3 3-5 6-5s6 2 6 5M14 15c3 0 8 1 8 5",
  },
  {
    id: "campus",
    name: "Campus exploration",
    tagline: "Reach fresh graduates through structured campus drives.",
    tag: "Recruiters only",
    icon: "M3 9l9-5 9 5-9 5zM7 11v5c3 2 7 2 10 0v-5",
  },
  {
    id: "resume",
    name: "Free resume builder",
    tagline: "Build a professional resume with a live preview. No sign-up needed.",
    tag: "Free",
    icon: "M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM14 2v6h6M8 13h8M8 17h6",
  },
  {
    id: "minis",
    name: "Coretech Minis",
    tagline: "Short job videos: swipe through new openings and apply in one tap.",
    tag: "Free",
    icon: "M4 4h16v16H4zM10 9l5 3-5 3z",
  },
  {
    id: "verify",
    name: "Verify your offer letter",
    tagline: "Got an offer letter or LOI? Check it's genuine before you resign or pay anyone.",
    tag: "Free",
    icon: "M12 3 4 6v6c0 5 3.4 8.3 8 9 4.6-.7 8-4 8-9V6l-8-3zM9 12l2 2 4-4",
  },
];

function ServicesPage({ onCampusExploration, onHire }) {
  const [index, setIndex] = useState(0);
  const [showResumeConsent, setShowResumeConsent] = useState(false);
  const [, setTick] = useState(0);
  const dragRef = useState({ current: { active: false, startX: 0, dx: 0, moved: false } })[0];
  const [cardW, setCardW] = useState(320);
  const stageRef = useState({ current: null })[0];
  const n = SV_SERVICES.length;

  useRevealOnScroll([index]);

  useEffect(() => {
    function measure() {
      const el = stageRef.current && stageRef.current.querySelector(".sv-card");
      if (el) setCardW(el.getBoundingClientRect().width || 320);
    }
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [stageRef]);

  function handleResumeConfirm() {
    setShowResumeConsent(false);
    window.open("/services/resume-building", "_blank", "noopener,noreferrer");
  }

  function go(next) { setIndex(((next % n) + n) % n); }
  function showDetail() { document.getElementById("sv-detail")?.scrollIntoView({ behavior: "smooth", block: "start" }); }

  function onPointerDown(e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    dragRef.current = { active: true, startX: e.clientX, dx: 0, moved: false };
    setTick((t) => t + 1);
  }
  function onPointerMove(e) {
    const d = dragRef.current;
    if (!d.active) return;
    d.dx = e.clientX - d.startX;
    if (Math.abs(d.dx) > 6) d.moved = true;
    setTick((t) => t + 1);
  }
  function endDrag() {
    const d = dragRef.current;
    if (!d.active) return;
    const steps = Math.abs(d.dx) > cardW * 0.15 ? -Math.sign(d.dx) * Math.max(1, Math.round(Math.abs(d.dx) / (cardW * 0.8))) : 0;
    d.active = false;
    d.dx = 0;
    if (steps) go(index + steps);
    setTick((t) => t + 1);
  }
  function onCardClick(i) {
    if (dragRef.current.moved) { dragRef.current.moved = false; return; }
    if (i !== index) go(i); else showDetail();
  }
  function onKeyDown(e) {
    if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1); }
    if (e.key === "Enter") { e.preventDefault(); showDetail(); }
  }

  const roles = [
    { label: "IT", desc: "Software, infrastructure and IT services", icon: "M3 5h18v11H3zM8 21h8M12 16v5" },
    { label: "ITES", desc: "Support, BPO and IT-enabled services", icon: "M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H4zM17 14h3v5h-3z" },
    { label: "Manufacturing", desc: "Production, plant and shop-floor roles", icon: "M3 21h18M5 21V9l5 3V9l5 3V5l4 2v14" },
    { label: "Aerospace", desc: "Aviation and aerospace engineering", icon: "M2 16l20-8-6 12-3-5zM13 15l-2 5" },
    { label: "Automobile", desc: "Automotive engineering and production", icon: "M5 16h14l-1.5-5h-11zM7 16v3M17 16v3M6.5 11l1.5-4h8l1.5 4" },
    { label: "Leadership", desc: "Senior, managerial and leadership hires", icon: "M12 3l2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8z" },
  ];

  const pipelineStages = [
    ["Applied", "Candidate applies through the portal"],
    ["Shortlisted", "Skills matched against the role"],
    ["Interview", "Recruiter moves the candidate forward"],
    ["Offer", "Offer extended to the candidate"],
    ["Hired", "Placement confirmed"],
  ];

  const rpoSteps = [
    ["Share your need", "Tell us the roles and volume you're hiring for."],
    ["Expert deployed", "A dedicated recruiter joins your team in-office."],
    ["End-to-end hiring", "Sourcing through to offer, fully managed for you."],
    ["Ongoing support", "Support continues as your hiring needs grow."],
  ];

  const d = dragRef.current;
  const shift = d.active ? d.dx / (cardW * 0.8) : 0;
  const active = SV_SERVICES[index];

  return (
    <div className="ca-page sv-page" id="services-section">
      <header className="ca-banner">
        <div className="ca-orb ca-orb-1" aria-hidden="true" />
        <div className="ca-orb ca-orb-2" aria-hidden="true" />
        <div className="ca-banner-inner">
          <p className="ca-eyebrow">Our services</p>
          <h1>Everything you need to hire, <span>in one place.</span></h1>
          <p className="ca-lead">
            From permanent placements to a dedicated in-house recruiter and campus drives — pick what fits your hiring need.
          </p>
          <div className="ca-banner-actions">
            <button type="button" className="ca-btn ca-btn-primary" onClick={() => document.getElementById("sv-explore")?.scrollIntoView({ behavior: "smooth" })}>
              Explore services
            </button>
            <a className="ca-btn ca-btn-ghost" href="mailto:info@coretechtalents.com?subject=Hiring%20enquiry">Talk to our team</a>
          </div>
          <div className="ca-banner-stats">
            <div><strong>{SV_SERVICES.length}</strong><span>services</span></div>
            <div><strong>{roles.length}</strong><span>hiring domains</span></div>
            <div><strong>5</strong><span>step tracked pipeline</span></div>
          </div>
        </div>
      </header>

      <section id="sv-explore" className="ca-section ca-section-dark">
        <div className="ca-section-head ca-reveal">
          <p className="ca-eyebrow">What we offer</p>
          <h2>Choose a service</h2>
          <p>Swipe through our services. Tap the card in the middle to see how it works.</p>
        </div>

        <div
          ref={(el) => { stageRef.current = el; }}
          className={"sv-stage" + (d.active ? " dragging" : "")}
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label="Services. Use the left and right arrow keys to browse and Enter to see details."
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          {SV_SERVICES.map((sv, i) => {
            let offset = i - index;
            if (offset > n / 2) offset -= n;
            if (offset < -n / 2) offset += n;
            const pos = offset + shift;
            const abs = Math.abs(pos);
            const hidden = abs > 2.4;
            return (
              <article
                key={sv.id}
                className={"sv-card" + (offset === 0 ? " active" : "")}
                style={{
                  transform: `translateX(calc(-50% + ${pos * 80}%)) translateZ(${-abs * 130}px) rotateY(${Math.max(-34, Math.min(34, -pos * 24))}deg) scale(${1 - Math.min(abs, 2) * 0.08})`,
                  opacity: hidden ? 0 : 1 - Math.min(abs, 2) * 0.3,
                  zIndex: 100 - Math.round(abs * 10),
                  pointerEvents: hidden ? "none" : "auto",
                }}
                onClick={() => onCardClick(i)}
                aria-hidden={offset !== 0}
              >
                <div className="sv-card-icon"><SvIcon d={sv.icon} size={28} /></div>
                <span className={"sv-card-tag" + (sv.tag === "Free" ? " free" : sv.tag === "Recruiters only" ? " lock" : "")}>{sv.tag}</span>
                <h3>{sv.name}</h3>
                <p>{sv.tagline}</p>
                <span className="ca-art-read">
                  See how it works
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg>
                </span>
              </article>
            );
          })}
        </div>

        <div className="ca-controls">
          <button type="button" className="ca-arrow" onClick={() => go(index - 1)} aria-label="Previous service">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M15 18l-6-6 6-6" /></svg>
          </button>
          <div className="ca-dots" role="tablist" aria-label="Choose a service">
            {SV_SERVICES.map((sv, i) => (
              <button key={sv.id} type="button" role="tab" aria-selected={i === index} aria-label={sv.name} className={"ca-dot" + (i === index ? " on" : "")} onClick={() => go(i)} />
            ))}
          </div>
          <button type="button" className="ca-arrow" onClick={() => go(index + 1)} aria-label="Next service">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M9 18l6-6-6-6" /></svg>
          </button>
        </div>
        <p className="ca-counter">{String(index + 1).padStart(2, "0")} / {String(n).padStart(2, "0")} · {active.name}</p>
      </section>

      <section id="sv-detail" className="ca-section ca-section-dark ca-section-dark-2 sv-detail-section">
        <div className="sv-detail" key={active.id}>
          <div className="sv-detail-head">
            <div className="sv-detail-icon"><SvIcon d={active.icon} size={26} /></div>
            <div>
              <p className="ca-eyebrow">{active.tag}</p>
              <h2>{active.name}</h2>
              <p className="sv-detail-lead">{active.tagline}</p>
            </div>
          </div>

          {active.id === "tech" && (
            <>
              <p className="sv-detail-text">
                Every candidate moves through the same tracked pipeline — the same one your recruiters see in their own dashboard.
              </p>
              <ol className="sv-pipeline">
                {pipelineStages.map(([label, desc], i) => (
                  <li key={label} style={{ animationDelay: `${i * 90}ms` }}>
                    <span className="sv-pipe-num">{String(i + 1).padStart(2, "0")}</span>
                    <strong>{label}</strong>
                    <small>{desc}</small>
                  </li>
                ))}
              </ol>
              {onHire && <button type="button" className="ca-btn ca-btn-primary" onClick={onHire}>Start hiring</button>}
            </>
          )}

          {active.id === "rpo" && (
            <>
              <p className="sv-detail-text">
                A dedicated recruitment expert works in-office with your team and manages the entire hiring process end to end —
                in-house-level support without building an internal team from scratch.
              </p>
              <ol className="sv-steps">
                {rpoSteps.map(([t, desc], i) => (
                  <li key={t} style={{ animationDelay: `${i * 90}ms` }}>
                    <span>{i + 1}</span>
                    <strong>{t}</strong>
                    <small>{desc}</small>
                  </li>
                ))}
              </ol>
              <a className="ca-btn ca-btn-primary" href="mailto:info@coretechtalents.com?subject=Coretech%20Expert%20Solutions%20enquiry">Ask about Expert Solutions</a>
            </>
          )}

          {active.id === "campus" && (
            <div className="sv-locked">
              <div className="sv-locked-icon"><SvIcon d="M6 10V8a6 6 0 0 1 12 0v2M5 10h14v11H5zM12 14v3" size={26} /></div>
              <div>
                <h3>Available to recruiter accounts</h3>
                <p>
                  Register a campus hiring requirement or browse partner colleges across Tamil Nadu by city, domain and course.
                  Log in as a recruiter to get started.
                </p>
                <button type="button" className="ca-btn ca-btn-primary" onClick={onCampusExploration}>Log in as a recruiter</button>
              </div>
            </div>
          )}

          {active.id === "resume" && (
            <div className="sv-resume">
              <ul>
                <li>Guided, professional templates</li>
                <li>Live preview as you type</li>
                <li>Download as a PDF when you're done</li>
                <li>No sign-up needed to try it</li>
              </ul>
              <button type="button" className="ca-btn ca-btn-primary" onClick={() => setShowResumeConsent(true)}>Open the resume builder</button>
            </div>
          )}

          {active.id === "minis" && (
            <div className="sv-resume">
              <ul>
                <li>New jobs as short videos, also posted on our YouTube channel</li>
                <li>Plus quick tips on resumes and interviews</li>
                <li>On a job video, tap "Apply free" to open the job</li>
              </ul>
              <div className="sv-minis-embed"><CoretechMinis /></div>
            </div>
          )}

          {active.id === "verify" && (
            <div className="sv-resume sv-verify">
              <ul>
                <li>Every offer letter and Letter of Intent sent through CoreTech Talents has a Verification ID at the bottom</li>
                <li>Type it below to see the company, role and whether the letter is still valid</li>
                <li>Not found? The letter may be fake. Never pay money or share OTPs for a job</li>
              </ul>
              <VerifyLetterBox apiBase={API_BASE} />
            </div>
          )}
        </div>
      </section>

      <section className="ca-section ca-section-dark sv-roles-section">
        <div className="ca-section-head ca-reveal">
          <p className="ca-eyebrow">Domains</p>
          <h2>Roles we hire for</h2>
          <p>Across every domain, from entry level to leadership.</p>
        </div>
        <div className="sv-roles">
          {roles.map((r, i) => (
            <div key={r.label} className="sv-role ca-reveal" style={{ transitionDelay: `${i * 70}ms` }}>
              <div className="sv-role-icon"><SvIcon d={r.icon} size={22} /></div>
              <h3>{r.label}</h3>
              <p>{r.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="ca-final ca-reveal">
        <h2>Ready to hire?</h2>
        <p>Tell us what you need, or post your first job today.</p>
        <div className="sv-final-actions">
          {onHire && <button type="button" className="ca-btn ca-btn-primary" onClick={onHire}>Post a job</button>}
          <a className="ca-btn ca-btn-ghost" href="mailto:info@coretechtalents.com?subject=Hiring%20enquiry">Email info@coretechtalents.com</a>
        </div>
      </section>

      {showResumeConsent && (
        <ResumeConsentModal onConfirm={handleResumeConfirm} onCancel={() => setShowResumeConsent(false)} />
      )}
    </div>
  );
}

function IntroVideo({ onFinish }) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "#000",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 10000,
      }}
    >
      <video
        src={introVideo}
        autoPlay
        muted
        playsInline
        onEnded={onFinish}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
    </div>
  );
}

function SplashScreen() {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "#1B1A24",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
      }}
    >
      <img
        src={logo}
        alt="Coretech Talents"
        style={{ width: 100, height: 100, marginBottom: "1rem", animation: "pulse 1.2s ease-in-out infinite" }}
      />
      <h1 style={{ color: "#B9B0FF", fontSize: "1.5rem", letterSpacing: "0.05em" }}>Coretech Talents</h1>
      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.1); opacity: 0.7; }
        }
      `}</style>
    </div>
  );
}

function Hero({ onOpenPortal, onAbout, onServices, onNewsletter, onHome }) {
  const [menuOpen, setMenuOpen] = useState(false);

  function go(fn) {
    setMenuOpen(false);
    fn();
  }

  const links = [
    ["Home", onHome],
    ["About", onAbout],
    ["Services", onServices],
    ["Career Advancement", onNewsletter],
  ];

  return (
    <header className="site-nav">
      <div className="site-nav-inner">
        <div className="brand site-brand" onClick={onHome} style={{ cursor: "pointer" }}>
          <img src={logo} alt="Coretech Talents" className="brand-mark" />
          <div className="brand-name">CoreTech Talents</div>
        </div>

        <nav className="site-links" aria-label="Main menu">
          {links.map(([label, fn]) => (
            <button key={label} onClick={fn}>{label}</button>
          ))}
        </nav>

        <div className="site-cta">
          <span className="site-lang"><LanguagePicker /></span>
          <button className="site-login" onClick={onOpenPortal}>Log in / Sign up</button>
          <button
            className="site-burger"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {menuOpen ? <path d="M6 6l12 12M6 18 18 6" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="site-mobile-menu" aria-label="Main menu">
          {links.map(([label, fn]) => (
            <button key={label} onClick={() => go(fn)}>{label}</button>
          ))}
          <button className="site-mobile-cta" onClick={() => go(onOpenPortal)}>Log in / Sign up</button>
          <div style={{ padding: "8px 0" }}><LanguagePicker up /></div>
        </nav>
      )}
    </header>
  );
}

function LandingIntro({ onCandidate, onRecruiter }) {
  return (
    <section className="lp-intro">
      <div className="lp-intro-inner">
        <div className="lp-intro-copy">
          <p className="lp-eyebrow">Recruitment &amp; staffing · Hosur, Tamil Nadu</p>
          <h1>Hire skilled talent. Find your next job.</h1>
          <p className="lp-lead">
            CoreTech Talents connects candidates with IT and non-IT employers across India — from software and engineering to manufacturing, sales and office roles.
          </p>
          <div className="lp-actions">
            <button className="lp-btn lp-btn-primary" onClick={onCandidate}>Find a job</button>
            <button className="lp-btn lp-btn-ghost" onClick={onRecruiter}>Hire talent</button>
          </div>
        </div>
        <div className="lp-intro-cards">
          <div className="lp-card">
            <p className="lp-card-eyebrow">For candidates</p>
            <h2>Get matched to real openings</h2>
            <ul>
              <li>Free profile and resume builder</li>
              <li>Jobs matched to your skills</li>
              <li>Track every application</li>
            </ul>
          </div>
          <div className="lp-card lp-card-dark">
            <p className="lp-card-eyebrow">For recruiters</p>
            <h2>Hire from one dashboard</h2>
            <ul>
              <li>Search verified candidates</li>
              <li>Move applicants through your pipeline</li>
              <li>Plan campus drives</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

// ================= HOME SECTION (candidate-focused, live data) =================
function HomeSection({ onLogin, compact = false, onContact }) {
  const [jobs, setJobs] = useState([]);
  const [jobCount, setJobCount] = useState(null);
  const [companyCount, setCompanyCount] = useState(null);
  const [loading, setLoading] = useState(true);
  useRevealOnScroll([loading]);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await fetch(`${API_BASE}/jobs/`);
        if (!res.ok) throw new Error("Failed to fetch jobs");
        const data = await res.json();

        const list = Array.isArray(data) ? data : Array.isArray(data.jobs) ? data.jobs : [];
        const activeJobs = list.filter((job) => !job.status || job.status.toLowerCase() === "active");

        setJobs(activeJobs);
        setJobCount(activeJobs.length);

        const uniqueCompanies = new Set(
          activeJobs.map((job) => job.company_name).filter((c) => c && c.trim() !== "")
        );
        setCompanyCount(uniqueCompanies.size);
      } catch (error) {
        console.error("Error loading jobs:", error);
        setJobs([]);
        setJobCount(null);
        setCompanyCount(null);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  function companyInitials(name) {
    if (!name) return "?";
    return name.trim().slice(0, 2).toUpperCase();
  }

  return (
    <div className={"ch-wrap" + (compact ? " ch-compact home-dark" : "")}>
      {/* ---- hero ---- */}
      {!compact && (
      <div className="ch-hero">
        <div className="ch-hero-inner">
          <div className="ch-eyebrow">For job seekers</div>
          <h1 className="ch-title">Everything you need to land your next job — free.</h1>
          <p className="ch-sub">
            Build a profile, get matched to real openings, sharpen your interview skills, and get
            expert career advice — all in one place, at no cost.
          </p>
          <button className="ch-hero-btn" onClick={onLogin}>Create your free profile</button>
          <p className="ch-hero-note">No cost, ever, for candidates.</p>
        </div>
      </div>
      )}

      {/* ---- live stats ---- */}

      <div className="ch-stats ca-reveal">
        <div className="ch-stat">
          <div className="ch-stat-num">{loading ? "—" : jobCount ?? "—"}</div>
          <div className="ch-stat-label">Job openings</div>
        </div>
        <div className="ch-stat">
          <div className="ch-stat-num">{loading ? "—" : companyCount ?? "—"}</div>
          <div className="ch-stat-label">Companies hiring</div>
        </div>
      </div>

      {/* ---- live job openings ---- */}
      <div className="ch-section">
        <div className="ch-section-head ca-reveal">
          <div className="ch-section-eyebrow">Open roles right now</div>
          <h2>Live openings on the portal</h2>
          <p>Sign in to view full details and apply — it takes less than a minute.</p>
        </div>

        <div className="ch-jobs">
          {loading && <div className="ch-empty">Loading jobs…</div>}
          {!loading && jobs.length === 0 && <div className="ch-empty">No openings live right now — check back soon.</div>}
          {!loading &&
            jobs.slice(0, 5).map((job) => (
              <div key={job.id} className="ch-job" onClick={onLogin}>
                <div className="ch-job-badge">{companyInitials(job.company_name || "C")}</div>
                <div className="ch-job-info">
                  <p className="ch-job-title">{job.title}</p>
                  <p className="ch-job-meta">{[job.company_name, job.location].filter(Boolean).join(" · ")}</p>
                </div>
                <span className="ch-job-cta">Sign in to apply →</span>
              </div>
            ))}
        </div>

        <div className="ch-jobs-footer">
          <button onClick={onLogin}>View all openings</button>
        </div>
      </div>

      {/* ---- feature grid ---- */}
      <div className="ch-section">
        <div className="ch-section-head ca-reveal">
          <div className="ch-section-eyebrow">What you get</div>
          <h2>Everything you need, free</h2>
          <p>No hidden fees for candidates — ever.</p>
        </div>

        <div className="ch-features">
          <div className="ch-feature ca-reveal" onClick={onLogin}>
            <div className="ch-feature-top">
              <div className="ch-feature-icon" style={{ background: "#ECEAFD", color: "#2E2A66" }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" />
                </svg>
              </div>
              <span className="ch-feature-badge">FREE</span>
            </div>
            <h3>Free candidate profile</h3>
            <p>Build your profile once and get automatically matched to relevant openings as they go live.</p>
            <span className="ch-feature-link">Create your profile →</span>
          </div>

          <Link to="/services/resume-building" target="_blank" className="ch-feature ca-reveal" style={{ textDecoration: "none", color: "inherit" }}>
            <div className="ch-feature-top">
              <div className="ch-feature-icon" style={{ background: "#FDECD8", color: "#8A4B0C" }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <rect x="4" y="3" width="16" height="18" rx="2" /><line x1="8" y1="8" x2="16" y2="8" /><line x1="8" y1="12" x2="16" y2="12" /><line x1="8" y1="16" x2="12" y2="16" />
                </svg>
              </div>
              <span className="ch-feature-badge">FREE</span>
            </div>
            <h3>Resume builder</h3>
            <p>Build a professional resume with guided templates and a live preview — no signup needed to try it.</p>
            <span className="ch-feature-link">Build your resume →</span>
          </Link>

          <div className="ch-feature ca-reveal" onClick={onLogin}>
            <div className="ch-feature-top">
              <div className="ch-feature-icon" style={{ background: "#E1F5EE", color: "#0F6E56" }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <circle cx="12" cy="12" r="9" /><path d="M10 9l5 3-5 3V9Z" fill="currentColor" stroke="none" />
                </svg>
              </div>
              <span className="ch-feature-badge">FREE</span>
            </div>
            <h3>Coretech Minis</h3>
            <p>Quick videos on resume mistakes, interview prep, and what recruiters actually look for.</p>
            <span className="ch-feature-link">Watch the tips →</span>
          </div>

          <div className="ch-feature ca-reveal" onClick={onLogin}>
            <div className="ch-feature-top">
              <div className="ch-feature-icon" style={{ background: "#FBEAF0", color: "#993556" }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <rect x="3" y="4" width="18" height="17" rx="2" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="16" y1="2" x2="16" y2="6" />
                </svg>
              </div>
              <span className="ch-feature-badge">FREE</span>
            </div>
            <h3>Career counselling</h3>
            <p>Book a 1:1 session with our team for resume review, interview prep, or career-direction advice.</p>
            <span className="ch-feature-link">Book a session →</span>
          </div>
        </div>
      </div>

      {/* ---- why us ---- */}
      <div className="ch-section">
        <div className="ch-why">
          <div className="ch-why-item ca-reveal">
            <div className="ch-why-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M20 6 9 17l-5-5" /></svg>
            </div>
            <h4>Verified companies only</h4>
            <p>Every recruiter account is manually approved before they can post a role.</p>
          </div>
          <div className="ch-why-item ca-reveal">
            <div className="ch-why-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 3" /></svg>
            </div>
            <h4>Fast matching</h4>
            <p>Your profile is matched against openings automatically — no endless scrolling.</p>
          </div>
          <div className="ch-why-item ca-reveal">
            <div className="ch-why-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 2 3 7v6c0 5 4 9 9 9s9-4 9-9V7l-9-5Z" /></svg>
            </div>
            <h4>Always free for candidates</h4>
            <p>Profile, applications, resume builder, and counselling — no cost, ever.</p>
          </div>
        </div>
      </div>

      {/* ---- final CTA ---- */}
      <div className="ch-final ca-reveal">
        <h2>Your next opportunity is one profile away.</h2>
        <p>Join in under a minute — no fees, no catch.</p>
        <div className="ch-final-actions">
          <button onClick={onLogin}>Create your free profile</button>
          {onContact && <button className="ch-final-ghost" onClick={onContact}>Contact us</button>}
        </div>
      </div>

      {/* ---- footer ---- */}
      <div className="ch-footer">
        <ReferFriend />
        <p style={{ marginTop: "1.5rem" }}>© {new Date().getFullYear()} Coretech Talents. All rights reserved.</p>
        <p className="ch-footer-links">
          <Link to="/privacy-policy">Privacy Policy</Link>
          {" · "}
          <Link to="/terms-of-service">Terms of Service</Link>
          {" · "}
          <Link to="/disclaimer">Disclaimer</Link>
        </p>
      </div>

      <style>{`
        .ch-wrap { max-width: 1000px; margin: 0 auto; font-family: 'Inter', sans-serif; }

        .ch-hero { background: linear-gradient(160deg, #17153B 0%, #2E2A66 100%); padding: 3.25rem 2rem 4.5rem; border-radius: 20px; }
        .ch-hero-inner { max-width: 560px; margin: 0 auto; text-align: center; }
        .ch-eyebrow { font-size: 12px; font-weight: 600; letter-spacing: 0.08em; color: #A99FEF; text-transform: uppercase; margin-bottom: 0.75rem; }
        .ch-title { font-family: 'Manrope', sans-serif; font-weight: 800; font-size: clamp(1.9rem, 3.4vw, 2.5rem); color: #fff; margin: 0 0 0.85rem; line-height: 1.22; }
        .ch-sub { font-size: 15px; color: #BFB9EC; margin: 0 auto 1.75rem; max-width: 480px; line-height: 1.6; }
        .ch-hero-btn { background: #fff; color: #17153B; border: none; border-radius: 10px; padding: 13px 26px; font-size: 14.5px; font-weight: 700; cursor: pointer; }
        .ch-hero-note { font-size: 12px; color: #A99FEF; margin-top: 0.75rem; }

        .ch-stats { background: #fff; border-radius: 14px; box-shadow: 0 8px 24px rgba(14,42,99,0.08); display: flex; margin: -2.75rem auto 3rem; max-width: 500px; overflow: hidden; }
        .ch-compact .ch-stats { margin: 2rem auto 2.5rem; }
        .ch-stat { flex: 1; text-align: center; padding: 1.1rem 0.5rem; }
        .ch-stat + .ch-stat { border-left: 1px solid #EFEEF9; }
        .ch-stat-num { font-family: 'Manrope', sans-serif; font-weight: 800; font-size: 1.5rem; color: #17153B; }
        .ch-stat-label { font-size: 11.5px; color: #6E6B88; text-transform: uppercase; letter-spacing: 0.04em; margin-top: 2px; }

        .ch-section { margin-bottom: 3rem; padding: 0 0.5rem; }
        .ch-section-head { text-align: center; max-width: 520px; margin: 0 auto 1.5rem; }
        .ch-section-eyebrow { font-size: 11.5px; font-weight: 700; letter-spacing: 0.08em; color: #5B4BDB; text-transform: uppercase; margin-bottom: 0.5rem; }
        .ch-section-head h2 { font-family: 'Manrope', sans-serif; font-size: 1.35rem; font-weight: 800; color: #1B1A24; margin: 0 0 0.5rem; }
        .ch-section-head p { font-size: 13.5px; color: #6E6B88; margin: 0; line-height: 1.5; }

        .ch-jobs { display: flex; flex-direction: column; gap: 10px; }
        .ch-job { background: #fff; border: 1px solid #E8E6F7; border-radius: 12px; padding: 1rem 1.15rem; display: flex; align-items: center; gap: 14px; cursor: pointer; }
        .ch-job:hover { border-color: #C9C4EF; }
        .ch-job-badge { width: 42px; height: 42px; border-radius: 10px; background: #ECEAFD; color: #2E2A66; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 15px; flex-shrink: 0; }
        .ch-job-info { flex: 1; min-width: 0; }
        .ch-job-title { font-size: 14.5px; font-weight: 700; color: #19143D; margin: 0 0 2px; }
        .ch-job-meta { font-size: 12.5px; color: #7E7A9C; margin: 0; }
        .ch-job-cta { font-size: 12px; font-weight: 700; color: #5B4BDB; white-space: nowrap; }
        .ch-empty { text-align: center; padding: 2rem; color: #8E8AAC; font-size: 13.5px; }
        .ch-jobs-footer { text-align: center; margin-top: 1rem; }
        .ch-jobs-footer button { background: #fff; border: 1px solid #C9C4EF; color: #5B4BDB; border-radius: 8px; padding: 9px 18px; font-size: 13px; font-weight: 700; cursor: pointer; }

        .ch-features { display: grid; grid-template-columns: 1fr 1fr; gap: 1.1rem; }
        .ch-feature { background: #fff; border: 1px solid #E8E6F7; border-radius: 16px; padding: 1.5rem; cursor: pointer; display: block; }
        .ch-feature:hover { border-color: #C9C4EF; }
        .ch-feature-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.9rem; }
        .ch-feature-icon { width: 42px; height: 42px; border-radius: 11px; display: flex; align-items: center; justify-content: center; }
        .ch-feature-badge { font-size: 10.5px; font-weight: 700; color: #0F6E56; background: #E1F5EE; border-radius: 999px; padding: 3px 9px; letter-spacing: 0.03em; }
        .ch-feature h3 { font-family: 'Manrope', sans-serif; font-size: 1.02rem; font-weight: 700; color: #1B1A24; margin: 0 0 0.4rem; }
        .ch-feature p { font-size: 13px; color: #6E6B88; margin: 0 0 0.9rem; line-height: 1.55; }
        .ch-feature-link { font-size: 12.5px; font-weight: 700; color: #5B4BDB; }

        .ch-why { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }
        .ch-why-item { text-align: center; padding: 0.5rem; }
        .ch-why-icon { width: 44px; height: 44px; border-radius: 12px; background: #F5F4FC; color: #5B4BDB; display: flex; align-items: center; justify-content: center; margin: 0 auto 0.75rem; }
        .ch-why-item h4 { font-size: 13.5px; font-weight: 700; color: #19143D; margin: 0 0 0.3rem; }
        .ch-why-item p { font-size: 12px; color: #7E7A9C; margin: 0; line-height: 1.5; }

        .ch-final { background: #17153B; border-radius: 20px; padding: 2.5rem; text-align: center; }
        .ch-final h2 { font-family: 'Manrope', sans-serif; font-size: 1.35rem; font-weight: 800; color: #fff; margin: 0 0 0.6rem; }
        .ch-final p { font-size: 13.5px; color: #BFB9EC; margin: 0 0 1.35rem; }
        .ch-final button { background: #fff; color: #17153B; border: none; border-radius: 10px; padding: 12px 26px; font-size: 14px; font-weight: 700; cursor: pointer; }

        .ch-footer { text-align: center; margin-top: 2.5rem; padding-top: 1.5rem; border-top: 1px solid #E3E1F5; }
        .ch-footer p { font-size: 12.5px; color: #8E8AAC; margin: 0; }
        .ch-footer-links { margin-top: 0.5rem; }
        .ch-footer-links a { color: inherit; }

        @media (max-width: 700px) {
          .ch-features { grid-template-columns: 1fr; }
          .ch-why { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}

function CareerCounsellingForm() {
  const [form, setForm] = useState({ name: "", email: "", mobile_number: "", preferred_date: "", query: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const topics = ["Resume review", "Interview preparation", "Career change", "First job after college"];

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function pickTopic(t) {
    setForm((f) => ({ ...f, query: f.query ? (f.query.includes(t) ? f.query : `${f.query}, ${t}`) : t }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch(`${API_BASE}/contact/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          mobile_number: form.mobile_number,
          query: `[Career Counselling Session Request] Preferred date: ${form.preferred_date || "Not specified"}. Topic: ${form.query}`,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Failed to submit request");

      setSubmitted(true);
    } catch (err) {
      setError(err.message === "Failed to fetch" ? "Can't reach the server. Check your connection and try again." : err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="ca-form ca-form-done" role="status">
        <div className="ca-done-icon" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5L20 7" /></svg>
        </div>
        <h3>Request received</h3>
        <p>Thanks, {form.name.split(" ")[0]}! We'll call or email you to confirm a time for your session.</p>
      </div>
    );
  }

  const today = new Date().toISOString().slice(0, 10);

  return (
    <form className="ca-form" onSubmit={handleSubmit}>
      <h3>Book your free session</h3>
      <div className="ca-form-grid">
        <div className="field">
          <label htmlFor="cc-name">Name</label>
          <input id="cc-name" type="text" name="name" autoComplete="name" value={form.name} onChange={handleChange} required />
        </div>
        <div className="field">
          <label htmlFor="cc-mobile">Mobile number</label>
          <input id="cc-mobile" type="tel" name="mobile_number" autoComplete="tel" inputMode="numeric" value={form.mobile_number} onChange={handleChange} required />
        </div>
      </div>
      <div className="field">
        <label htmlFor="cc-email">Email</label>
        <input id="cc-email" type="email" name="email" autoComplete="email" value={form.email} onChange={handleChange} required />
      </div>
      <div className="field">
        <label htmlFor="cc-date">Preferred date (optional)</label>
        <input id="cc-date" type="date" name="preferred_date" min={today} value={form.preferred_date} onChange={handleChange} />
      </div>
      <div className="field">
        <label htmlFor="cc-query">What would you like to discuss?</label>
        <div className="ca-topic-row">
          {topics.map((t) => (
            <button type="button" key={t} className={"ca-topic" + (form.query.includes(t) ? " on" : "")} onClick={() => pickTopic(t)}>
              {t}
            </button>
          ))}
        </div>
        <textarea
          id="cc-query"
          name="query"
          rows={3}
          value={form.query}
          onChange={handleChange}
          placeholder="Pick a topic above or write your own"
          required
        />
      </div>
      {error && <p className="msg-error">{error}</p>}
      <button type="submit" className="ca-btn ca-btn-primary ca-btn-block" disabled={submitting}>
        {submitting ? "Sending..." : "Request my session"}
      </button>
    </form>
  );
}

function getYouTubeEmbedId(url) {
  if (!url) return null;
  const patterns = [
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]+)/,
    /youtu\.be\/([a-zA-Z0-9_-]+)/,
    /youtube\.com\/watch\?v=([a-zA-Z0-9_-]+)/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

const CORETECH_MINIS = [
    { title: "Job Add for chemistry graduates", tag: "Job Add", videoUrl: "https://youtube.com/shorts/lXxusAKZnsw?si=wNxstYNMLrv9ksLH" },
    { title: "Coretech Minis Logo", tag: "Logo", videoUrl: "https://youtu.be/-fFeC7GI9ec?si=RdXTqqhJEonl91Da" },
    { title: "Interview Expectations from Job Seekers", tag: "Tips to improve", videoUrl: "https://youtube.com/shorts/NVFCnJiRXHY?si=s5mg1bWypplnfYfT" },
    { title: "How to Negotiate Your Offer", tag: "Career Advice", videoUrl: null },
    { title: "Campus to Career: First Job Tips", tag: "Freshers", videoUrl: null },
    { title: "Reading a Job Description Like a Pro", tag: "Job Market", videoUrl: null },
  ];;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fn = () => setReduced(mq.matches);
    mq.addEventListener ? mq.addEventListener("change", fn) : mq.addListener(fn);
    return () => (mq.removeEventListener ? mq.removeEventListener("change", fn) : mq.removeListener(fn));
  }, []);
  return reduced;
}

function useJobMinis() {
  // Job ads the Super Admin published on Coretech Minis (each is a YouTube Short of a live job)
  const [jobMinis, setJobMinis] = useState([]);
  useEffect(() => {
    let alive = true;
    fetch(`${API_BASE}/minis`)
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => {
        if (!alive) return;
        setJobMinis((d.items || []).filter((it) => it.youtube_url).map((it) => ({
          key: it.post_id,
          title: [it.job.title, it.job.company_name].filter(Boolean).join(" · "),
          tag: "Job ad",
          videoUrl: it.youtube_url,
          jobId: it.job.id,
          meta: [it.job.location, it.job.salary].filter(Boolean).join(" · "),
        })));
      })
      .catch(() => {});
    return () => { alive = false; };
  }, []);
  return jobMinis;
}

function CoretechMinis() {
  const jobMinis = useJobMinis();
  const minis = useMemo(() => [...jobMinis, ...CORETECH_MINIS], [jobMinis]);
  const AUTO_MS = 5000;
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(null);
  const [hovered, setHovered] = useState(false);
  const [drag, setDrag] = useState({ active: false, startX: 0, dx: 0, moved: false });
  const [cardW, setCardW] = useState(260);
  const stageRef = useState({ current: null })[0];

  useEffect(() => {
    function measure() {
      const el = stageRef.current && stageRef.current.querySelector(".ca-mini");
      if (el) setCardW(el.getBoundingClientRect().width || 260);
    }
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [stageRef]);

  const autoOn = !reduced && !hovered && playing === null && !drag.active;
  useEffect(() => {
    if (!autoOn) return undefined;
    const t = setTimeout(() => setIndex((i) => (i + 1) % minis.length), AUTO_MS);
    return () => clearTimeout(t);
  }, [autoOn, index, minis.length]);

  function go(next) {
    const n = (next + minis.length) % minis.length;
    setIndex(n);
    setPlaying(null);
  }

  const dragRef = useState({ current: { active: false, startX: 0, dx: 0, moved: false } })[0];

  function onPointerDown(e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (e.target.closest && e.target.closest("iframe")) return;
    dragRef.current = { active: true, startX: e.clientX, dx: 0, moved: false };
    setDrag({ ...dragRef.current });
  }
  function onPointerMove(e) {
    const d = dragRef.current;
    if (!d.active) return;
    d.dx = e.clientX - d.startX;
    if (Math.abs(d.dx) > 6) d.moved = true;
    setDrag({ ...d });
  }
  function endDrag() {
    const d = dragRef.current;
    if (!d.active) return;
    const steps = Math.abs(d.dx) > cardW * 0.18 ? -Math.sign(d.dx) * Math.max(1, Math.round(Math.abs(d.dx) / (cardW * 0.75))) : 0;
    d.active = false;
    d.dx = 0;
    if (steps) go(index + steps);
    setDrag({ ...d });
  }

  function onCardClick(i, m) {
    if (dragRef.current.moved) { dragRef.current.moved = false; return; }
    if (i !== index) { go(i); return; }
    if (m.videoUrl) setPlaying(i);
  }

  function onKeyDown(e) {
    if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1); }
    if ((e.key === "Enter" || e.key === " ") && minis[index].videoUrl && playing === null) { e.preventDefault(); setPlaying(index); }
  }

  const dragShift = drag.active ? drag.dx / (cardW * 0.75) : 0;
  const active = minis[index];
  const n = minis.length;

  return (
    <div className="ca-minis" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <div
        ref={(el) => { stageRef.current = el; }}
        className={"ca-stage" + (drag.active ? " dragging" : "")}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Coretech Minis videos. Use the left and right arrow keys to browse."
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {minis.map((m, i) => {
          let offset = i - index;
          if (offset > n / 2) offset -= n;
          if (offset < -n / 2) offset += n;
          const pos = offset + dragShift;
          const abs = Math.abs(pos);
          const hidden = abs > 2.6;
          const id = getYouTubeEmbedId(m.videoUrl);
          const isActive = offset === 0;
          const style = {
            transform: `translateX(calc(-50% + ${pos * 72}%)) translateZ(${-abs * 140}px) rotateY(${Math.max(-40, Math.min(40, -pos * 32))}deg) scale(${1 - Math.min(abs, 2) * 0.08})`,
            opacity: hidden ? 0 : 1 - Math.min(abs, 2) * 0.28,
            zIndex: 100 - Math.round(abs * 10),
            pointerEvents: hidden ? "none" : "auto",
          };
          return (
            <div
              key={m.key || m.title}
              className={"ca-mini" + (isActive ? " active" : "")}
              style={style}
              onClick={() => onCardClick(i, m)}
              aria-hidden={!isActive}
            >
              <div className="ca-mini-frame">
                {playing === i && id ? (
                  <iframe
                    src={`https://www.youtube.com/embed/${id}?autoplay=1&playsinline=1&rel=0&modestbranding=1`}
                    title={m.title}
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <>
                    {id ? (
                      <img className="ca-mini-thumb" src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" draggable={false} loading="lazy" onError={(e) => { e.currentTarget.style.display = "none"; }} />
                    ) : (
                      <div className="ca-mini-soon-bg" aria-hidden="true" />
                    )}
                    <div className="ca-mini-shade" />
                    <span className="ca-mini-tag">{m.tag}</span>
                    {m.videoUrl ? (
                      <span className="ca-play" aria-hidden="true">
                        <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
                      </span>
                    ) : (
                      <span className="ca-soon">Coming soon</span>
                    )}
                    <p className="ca-mini-title">{m.title}</p>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="ca-caption" aria-live="polite">
        <div className="ca-caption-text" key={index}>
          <span className="ca-caption-tag">{active.tag}</span>
          <strong>{active.title}</strong>
          {active.jobId && (
            <span className="ca-caption-job">
              {active.meta && <small>{active.meta}</small>}
              <Link to={`/jobs/${active.jobId}`} className="ca-caption-apply">Apply free →</Link>
            </span>
          )}
        </div>
      </div>

      <div className="ca-controls">
        <button type="button" className="ca-arrow" onClick={() => go(index - 1)} aria-label="Previous video">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M15 18l-6-6 6-6" /></svg>
        </button>
        <div className="ca-dots" role="tablist" aria-label="Choose a video">
          {minis.map((m, i) => (
            <button
              key={m.key || m.title}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Video ${i + 1}: ${m.title}`}
              className={"ca-dot" + (i === index ? " on" : "")}
              onClick={() => go(i)}
            >
              {i === index && <span className={"ca-dot-fill" + (autoOn ? " run" : "")} style={{ animationDuration: `${AUTO_MS}ms` }} key={index + String(autoOn)} />}
            </button>
          ))}
        </div>
        <button type="button" className="ca-arrow" onClick={() => go(index + 1)} aria-label="Next video">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M9 18l6-6-6-6" /></svg>
        </button>
      </div>
      <p className="ca-counter">{String(index + 1).padStart(2, "0")} / {String(n).padStart(2, "0")} · Swipe, drag or use the arrows</p>
    </div>
  );
}

function useRevealOnScroll(deps = []) {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll(".ca-reveal:not(.in)"));
    if (!("IntersectionObserver" in window)) { els.forEach((el) => el.classList.add("in")); return undefined; }
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("in"); obs.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

function ArticleCarousel({ items, badgeLabel }) {
  const reduced = usePrefersReducedMotion();
  const AUTO_MS = 6500;
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [reading, setReading] = useState(null);
  const [, setTick] = useState(0);
  const dragRef = useState({ current: { active: false, startX: 0, dx: 0, moved: false } })[0];
  const [cardW, setCardW] = useState(420);
  const stageRef = useState({ current: null })[0];

  useEffect(() => { setIndex(0); }, [items]);

  useEffect(() => {
    function measure() {
      const el = stageRef.current && stageRef.current.querySelector(".ca-art");
      if (el) setCardW(el.getBoundingClientRect().width || 420);
    }
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [stageRef, items]);

  const n = items.length;
  const autoOn = !reduced && !hovered && reading === null && !dragRef.current.active && n > 1;
  useEffect(() => {
    if (!autoOn) return undefined;
    const t = setTimeout(() => setIndex((i) => (i + 1) % n), AUTO_MS);
    return () => clearTimeout(t);
  }, [autoOn, index, n]);

  useEffect(() => {
    if (reading === null) return undefined;
    function onKey(e) { if (e.key === "Escape") setReading(null); }
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [reading]);

  if (n === 0) return <p className="ca-empty">No articles here yet.</p>;

  function go(next) { setIndex(((next % n) + n) % n); }

  function onPointerDown(e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    dragRef.current = { active: true, startX: e.clientX, dx: 0, moved: false };
    setTick((t) => t + 1);
  }
  function onPointerMove(e) {
    const d = dragRef.current;
    if (!d.active) return;
    d.dx = e.clientX - d.startX;
    if (Math.abs(d.dx) > 6) d.moved = true;
    setTick((t) => t + 1);
  }
  function endDrag() {
    const d = dragRef.current;
    if (!d.active) return;
    const steps = Math.abs(d.dx) > cardW * 0.15 ? -Math.sign(d.dx) * Math.max(1, Math.round(Math.abs(d.dx) / (cardW * 0.8))) : 0;
    d.active = false;
    d.dx = 0;
    if (steps) go(index + steps);
    setTick((t) => t + 1);
  }
  function onCardClick(i) {
    if (dragRef.current.moved) { dragRef.current.moved = false; return; }
    if (i !== index) go(i); else setReading(i);
  }
  function onKeyDown(e) {
    if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1); }
    if (e.key === "Enter") { e.preventDefault(); setReading(index); }
  }

  const d = dragRef.current;
  const shift = d.active ? d.dx / (cardW * 0.8) : 0;
  const open = reading !== null ? items[reading] : null;

  return (
    <div className="ca-artwrap" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <div
        ref={(el) => { stageRef.current = el; }}
        className={"ca-artstage" + (d.active ? " dragging" : "")}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Articles. Use the left and right arrow keys to browse and Enter to read."
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {items.map((item, i) => {
          let offset = i - index;
          if (offset > n / 2) offset -= n;
          if (offset < -n / 2) offset += n;
          const pos = offset + shift;
          const abs = Math.abs(pos);
          const hidden = abs > 2.4;
          return (
            <article
              key={item.title}
              className={"ca-art" + (offset === 0 ? " active" : "")}
              style={{
                transform: `translateX(calc(-50% + ${pos * 84}%)) translateZ(${-abs * 120}px) rotateY(${Math.max(-30, Math.min(30, -pos * 18))}deg) scale(${1 - Math.min(abs, 2) * 0.07})`,
                opacity: hidden ? 0 : 1 - Math.min(abs, 2) * 0.32,
                zIndex: 100 - Math.round(abs * 10),
                pointerEvents: hidden ? "none" : "auto",
              }}
              onClick={() => onCardClick(i)}
              aria-hidden={offset !== 0}
            >
              <div className="ca-art-top">
                <span className={"ca-badge " + item.audience}>{badgeLabel(item.audience)}</span>
                <span className="ca-art-num">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
              <span className="ca-art-read">
                Read article
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </span>
            </article>
          );
        })}
      </div>

      <div className="ca-controls">
        <button type="button" className="ca-arrow" onClick={() => go(index - 1)} aria-label="Previous article">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M15 18l-6-6 6-6" /></svg>
        </button>
        <div className="ca-dots" role="tablist" aria-label="Choose an article">
          {items.map((it, i) => (
            <button
              key={it.title}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Article ${i + 1}: ${it.title}`}
              className={"ca-dot" + (i === index ? " on" : "")}
              onClick={() => go(i)}
            >
              {i === index && <span className={"ca-dot-fill" + (autoOn ? " run" : "")} style={{ animationDuration: `${AUTO_MS}ms` }} key={index + String(autoOn)} />}
            </button>
          ))}
        </div>
        <button type="button" className="ca-arrow" onClick={() => go(index + 1)} aria-label="Next article">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M9 18l6-6-6-6" /></svg>
        </button>
      </div>
      <p className="ca-counter">{String(index + 1).padStart(2, "0")} / {String(n).padStart(2, "0")} · Tap the middle card to read</p>

      {open && createPortal(
        <div className="ca-reader-overlay" onClick={() => setReading(null)}>
          <div className="ca-reader" role="dialog" aria-modal="true" aria-labelledby="ca-reader-title" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="ca-reader-close" onClick={() => setReading(null)} aria-label="Close article">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
            <span className={"ca-badge " + open.audience}>{badgeLabel(open.audience)}</span>
            <h3 id="ca-reader-title">{open.title}</h3>
            <p>{open.desc}</p>
            <div className="ca-reader-nav">
              <button type="button" className="ca-btn ca-btn-ghost-dark" onClick={() => { const nx = (reading - 1 + n) % n; setReading(nx); setIndex(nx); }}>← Previous</button>
              <button type="button" className="ca-btn ca-btn-primary" onClick={() => { const nx = (reading + 1) % n; setReading(nx); setIndex(nx); }}>Next article →</button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

function CareerAdvancementSection({ onJoin }) {
  const [audienceFilter, setAudienceFilter] = useState("all");
  const [activeNav, setActiveNav] = useState("ca-minis");

  const newsletters = [
    {
      title: "5 Resume Mistakes That Get You Filtered Out",
      desc: "Most resumes never make it to a human reviewer — they get filtered out before that stage, often for reasons that have nothing to do with your actual experience. Formatting that confuses automated screening, generic bullet points that could apply to any candidate, missing keywords from the job description, unclear job titles, and resumes that try to cover every skill you've ever touched instead of the ones relevant to this role. None of these are fixed by rewriting your whole resume — each one is a small, specific correction. This piece walks through all five, with concrete examples of the wrong way and the fixed version side by side, so you can check your own resume against each point in a few minutes.",
      audience: "candidate",
    },
    {
      title: "How to Negotiate Your First Salary",
      desc: "Negotiating your first salary feels different from every negotiation that comes after it — you don't yet have a track record to point to, and the fear of losing the offer entirely makes most first-timers just accept whatever number comes in. But most initial offers do have room, and the way you ask matters more than how much you ask for. This piece breaks down what to say when an offer arrives below what you expected, how to counter without sounding ungrateful, when it's actually fine to just accept, and a few short scripts you can adapt directly instead of writing your own from scratch under pressure.",
      audience: "candidate",
    },
    {
      title: "Remote vs Hybrid vs On-site: What to Ask Before You Accept",
      desc: "Job listings rarely tell you what day-to-day work actually looks like under a given work arrangement, and \"hybrid\" in particular can mean wildly different things from one company to the next — two days a week, five days that shift by team, or a policy that exists on paper but isn't really enforced. Before accepting an offer, there's a short list of questions that reveal the real answer: who else on the team is remote, how meetings are actually run, what the expectation is for response time outside office hours, and whether the arrangement is written into your offer letter or just a verbal understanding. This piece walks through exactly what to ask and why each answer matters.",
      audience: "candidate",
    },
    {
      title: "What 'Entry-Level' Actually Means Across IT, Manufacturing & ITES",
      desc: "The term \"entry-level\" gets used loosely across job postings, but it means something genuinely different depending on the domain. In IT, entry-level often still assumes some hands-on project experience or a relevant certification. In manufacturing, it can mean a fresh diploma holder learning on the shop floor with close supervision. In ITES, it's frequently about communication skills and trainability more than prior experience at all. Understanding which definition a specific posting is using — and how to tell from the listing itself — helps you avoid applying to roles that assume more than you have, or underselling yourself for roles that would have taken you as you are.",
      audience: "candidate",
    },
    {
      title: "Recruitment Trends 2026",
      desc: "Hiring is shifting toward skills-based assessments over degrees, faster interview cycles, and AI-assisted shortlisting — companies that adapt are seeing stronger candidate pipelines. For candidates, that shift means a portfolio of demonstrated ability is starting to matter as much as a credential on paper, and being ready to show your work in a practical assessment is becoming a normal part of the process rather than the exception. For recruiters, it means the tools for finding and evaluating candidates are evolving quickly, and processes built five years ago may already be filtering out strong candidates for the wrong reasons. This piece looks at what's actually changing and what to do about it, on both sides of the hiring table.",
      audience: "both",
    },
    {
      title: "Understanding the GenZ Mindset",
      desc: "GenZ candidates prioritize purpose, flexibility, and transparency. They expect quick feedback loops, honest job descriptions, and clear growth paths — not just a paycheck. For recruiters used to hiring the previous generation of candidates, some of this can read as a shift in what \"loyalty\" or \"commitment\" even means, but it's better understood as a shift in what candidates need to see before they'll commit at all. This piece looks at what actually drives GenZ candidates to accept an offer and stay past the first year, what kind of job description language tends to attract versus repel them, and small process changes — faster response times, clearer next steps, more candid conversations about role expectations — that make a measurable difference in offer acceptance.",
      audience: "recruiter",
    },
    {
      title: "Evolving Recruitment Strategies",
      desc: "Employer branding, referral-driven hiring, and community-led talent pools are replacing traditional job-board-only approaches as competition for skilled talent increases. Posting a job and waiting for applications is no longer enough in fields where good candidates have several options — the companies winning that competition are the ones building a reputation candidates already know about before they ever see a job listing, and the ones who've built referral pipelines from their own current employees. This piece walks through practical ways to start building that reputation even as a smaller company, how to structure a referral program that people actually use, and where community-led sourcing tends to outperform generic job board postings.",
      audience: "recruiter",
    },
    {
      title: "Technology in Recruitment",
      desc: "AI-powered resume screening, automated interview scheduling, and data-driven candidate matching are reshaping how recruiters find and engage talent faster and more accurately. The upside is real — less time spent on manual shortlisting, fewer scheduling back-and-forths, and matching that improves with more data over time. The risk, equally real, is that automation applied carelessly can filter out strong candidates for superficial reasons, or make the process feel impersonal at exactly the moment a candidate is deciding whether they want to work with you. This piece covers which parts of the process are genuinely worth automating, which parts should stay human, and how to tell the difference.",
      audience: "recruiter",
    },
  ];;

  const audienceFilters = [
    { id: "all", label: "All" },
    { id: "candidate", label: "For candidates" },
    { id: "recruiter", label: "For recruiters" },
  ];

  function badgeLabel(a) {
    if (a === "candidate") return "Candidates";
    if (a === "recruiter") return "Recruiters";
    return "Everyone";
  }

  const filteredNewsletters = useMemo(
    () => (audienceFilter === "all" ? newsletters : newsletters.filter((n) => n.audience === audienceFilter || n.audience === "both")),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [audienceFilter]
  );

  useRevealOnScroll([audienceFilter]);

  const sections = [["ca-minis", "Coretech Minis"], ["ca-articles", "Articles"], ["ca-counselling", "Career counselling"]];

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return undefined;
    const obs = new IntersectionObserver((entries) => {
      const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (vis[0]) setActiveNav(vis[0].target.id);
    }, { rootMargin: "-100px 0px -55% 0px" });
    sections.forEach(([id]) => { const el = document.getElementById(id); if (el) obs.observe(el); });
    return () => obs.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function jump(id) {
    setActiveNav(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="ca-page" id="career-advancement-section">
      <header className="ca-banner">
        <div className="ca-orb ca-orb-1" aria-hidden="true" />
        <div className="ca-orb ca-orb-2" aria-hidden="true" />
        <div className="ca-banner-inner">
          <p className="ca-eyebrow">Career advancement</p>
          <h1>Learn, prepare and grow — <span>free.</span></h1>
          <p className="ca-lead">
            Short videos, practical articles and one-to-one counselling to help you land the right job, and help employers hire better.
          </p>
          <div className="ca-banner-actions">
            <button type="button" className="ca-btn ca-btn-primary" onClick={() => jump("ca-minis")}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
              Watch Coretech Minis
            </button>
            <button type="button" className="ca-btn ca-btn-ghost" onClick={() => jump("ca-counselling")}>Book a free session</button>
          </div>
          <div className="ca-banner-stats">
            <div><strong>{CORETECH_MINIS.filter((m) => m.videoUrl).length}</strong><span>short videos</span></div>
            <div><strong>{newsletters.length}</strong><span>career articles</span></div>
            <div><strong>1:1</strong><span>counselling</span></div>
          </div>
        </div>
      </header>

      <nav className="ca-nav" aria-label="Career advancement sections">
        {sections.map(([id, label]) => (
          <button key={id} type="button" className={activeNav === id ? "on" : ""} aria-current={activeNav === id ? "true" : undefined} onClick={() => jump(id)}>
            {label}
          </button>
        ))}
      </nav>

      <section id="ca-minis" className="ca-section ca-section-dark">
        <div className="ca-section-head ca-reveal">
          <p className="ca-eyebrow">Coretech Minis</p>
          <h2>Career tips in under a minute</h2>
          <p>Interview advice, job alerts and quick lessons from our team. Tap the video in the middle to play it.</p>
        </div>
        <CoretechMinis />
      </section>

      <section id="ca-articles" className="ca-section ca-section-dark ca-section-dark-2">
        <div className="ca-section-head ca-reveal">
          <p className="ca-eyebrow">Articles</p>
          <h2>Practical reads for job seekers and recruiters</h2>
          <p>Swipe through short, useful guides. Tap the card in the middle to read it in full.</p>
        </div>

        <div className="ca-filters ca-filters-dark" role="tablist" aria-label="Filter articles">
          {audienceFilters.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={audienceFilter === f.id}
              className={"ca-filter" + (audienceFilter === f.id ? " on" : "")}
              onClick={() => setAudienceFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
          <span className="ca-filter-count">{filteredNewsletters.length} article{filteredNewsletters.length === 1 ? "" : "s"}</span>
        </div>

        <ArticleCarousel items={filteredNewsletters} badgeLabel={badgeLabel} key={audienceFilter} />
      </section>

      <section id="ca-counselling" className="ca-section ca-section-dark">
        <div className="ca-counsel ca-counsel-dark">
          <div className="ca-counsel-copy ca-reveal">
            <p className="ca-eyebrow">Career counselling</p>
            <h2>Talk to our team, one to one</h2>
            <p>Not sure what's holding you back? Book a free session and get honest, practical guidance from people who hire every week.</p>
            <ol className="ca-counsel-steps">
              <li><span>1</span><div><strong>Tell us what you need</strong><small>Resume, interviews, a career change — anything.</small></div></li>
              <li><span>2</span><div><strong>We confirm a time</strong><small>We call or email you to fix a time that suits you.</small></div></li>
              <li><span>3</span><div><strong>Get a clear plan</strong><small>Walk away knowing exactly what to do next.</small></div></li>
            </ol>
          </div>
          <div className="ca-reveal">
            <CareerCounsellingForm />
          </div>
        </div>
      </section>

      <section className="ca-final ca-reveal">
        <h2>Ready for your next role?</h2>
        <p>Create a free profile and get matched to openings from verified companies.</p>
        {onJoin && <button type="button" className="ca-btn ca-btn-primary" onClick={onJoin}>Create your free profile</button>}
      </section>
    </div>
  );
}

function ForgotPasswordFlow({ role, onClose }) {
  const [step, setStep] = useState("email"); // "email" | "reset" | "success"
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const handleSendOtp = (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    fetch(`${API_BASE}/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, role }),
    })
      .then((res) => res.json())
      .then((data) => {
        setInfo(data.detail || "If an account exists with this email, an OTP has been sent.");
        setStep("reset");
      })
      .catch(() => setError("Something went wrong. Please try again."))
      .finally(() => setLoading(false));
  };

  const handleResetPassword = (e) => {
    e.preventDefault();
    setError("");

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);
    fetch(`${API_BASE}/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, role, otp, new_password: newPassword }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.detail || "Failed to reset password");
        setStep("success");
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  return (
    <div
      style={{
        position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
        background: "rgba(4,44,83,0.45)", display: "flex", alignItems: "center",
        justifyContent: "center", zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div className="card" style={{ maxWidth: 380, width: "90%" }} onClick={(e) => e.stopPropagation()}>

        {step === "email" && (
          <form onSubmit={handleSendOtp}>
            <h3 style={{ marginTop: 0 }}>Reset your password</h3>
            <p className="hint">Enter your email and we'll send you a 6-digit code.</p>

            <div className="field">
              <label>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {error && <p className="msg-error">{error}</p>}

            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 16 }}>
              <button type="button" onClick={onClose} disabled={loading}>Cancel</button>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? "Sending..." : "Send code"}
              </button>
            </div>
          </form>
        )}

        {step === "reset" && (
          <form onSubmit={handleResetPassword}>
            <h3 style={{ marginTop: 0 }}>Enter your code</h3>
            {info && <p className="hint">{info}</p>}

            <div className="field">
              <label>6-digit code</label>
              <input
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                maxLength={6}
                required
              />
            </div>
            <div className="field">
              <label>New password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label>Confirm new password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            {error && <p className="msg-error">{error}</p>}

            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 16 }}>
              <button type="button" onClick={() => setStep("email")} disabled={loading}>Back</button>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? "Resetting..." : "Reset password"}
              </button>
            </div>
          </form>
        )}

        {step === "success" && (
          <div style={{ textAlign: "center" }}>
            <h3 style={{ marginTop: 0 }}>Password reset!</h3>
            <p className="hint">You can now log in with your new password.</p>
            <button className="btn-primary" onClick={onClose} style={{ marginTop: 8 }}>
              Back to login
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function LoginForm({ endpoint, label, onLogin, role }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [capsOn, setCapsOn] = useState(false);

  const isMobileLogin = !email.includes("@") && email.replace(/\D/g, "").length >= 10;
  const emailValid = isMobileLogin || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const showEmailError = emailTouched && email !== "" && !emailValid;

  function friendlyError(status, detail) {
    if (status === 400 && detail) return detail;
    if (status === 401 || status === 400) return "That email / mobile number and password don't match. Check them and try again.";
    if (status === 403) return detail || "Your account isn't active yet. If you've just signed up as a recruiter, wait for our approval email.";
    if (status === 429) return "Too many attempts. Please wait a minute and try again.";
    if (status >= 500) return "Our server is having trouble right now. Please try again in a few minutes.";
    return detail || "Log in failed. Please try again.";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setEmailTouched(true);
    if (!emailValid) return;
    setError("");
    setLoading(true);

    try {
      const body = new URLSearchParams();
      body.append("username", email.trim());
      body.append("password", password);

      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(friendlyError(res.status, typeof errData.detail === "string" ? errData.detail : ""));
      }

      const data = await res.json();
      onLogin(data.access_token);
    } catch (err) {
      setError(err.message === "Failed to fetch" ? "Can't reach the server. Check your internet connection and try again." : err.message);
    } finally {
      setLoading(false);
    }
  }

  function checkCaps(e) {
    if (e.getModifierState) setCapsOn(e.getModifierState("CapsLock"));
  }

  return (
    <div className="form-card login-shell">
      <h2>{label}</h2>
      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor={`${role}-login-email`}>Email or mobile number</label>
          <input
            id={`${role}-login-email`}
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            placeholder="you@example.com or 98765 43210"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(""); }}
            onBlur={() => setEmailTouched(true)}
            aria-invalid={showEmailError}
            aria-describedby={showEmailError ? `${role}-email-err` : undefined}
            className={showEmailError ? "input-bad" : ""}
            required
          />
          {showEmailError && <p id={`${role}-email-err`} className="field-error">Enter your email (name@example.com) or your 10-digit mobile number</p>}
        </div>
        <div className="field">
          <div className="field-label-row">
            <label htmlFor={`${role}-login-password`}>Password</label>
            <button type="button" className="btn-link field-link" onClick={() => setShowForgotPassword(true)}>
              Forgot password?
            </button>
          </div>
          <div className="pw-wrap">
            <input
              id={`${role}-login-password`}
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Your password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(""); }}
              onKeyUp={checkCaps}
              onKeyDown={checkCaps}
              required
            />
            <button
              type="button"
              className="pw-toggle"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          {capsOn && <p className="field-warn">Caps Lock is on</p>}
        </div>
        {error && <p className="msg-error" role="alert">{error}</p>}
        <button type="submit" className="btn-primary auth-submit" disabled={loading || !email || !password}>
          {loading ? <span className="auth-spinner-wrap"><span className="auth-spinner" aria-hidden="true" />Logging in...</span> : "Log in"}
        </button>
      </form>

      {showForgotPassword && (
        <ForgotPasswordFlow role={role} onClose={() => setShowForgotPassword(false)} />
      )}
    </div>
  );
}

const PRIVACY_POLICY_VERSION = "2026-12-22"; // keep in sync with LEGAL_VERSION in the backend (app/core/legal.py)

function SignupConsent({ consentRequired, setConsentRequired, consentMarketing, setConsentMarketing, error }) {
  const [infoOpen, setInfoOpen] = useState(false);

  return (
    <div style={{ marginTop: "0.5rem", marginBottom: "1rem" }}>
      <p style={{ fontSize: 12, fontWeight: 700, color: "var(--blue-600, #5B4BDB)", textTransform: "uppercase", letterSpacing: "0.04em", margin: "0 0 0.75rem" }}>
        Your consent
      </p>

      <div
        onClick={() => setInfoOpen((v) => !v)}
        style={{
          display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, color: "#5B567D",
          background: "#F5F4FC", border: "1px solid #E3E1F5", borderRadius: 8, padding: "8px 12px",
          cursor: "pointer", marginBottom: "0.75rem",
        }}
      >
        <span style={{ transform: infoOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s ease", display: "inline-flex" }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#5B567D" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
        </span>
        What we collect and why
      </div>

      {infoOpen && (
        <ul style={{ fontSize: 12, color: "#6E6B88", lineHeight: 1.7, margin: "-0.4rem 0 0.9rem", paddingLeft: 18 }}>
          <li><strong>Name, email, phone</strong> — to create and secure your account, and let recruiters or candidates contact you.</li>
          <li><strong>Password</strong> — stored securely, used only to log you in.</li>
          <li><strong>Resume, skills, and profile details</strong> you add later — used to match you to relevant jobs.</li>
          <li><strong>Email address</strong> — used to send account and application updates. Newsletter emails only if you opt in below.</li>
          <li><strong>Who sees it</strong> — only approved recruiters can view your profile; your phone and email are hidden in search results and shown only when a recruiter opens your full profile. We never sell your data.</li>
          <li><strong>Your rights</strong> — you can access, correct or delete your data, withdraw consent, nominate someone, or complain to our Grievance Officer or the Data Protection Board of India.</li>
        </ul>
      )}

      <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: "0.75rem" }}>
        <input
          type="checkbox"
          id="consentRequired"
          checked={consentRequired}
          onChange={(e) => setConsentRequired(e.target.checked)}
          style={{ marginTop: 3, flexShrink: 0 }}
        />
        <label htmlFor="consentRequired" className="card-meta" style={{ margin: 0, fontSize: 13, lineHeight: 1.55 }}>
          <span style={{ fontSize: 9.5, fontWeight: 700, padding: "2px 7px", borderRadius: 999, letterSpacing: "0.03em", marginRight: 6, background: "#FBEAF0", color: "#993556" }}>
            REQUIRED
          </span>
          I confirm I am 18 years of age or older. I have read and agree to the{" "}
          <Link to="/privacy-policy" target="_blank" rel="noopener noreferrer">Privacy Policy</Link> and{" "}
          <Link to="/terms-of-service" target="_blank" rel="noopener noreferrer">Terms of Service</Link>, and consent to
          Coretech Talents processing my personal data for the purposes described there.
        </label>
      </div>

      <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: "0.75rem" }}>
        <input
          type="checkbox"
          id="consentMarketing"
          checked={consentMarketing}
          onChange={(e) => setConsentMarketing(e.target.checked)}
          style={{ marginTop: 3, flexShrink: 0 }}
        />
        <label htmlFor="consentMarketing" className="card-meta" style={{ margin: 0, fontSize: 13, lineHeight: 1.55 }}>
          <span style={{ fontSize: 9.5, fontWeight: 700, padding: "2px 7px", borderRadius: 999, letterSpacing: "0.03em", marginRight: 6, background: "#E1F5EE", color: "#0F6E56" }}>
            OPTIONAL
          </span>
          Send me career tips, job alerts, and newsletter updates by email.
        </label>
      </div>

      <p style={{ fontSize: 11, color: "#9D9AB8", lineHeight: 1.6, margin: "0.75rem 0 0", paddingTop: "0.75rem", borderTop: "1px solid #EFEEF9" }}>
        Your consent choices are recorded with a timestamp when you sign up. You can withdraw
        consent, ask what data we hold, or request deletion of your account any time — see{" "}
        <Link to="/privacy-policy#p-rights" target="_blank" rel="noopener noreferrer">Your rights in our Privacy Policy</Link>{" "}
        or contact us.
      </p>

      {error && <p className="msg-error" style={{ marginTop: "0.5rem" }}>{error}</p>}
    </div>
  );
}


function CandidateSignupForm({ onSuccess }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [consentRequired, setConsentRequired] = useState(false);
  const [consentMarketing, setConsentMarketing] = useState(false);
  const [heardFrom, setHeardFrom] = useState(savedSource);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (!consentRequired) {
      setError("Please agree to the required consent to continue");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          email,
          password,
          phone,
          marketing_consent: consentMarketing,
          consent_given_at: new Date().toISOString(),
          privacy_policy_version: PRIVACY_POLICY_VERSION,
          accepted_terms: consentRequired,
          age_confirmed: consentRequired,
          heard_from: heardFrom || undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const detail = data.detail;
        const message = Array.isArray(detail) ? detail.map((d) => d.msg).join(", ") : detail || "Registration failed";
        throw new Error(message);
      }

      onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="form-card login-shell">
      <h2>Candidate Sign Up</h2>
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label>Full name</label>
          <input value={fullName} onChange={(e) => setFullName(e.target.value)} required minLength={2} />
        </div>
        <div className="field">
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="field">
          <label>Phone</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} required pattern="[0-9]{10}" title="Enter a 10-digit mobile number" />
        </div>
        <div className="field">
          <label>Password (min 8 characters)</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
        </div>
        <div className="field">
          <label>Confirm password</label>
          <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required minLength={8} />
        </div>
        <HeardFromField value={heardFrom} onChange={setHeardFrom} />

        <SignupConsent
          consentRequired={consentRequired}
          setConsentRequired={setConsentRequired}
          consentMarketing={consentMarketing}
          setConsentMarketing={setConsentMarketing}
          error={error}
        />

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? "Creating account..." : "Sign Up"}
        </button>
      </form>
    </div>
  );
}

function RecruiterSignupForm({ onSuccess }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [designation, setDesignation] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [consentRequired, setConsentRequired] = useState(false);
  const [consentMarketing, setConsentMarketing] = useState(false);
  const [heardFrom, setHeardFrom] = useState(savedSource);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (!consentRequired) {
      setError("Please agree to the required consent to continue");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/recruiter-auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          email,
          password,
          company_name: companyName,
          designation: designation,
          marketing_consent: consentMarketing,
          consent_given_at: new Date().toISOString(),
          privacy_policy_version: PRIVACY_POLICY_VERSION,
          accepted_terms: consentRequired,
          age_confirmed: consentRequired,
          heard_from: heardFrom || undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const detail = data.detail;
        const message = Array.isArray(detail) ? detail.map((d) => d.msg).join(", ") : detail || "Registration failed";
        throw new Error(message);
      }

      onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="form-card login-shell">
      <h2>Recruiter Sign Up</h2>
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label>Full name</label>
          <input value={fullName} onChange={(e) => setFullName(e.target.value)} required minLength={2} />
        </div>
        <div className="field">
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="field">
          <label>Company name</label>
          <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} required />
        </div>
        <div className="field">
          <label>Designation</label>
          <input value={designation} onChange={(e) => setDesignation(e.target.value)} required />
        </div>
        <div className="field">
          <label>Password (min 8 characters)</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
        </div>
        <div className="field">
          <label>Confirm password</label>
          <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required minLength={8} />
        </div>
        <HeardFromField value={heardFrom} onChange={setHeardFrom} />

        <SignupConsent
          consentRequired={consentRequired}
          setConsentRequired={setConsentRequired}
          consentMarketing={consentMarketing}
          setConsentMarketing={setConsentMarketing}
          error={error}
        />

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? "Creating account..." : "Sign Up"}
        </button>
      </form>
    </div>
  );
}

const AUTH_COPY = {
  candidate: {
    eyebrow: "For job seekers",
    brandTitle: "Your next job is one profile away.",
    brandPoints: [
      "Free profile and resume builder",
      "Jobs from verified IT and non-IT employers",
      "Track every application and interview in one place",
    ],
    login: ["Welcome back", "Log in to see jobs matched to your profile."],
    signup: ["Create your free profile", "It takes about two minutes. No fees, ever."],
    switchTo: "I'm hiring",
  },
  recruiter: {
    eyebrow: "For employers",
    brandTitle: "Hire skilled people, faster.",
    brandPoints: [
      "Search a pool of verified candidates",
      "Move applicants through your hiring pipeline",
      "Schedule interviews and plan campus drives",
    ],
    login: ["Recruiter log in", "Manage your job posts and applicants."],
    signup: ["Create a recruiter account", "Our team verifies every company before it can post jobs."],
    switchTo: "I'm looking for a job",
  },
};

function PortalAccess({ onCandidateLogin, onRecruiterLogin, onClose, initialRole = null, initialMode = "login" }) {
  const [role, setRole] = useState(initialRole || "candidate");
  const [mode, setMode] = useState(initialMode);
  const [candidateSignupDone, setCandidateSignupDone] = useState(false);
  const [recruiterSignupDone, setRecruiterSignupDone] = useState(false);

  function chooseRole(newRole) {
    setRole(newRole);
    setCandidateSignupDone(false);
    setRecruiterSignupDone(false);
  }

  function switchMode(newMode) {
    setMode(newMode);
    setCandidateSignupDone(false);
    setRecruiterSignupDone(false);
  }

  const copy = AUTH_COPY[role];
  const [title, subtitle] = copy[mode];

  return (
    <div className="auth-page">
      <aside className={"auth-brand auth-brand-" + role}>
        <div className="auth-brand-inner">
          <p className="auth-brand-eyebrow">{copy.eyebrow}</p>
          <h2>{copy.brandTitle}</h2>
          <ul>
            {copy.brandPoints.map((pt) => (
              <li key={pt}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg>
                <span>{pt}</span>
              </li>
            ))}
          </ul>
          <p className="auth-brand-foot">
            Need help? Write to <a href="mailto:info@coretechtalents.com">info@coretechtalents.com</a>
          </p>
        </div>
      </aside>

      <div className="auth-panel">
        <div className="auth-role" role="radiogroup" aria-label="I am a">
          {[["candidate", "Job seeker", "Find and apply for jobs"], ["recruiter", "Employer", "Post jobs and hire"]].map(([key, label, hint]) => (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={role === key}
              className={"auth-role-btn" + (role === key ? " on" : "")}
              onClick={() => chooseRole(key)}
            >
              <span className="auth-role-dot" aria-hidden="true" />
              <span className="auth-role-text">
                <strong>{label}</strong>
                <small>{hint}</small>
              </span>
            </button>
          ))}
        </div>

        <div className="auth-head">
          <h1>{title}</h1>
          <p className="auth-sub">{subtitle}</p>
        </div>

        <div className="auth-tabs" role="tablist" aria-label="Log in or sign up">
          <button role="tab" aria-selected={mode === "login"} className={mode === "login" ? "on" : ""} onClick={() => switchMode("login")}>Log in</button>
          <button role="tab" aria-selected={mode === "signup"} className={mode === "signup" ? "on" : ""} onClick={() => switchMode("signup")}>Sign up</button>
        </div>

        <div className="auth-form-area" key={role + mode}>
          {role === "candidate" && mode === "login" && (
            <>
              {candidateSignupDone && <p className="msg-success">Account created. Log in with your email and password.</p>}
              <LoginForm endpoint="/auth/login" label="Candidate Login" onLogin={onCandidateLogin} role="candidate" />
            </>
          )}

          {role === "candidate" && mode === "signup" && (
            <CandidateSignupForm onSuccess={() => { setCandidateSignupDone(true); setMode("login"); }} />
          )}

          {role === "recruiter" && mode === "login" && (
            <>
              {recruiterSignupDone && (
                <p className="msg-success">
                  Account created. Our team will review it, and you'll get an email when you can log in.
                </p>
              )}
              <LoginForm endpoint="/recruiter-auth/login" label="Recruiter Login" onLogin={onRecruiterLogin} role="recruiter" />
            </>
          )}

          {role === "recruiter" && mode === "signup" && (
            <RecruiterSignupForm onSuccess={() => { setRecruiterSignupDone(true); setMode("login"); }} />
          )}
        </div>

        <p className="auth-switch">
          {mode === "login" ? "New to CoreTech Talents? " : "Already have an account? "}
          <button type="button" className="btn-link" onClick={() => switchMode(mode === "login" ? "signup" : "login")}>
            {mode === "login" ? "Create an account" : "Log in"}
          </button>
        </p>

        <div className="auth-foot">
          <button className="btn-link" onClick={onClose}>← Back to home</button>
        </div>
      </div>
    </div>
  );
}

// ================= SHARE JOB BUTTON (single icon → popup: WhatsApp / LinkedIn / Instagram / SMS / copy) =================
function ShareIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#17153B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 18, height: 18, minWidth: 18, minHeight: 18, flexShrink: 0, display: "block" }}>
      <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
      <line x1="8.6" y1="10.6" x2="15.4" y2="6.4" /><line x1="8.6" y1="13.4" x2="15.4" y2="17.6" />
    </svg>
  );
}

function ShareJobButton({ job }) {
  const [open, setOpen] = useState(false);
  const jobUrl = `${window.location.origin}/jobs/${job.id}`;
  const where = job.location ? ` in ${job.location}` : "";
  const at = job.company_name ? ` at ${job.company_name}` : "";
  const details = [
    job.experience_required ? `🧰 Experience: ${job.experience_required}` : "",
    job.salary ? `💰 Salary: ${job.salary}` : "",
    job.location ? `📍 ${job.location}` : "",
  ].filter(Boolean).join("\n");
  const messages = [
    {
      key: "friend",
      label: "For a friend",
      text: `🔔 Job opening: ${job.title}${at}${where}\n${details ? details + "\n" : ""}\nThought of you! Apply free on CoreTech Talents 👉 {url}`,
    },
    {
      key: "group",
      label: "For a group",
      text: `📢 Hiring now: ${job.title}${at}${where}.\n${details ? details + "\n" : ""}\nInterested? Apply free on CoreTech Talents. Please share with anyone who fits 🙏 {url}`,
    },
  ];

  return (
    <div style={{ display: "inline-block" }} onClick={(e) => e.stopPropagation()}>
      <button type="button" className="sj-btn" onClick={() => setOpen(true)} title="Share this job" aria-label="Share this job">
        <ShareIcon />
      </button>
      <ShareSheet
        open={open}
        onClose={() => setOpen(false)}
        title="Share this job"
        subtitle="Know someone who'd be a great fit? Send it their way."
        url={jobUrl}
        campaign="job_share"
        messages={messages}
        preview={{
          eyebrow: job.domain || "Job opening",
          title: job.title,
          meta: [job.company_name, job.location, job.salary],
        }}
      />
    </div>
  );
}

// ================= JOB ACTIONS MENU (single pencil icon → popup: Edit / Close / Reopen) =================
function PencilIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#17153B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 16, height: 16, minWidth: 16, minHeight: 16, flexShrink: 0, display: "block" }}>
      <path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function JobActionsMenu({ job, onEdit, onToggleStatus, statusUpdating }) {
  const [open, setOpen] = useState(false);

  const itemStyle = {
    display: "block",
    padding: "8px 14px",
    fontSize: 13.5,
    color: "var(--text-primary, #17153B)",
    background: "none",
    border: "none",
    width: "100%",
    textAlign: "left",
    cursor: "pointer",
  };

  return (
    <div style={{ position: "relative", display: "inline-block" }} onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title="Manage this job"
        style={{
          width: 34, height: 34, borderRadius: "50%", border: "1px solid var(--line, #ccc)",
          background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
        }}
      >
        <PencilIcon />
      </button>

      {open && (
        <>
          <div style={{ position: "fixed", inset: 0, zIndex: 998 }} onClick={() => setOpen(false)} />
          <div
            style={{
              position: "absolute", bottom: "calc(100% + 8px)", left: 0, zIndex: 999,
              background: "#fff", border: "1px solid var(--line, #ccc)", borderRadius: 10,
              boxShadow: "0 8px 24px rgba(10,25,47,0.15)", minWidth: 160, overflow: "hidden",
            }}
          >
            <button type="button" style={itemStyle} onClick={() => { onEdit(job); setOpen(false); }}>
              Edit job details
            </button>
            <button
              type="button"
              style={itemStyle}
              disabled={statusUpdating === job.id}
              onClick={() => { onToggleStatus(job); setOpen(false); }}
            >
              {statusUpdating === job.id
                ? "Updating..."
                : job.is_active === false
                ? "Reopen job"
                : "Close job"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function timeAgo(dateStr) {
  if (!dateStr) return null;
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (days <= 0) return "Posted today";
  if (days === 1) return "Posted 1 day ago";
  if (days < 30) return `Posted ${days} days ago`;
  const months = Math.floor(days / 30);
  return `Posted ${months} month${months === 1 ? "" : "s"} ago`;
}

function JobCard({ job, token, onRequireLogin }) {
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const [expanded, setExpanded] = useState(false);

  async function handleApply(e) {
    e.stopPropagation();
    if (!token) {
      onRequireLogin();
      return;
    }
    setStatus("applying");
    setMessage("");
    try {
      const res = await fetch(`${API_BASE}/candidates/jobs/${job.id}/apply`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 400 && data.detail?.toLowerCase().includes("already applied")) {
          setStatus("applied");
          setMessage("Already applied");
          return;
        }
        throw new Error(data.detail || "Failed to apply");
      }
      setStatus("applied");
      setMessage("Applied successfully");
    } catch (err) {
      setStatus("error");
      setMessage(err.message);
    }
  }

  const skills = (job.skills_required || "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => Boolean(s) && s.toLowerCase() !== "none");
  const isApplied = status === "applied";
  const companyInitial = (job.company_name || "C").charAt(0).toUpperCase();
  const posted = timeAgo(job.created_at);

  const highlights = (job.description || "")
    .split(/[.\n]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 3);

  if (!expanded) {
    return (
      <div
        style={{
          background: "#fff",
          border: "1px solid #E3E2EC",
          borderRadius: 16,
          padding: "1.1rem 1.35rem",
          cursor: "pointer",
          transition: "box-shadow 0.15s ease, border-color 0.15s ease",
        }}
        onClick={() => setExpanded(true)}
        onMouseEnter={(e) => {
          e.currentTarget.style.boxShadow = "0 6px 20px rgba(10,25,47,0.08)";
          e.currentTarget.style.borderColor = "#C9C4EF";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.boxShadow = "none";
          e.currentTarget.style.borderColor = "#E3E2EC";
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 12,
              flexShrink: 0,
              background: "#F2F0FD",
              color: "#5B4BDB",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 700,
              fontSize: 17,
            }}
          >
            {companyInitial}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ margin: 0, fontWeight: 700, fontSize: 15.5, color: "#100C2E" }}>{job.title}</p>
            <p style={{ margin: "3px 0 0", fontSize: 13, color: "#6D6B80" }}>
              {job.company_name} · {job.location} · {job.employment_type}
            </p>
          </div>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#B9B7C9"
            strokeWidth="2"
            strokeLinecap="round"
            style={{ flexShrink: 0 }}
          >
            <path d="M9 6l6 6-6 6" />
          </svg>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: "#fff", border: "1px solid #E3E2EC", borderRadius: 16, overflow: "hidden" }}>
      <div style={{ padding: "1.5rem 1.75rem 1.25rem", borderBottom: "1px solid #E3E2EC" }}>
        <button
          onClick={() => setExpanded(false)}
          style={{
            background: "none",
            border: "none",
            color: "#5B4BDB",
            fontSize: 13.5,
            fontWeight: 600,
            cursor: "pointer",
            padding: 0,
            marginBottom: "0.85rem",
          }}
        >
          ← Back
        </button>
        <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 12,
              flexShrink: 0,
              background: "#F2F0FD",
              color: "#5B4BDB",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 700,
              fontSize: 20,
            }}
          >
            {companyInitial}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontSize: 19, fontWeight: 700, color: "#100C2E", margin: "0 0 4px" }}>{job.title}</p>
            <p style={{ fontSize: 13.5, color: "#6D6B80", margin: 0 }}>
              <strong style={{ color: "#17153B", fontWeight: 600 }}>{job.company_name}</strong> · {job.location}
            </p>
            <p style={{ fontSize: 12, color: "#9D9AB8", margin: "6px 0 0" }}>
              {job.employment_type}
              {posted ? ` · ${posted}` : ""}
            </p>
          </div>
          <button
            onClick={handleApply}
            disabled={status === "applying" || isApplied}
            style={{
              background: isApplied ? "#EAF7EE" : "#5B4BDB",
              color: isApplied ? "#16A34A" : "#fff",
              border: "none",
              borderRadius: 10,
              padding: "10px 26px",
              fontSize: 13.5,
              fontWeight: 700,
              cursor: isApplied ? "default" : "pointer",
              flexShrink: 0,
            }}
          >
            {status === "applying" ? "Applying..." : isApplied ? "Applied ✓" : "Apply"}
          </button>
        </div>
      </div>

      {(job.experience_required || job.salary || job.location) && (
        <div style={{ display: "flex", padding: "1rem 1.75rem", background: "#FBFBFE", borderBottom: "1px solid #E3E2EC" }}>
          {job.experience_required && (
            <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 10, paddingRight: 12 }}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 9,
                  background: "#F2F0FD",
                  color: "#5B4BDB",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M12 2 3 7v6c0 5 4 9 9 9s9-4 9-9V7l-9-5Z" />
                </svg>
              </div>
              <div>
                <p style={{ fontSize: 10.5, color: "#6D6B80", textTransform: "uppercase", letterSpacing: "0.03em", margin: "0 0 2px" }}>
                  Experience
                </p>
                <p style={{ fontSize: 13, fontWeight: 700, color: "#100C2E", margin: 0 }}>{job.experience_required}</p>
              </div>
            </div>
          )}
          {job.salary && (
            <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 10, paddingLeft: 16, borderLeft: "1px solid #E3E2EC" }}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 9,
                  background: "#F2F0FD",
                  color: "#5B4BDB",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
              </div>
              <div>
                <p style={{ fontSize: 10.5, color: "#6D6B80", textTransform: "uppercase", letterSpacing: "0.03em", margin: "0 0 2px" }}>
                  Salary
                </p>
                <p style={{ fontSize: 13, fontWeight: 700, color: "#100C2E", margin: 0 }}>{job.salary}</p>
              </div>
            </div>
          )}
          {job.location && (
            <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 10, paddingLeft: 16, borderLeft: "1px solid #E3E2EC" }}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 9,
                  background: "#F2F0FD",
                  color: "#5B4BDB",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <circle cx="12" cy="10" r="3" />
                  <path d="M12 21c-4-4-7-7.5-7-11a7 7 0 0 1 14 0c0 3.5-3 7-7 11Z" />
                </svg>
              </div>
              <div>
                <p style={{ fontSize: 10.5, color: "#6D6B80", textTransform: "uppercase", letterSpacing: "0.03em", margin: "0 0 2px" }}>
                  Location
                </p>
                <p style={{ fontSize: 13, fontWeight: 700, color: "#100C2E", margin: 0 }}>{job.location}</p>
              </div>
            </div>
          )}
        </div>
      )}

      <div style={{ padding: "1.5rem 1.75rem" }}>
        {highlights.length > 0 && (
          <div style={{ marginBottom: "1.5rem" }}>
            <p style={{ fontSize: 14, fontWeight: 700, color: "#100C2E", margin: "0 0 10px" }}>Job highlights</p>
            <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 8 }}>
              {highlights.map((h, i) => (
                <li key={i} style={{ fontSize: 13.5, color: "#17153B", display: "flex", gap: 8, lineHeight: 1.5 }}>
                  <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#5B4BDB", flexShrink: 0, marginTop: 7 }} />
                  {h}
                </li>
              ))}
            </ul>
          </div>
        )}

        {job.description && (
          <div style={{ marginBottom: "1.5rem" }}>
            <p style={{ fontSize: 14, fontWeight: 700, color: "#100C2E", margin: "0 0 10px" }}>Job description</p>
            <p style={{ fontSize: 13.5, color: "#4D4A68", lineHeight: 1.7, margin: 0, whiteSpace: "pre-wrap" }}>{job.description}</p>
          </div>
        )}

        {skills.length > 0 && (
          <div style={{ marginBottom: "1.5rem" }}>
            <p style={{ fontSize: 14, fontWeight: 700, color: "#100C2E", margin: "0 0 10px" }}>Key skills</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {skills.map((s) => (
                <span
                  key={s}
                  style={{
                    background: "#F2F0FD",
                    border: "1px solid #E7E5FA",
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#3F31B5",
                    padding: "6px 13px",
                    borderRadius: 999,
                  }}
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}

        {job.domain && (
          <div>
            <p style={{ fontSize: 14, fontWeight: 700, color: "#100C2E", margin: "0 0 10px" }}>Industry</p>
            <span
              style={{
                display: "inline-block",
                background: "#F6F5FB",
                border: "1px solid #E3E2EC",
                color: "#17153B",
                fontSize: 12,
                fontWeight: 600,
                padding: "5px 12px",
                borderRadius: 999,
              }}
            >
              {job.domain}
            </span>
          </div>
        )}
      </div>

      {message && (
        <div style={{ padding: "0 1.75rem 1rem" }}>
          <span style={{ fontSize: 13, color: status === "error" ? "#C0392B" : "#16A34A", fontWeight: 600 }}>{message}</span>
        </div>
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "1.25rem 1.75rem", borderTop: "1px solid #E3E2EC" }}>
        <button
          onClick={handleApply}
          disabled={status === "applying" || isApplied}
          style={{
            background: isApplied ? "#EAF7EE" : "#5B4BDB",
            color: isApplied ? "#16A34A" : "#fff",
            border: "none",
            borderRadius: 10,
            padding: "11px 30px",
            fontSize: 14,
            fontWeight: 700,
            cursor: isApplied ? "default" : "pointer",
          }}
        >
          {status === "applying" ? "Applying..." : isApplied ? "Applied ✓" : "Apply now"}
        </button>
        <ShareJobButton job={job} />
        <ReportJobButton job={job} apiBase={API_BASE} />
      </div>
    </div>
  );
}

function PostJobForm({ token, onPosted }) {
  const [step, setStep] = useState(0);
  const steps = ["Basics", "Description", "Pay & benefits", "Review"];

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [location, setLocation] = useState("");
  const [employmentType, setEmploymentType] = useState("Full-time");
  const [skillsRequired, setSkillsRequired] = useState("");
  const [skillList, setSkillList] = useState([]);
  const [skillInput, setSkillInput] = useState("");
  const [experienceRequired, setExperienceRequired] = useState("");
  const [salary, setSalary] = useState("");
  const [domain, setDomain] = useState("");
  const [responsibilities, setResponsibilities] = useState("");
  const [shift, setShift] = useState("");
  const [workMode, setWorkMode] = useState("");
  const [benefits, setBenefits] = useState("");
  const [nonDiscriminationAck, setNonDiscriminationAck] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState({});
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    function handleResize() {
      setIsMobile(window.innerWidth <= 768);
    }
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  function markTouched(field) {
    setTouched((t) => ({ ...t, [field]: true }));
  }

  function addSkill(e) {
    if (e.key === "Enter" && skillInput.trim()) {
      e.preventDefault();
      const next = [...skillList, skillInput.trim()];
      setSkillList(next);
      setSkillsRequired(next.join(", "));
      setSkillInput("");
    }
  }

  function removeSkill(i) {
    const next = skillList.filter((_, idx) => idx !== i);
    setSkillList(next);
    setSkillsRequired(next.join(", "));
  }

  function validateStep() {
    if (step === 0) {
      const ok = title.trim() && companyName.trim() && location.trim();
      if (!ok) setTouched((t) => ({ ...t, title: true, companyName: true, location: true }));
      return ok;
    }
    if (step === 1) {
      const ok = description.trim();
      if (!ok) setTouched((t) => ({ ...t, description: true }));
      return ok;
    }
    if (step === 2) {
      const ok = skillList.length > 0;
      if (!ok) setTouched((t) => ({ ...t, skills: true }));
      return ok;
    }
    if (step === 3) {
      const ok = nonDiscriminationAck;
      if (!ok) setTouched((t) => ({ ...t, nonDiscriminationAck: true }));
      return ok;
    }
    return true;
  }

  function goNext() {
    if (!validateStep()) return;
    if (step < steps.length - 1) setStep(step + 1);
    else handleSubmit();
  }

  function goBack() {
    if (step > 0) setStep(step - 1);
  }

  async function handleSubmit() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/jobs/`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          title,
          description,
          company_name: companyName || undefined,
          location,
          employment_type: employmentType,
          skills_required: skillsRequired,
          experience_required: experienceRequired || undefined,
          salary: salary || undefined,
          domain: domain || undefined,
          responsibilities: responsibilities.trim() || undefined,
          shift: shift || undefined,
          work_mode: workMode || undefined,
          benefits: benefits || undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Failed to post job");
      setResponsibilities("");
      setShift("");
      setWorkMode("");
      setBenefits("");

      setTitle("");
      setDescription("");
      setCompanyName("");
      setLocation("");
      setSkillsRequired("");
      setSkillList([]);
      setExperienceRequired("");
      setSalary("");
      setDomain("");
      setNonDiscriminationAck(false);
      setTouched({});
      setStep(0);
      onPosted(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const fieldStyle = {
    width: "100%", padding: "10px 12px", border: "1px solid var(--line, #E3E2EC)",
    borderRadius: 10, fontSize: 14, background: "#FBFBFE",
  };
  const labelStyle = { display: "block", fontSize: 13, fontWeight: 600, color: "var(--navy, #100C2E)", marginBottom: 6 };
  const errStyle = { fontSize: 12, color: "#C0392B", marginTop: 4 };

  return (
    <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1.1fr 0.9fr", gap: isMobile ? "1.25rem" : "1.75rem", alignItems: "start" }}>
      <div className="form-card">
        <div style={{ display: "flex", marginBottom: "1.5rem" }}>
          {steps.map((s, i) => (
            <div key={s} style={{ flex: 1, textAlign: "center", position: "relative" }}>
              {i < steps.length - 1 && (
                <div style={{
                  position: "absolute", top: 15, left: "calc(50% + 22px)", right: "calc(-50% + 22px)",
                  height: 2, background: i < step ? "var(--blue-600, #5B4BDB)" : "#E3E2EC",
                }} />
              )}
              <div style={{
                width: 30, height: 30, borderRadius: "50%", margin: "0 auto 8px",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 13, fontWeight: 600, position: "relative", zIndex: 1,
                background: i < step ? "var(--blue-600, #5B4BDB)" : "#fff",
                border: `2px solid ${i <= step ? "var(--blue-600, #5B4BDB)" : "#E3E2EC"}`,
                color: i < step ? "#fff" : i === step ? "var(--blue-600, #5B4BDB)" : "#6D6B80",
              }}>
                {i < step ? "✓" : i + 1}
              </div>
              <label style={{ fontSize: isMobile ? 10.5 : 12, fontWeight: i === step ? 600 : 500, color: i === step ? "var(--navy, #100C2E)" : "#6D6B80" }}>
                {s}
              </label>
            </div>
          ))}
        </div>

        {step === 0 && (
          <div>
            <div className="field">
              <label style={labelStyle}>Job title</label>
              <input style={fieldStyle} value={title} onChange={(e) => setTitle(e.target.value)} onBlur={() => markTouched("title")} placeholder="e.g. Backend Developer" />
              {touched.title && !title.trim() && <p style={errStyle}>Enter a job title.</p>}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "1rem" }}>
              <div className="field">
                <label style={labelStyle}>Company name</label>
                <input style={fieldStyle} value={companyName} onChange={(e) => setCompanyName(e.target.value)} onBlur={() => markTouched("companyName")} placeholder="e.g. Coretech Talents" />
                {touched.companyName && !companyName.trim() && <p style={errStyle}>Enter a company name.</p>}
              </div>
              <div className="field">
                <label style={labelStyle}>Location</label>
                <input style={fieldStyle} value={location} onChange={(e) => setLocation(e.target.value)} onBlur={() => markTouched("location")} placeholder="e.g. Hosur" />
                {touched.location && !location.trim() && <p style={errStyle}>Enter a location.</p>}
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "1rem" }}>
              <div className="field">
                <label style={labelStyle}>Employment type</label>
                <select style={fieldStyle} value={employmentType} onChange={(e) => setEmploymentType(e.target.value)}>
                  <option>Full-time</option>
                  <option>Part-time</option>
                  <option>Contract</option>
                  <option>Internship</option>
                </select>
              </div>
              <div className="field">
                <label style={labelStyle}>Domain</label>
                <input style={fieldStyle} value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="e.g. IT, Manufacturing" />
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div>
            <div className="field">
              <label style={labelStyle}>Job description</label>
              <textarea style={{ ...fieldStyle, minHeight: 140, resize: "vertical" }} value={description} onChange={(e) => setDescription(e.target.value)} onBlur={() => markTouched("description")} placeholder="Describe the role, responsibilities, and what a typical day looks like..." />
              {touched.description && !description.trim() && <p style={errStyle}>Add a short job description.</p>}
            </div>
            <ResponsibilitiesField value={responsibilities} onChange={setResponsibilities} domain={domain} labelStyle={labelStyle} fieldStyle={fieldStyle} />
            <div style={{ background: "#F2F0FD", borderRadius: 10, padding: "10px 12px", fontSize: 12.5, color: "#3F31B5" }}>
              Candidates read this first — lead with what the role actually involves, not just requirements.
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "1rem" }}>
              <div className="field">
                <label style={labelStyle}>Experience required</label>
                <input style={fieldStyle} value={experienceRequired} onChange={(e) => setExperienceRequired(e.target.value)} placeholder="e.g. 2-4 years" />
              </div>
              <div className="field">
                <label style={labelStyle}>Salary (optional)</label>
                <input style={fieldStyle} value={salary} onChange={(e) => setSalary(e.target.value)} placeholder="e.g. 4-6 LPA" />
              </div>
            </div>
            <div className="field">
              <label style={labelStyle}>Skills required</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, padding: 8, border: "1px solid #E3E2EC", borderRadius: 10, background: "#FBFBFE" }}>
                {skillList.map((s, i) => (
                  <span key={i} style={{ background: "#F2F0FD", color: "#3F31B5", fontSize: 12.5, fontWeight: 600, padding: "5px 10px", borderRadius: 999, display: "flex", alignItems: "center", gap: 6 }}>
                    {s}
                    <button type="button" onClick={() => removeSkill(i)} style={{ background: "none", border: "none", cursor: "pointer", color: "#3F31B5" }}>×</button>
                  </span>
                ))}
                <input
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={addSkill}
                  onBlur={() => markTouched("skills")}
                  placeholder="Type a skill and press Enter"
                  style={{ border: "none", flex: 1, minWidth: 120, padding: "6px 4px", background: "transparent", outline: "none" }}
                />
              </div>
              {touched.skills && skillList.length === 0 && <p style={errStyle}>Add at least one skill.</p>}
            </div>
            <ShiftBenefitsFields workMode={workMode} onWorkMode={setWorkMode} shift={shift} onShift={setShift} benefits={benefits} onBenefits={setBenefits} labelStyle={labelStyle} fieldStyle={fieldStyle} />
          </div>
        )}

        {step === 3 && (
          <div>
            <h3 style={{ fontSize: 15, marginBottom: "1rem", color: "var(--navy, #100C2E)" }}>Review before posting</h3>
            {[
              ["Title", title || "—"],
              ["Company", companyName || "—"],
              ["Location", location || "—"],
              ["Employment type", employmentType],
              ["Domain", domain || "—"],
              ["Experience", experienceRequired || "—"],
              ["Salary", salary || "Not specified"],
              ["Skills", skillList.join(", ") || "—"],
              ["Work mode", workMode || "—"],
              ["Shift / hours", shift || "—"],
              ["Benefits", benefits ? `${benefits.split(",").length} selected` : "—"],
              ["Responsibilities", responsibilities.trim() ? `${responsibilities.trim().split(/\n+/).length} listed` : "—"],
            ].map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #E3E2EC", fontSize: 13.5 }}>
                <span style={{ color: "#6D6B80" }}>{k}</span>
                <span style={{ fontWeight: 600, textAlign: "right", maxWidth: "60%" }}>{v}</span>
              </div>
            ))}

            <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginTop: "1rem" }}>
              <input
                type="checkbox"
                id="nonDiscriminationAck"
                checked={nonDiscriminationAck}
                onChange={(e) => setNonDiscriminationAck(e.target.checked)}
                style={{ marginTop: 3, flexShrink: 0 }}
              />
              <label htmlFor="nonDiscriminationAck" style={{ margin: 0, fontSize: 13, lineHeight: 1.55 }}>
                I confirm this job posting does not discriminate against candidates based on
                caste, religion, sex, gender identity, sexual orientation, disability, marital
                status, age, or other protected characteristics, per our{" "}
                <a href="/terms-of-service" target="_blank" rel="noopener noreferrer">
                  Terms of Service, Section 5
                </a>.
              </label>
            </div>
            {touched.nonDiscriminationAck && !nonDiscriminationAck && (
              <p style={{ fontSize: 12, color: "#C0392B", marginTop: 6 }}>
                Please confirm before posting.
              </p>
            )}
          </div>
        )}

        {error && <p className="msg-error" style={{ marginTop: "1rem" }}>{error}</p>}

        <div style={{ display: "flex", justifyContent: "space-between", marginTop: "1.5rem", paddingTop: "1.25rem", borderTop: "1px solid #E3E2EC" }}>
          <button type="button" onClick={goBack} disabled={step === 0} className="btn-secondary" style={{ opacity: step === 0 ? 0.4 : 1 }}>
            Back
          </button>
          <button type="button" onClick={goNext} className="btn-primary" disabled={loading}>
            {loading ? "Posting..." : step === steps.length - 1 ? "Post job" : "Continue"}
          </button>
        </div>
      </div>

      <div style={{ position: isMobile ? "static" : "sticky", top: "1.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "0.85rem" }}>
          <span style={{ background: "#EAF7EE", color: "#16A34A", fontSize: 11.5, fontWeight: 700, padding: "3px 9px", borderRadius: 999 }}>LIVE PREVIEW</span>
          <span style={{ fontSize: 13, color: "#6D6B80" }}>What candidates see when they open this job</span>
        </div>

        <div style={{ background: "#fff", border: "1px solid #E3E2EC", borderRadius: 16, overflow: "hidden" }}>
          <div style={{ padding: "1.5rem 1.75rem 1.25rem", borderBottom: "1px solid #E3E2EC" }}>
            <div style={{ display: "flex", gap: 14, alignItems: "flex-start", flexWrap: isMobile ? "wrap" : "nowrap" }}>
              <div style={{ width: 56, height: 56, borderRadius: 12, flexShrink: 0, background: "#F2F0FD", color: "#5B4BDB", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 20 }}>
                {(companyName || "C").charAt(0).toUpperCase()}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 19, fontWeight: 700, color: "var(--navy, #100C2E)", margin: "0 0 4px" }}>{title || "Job title"}</p>
                <p style={{ fontSize: 13.5, color: "#6D6B80", margin: 0 }}>
                  <strong style={{ color: "#17153B", fontWeight: 600 }}>{companyName || "Company"}</strong> · {location || "Location"}
                </p>
                <p style={{ fontSize: 12, color: "#9D9AB8", margin: "6px 0 0" }}>
                  {employmentType} · Posted today
                </p>
              </div>
              <button
                type="button"
                style={{
                  background: "#5B4BDB", color: "#fff", border: "none", borderRadius: 10,
                  padding: "10px 26px", fontSize: 13.5, fontWeight: 700, flexShrink: 0,
                  width: isMobile ? "100%" : "auto",
                }}
              >
                Apply
              </button>
            </div>
          </div>

          {(experienceRequired || salary || location) && (
            <div style={{ display: "flex", flexWrap: isMobile ? "wrap" : "nowrap", padding: "1rem 1.75rem", background: "#FBFBFE", borderBottom: "1px solid #E3E2EC", gap: isMobile ? "12px" : 0 }}>
              {experienceRequired && (
                <div style={{ flex: isMobile ? "1 1 45%" : 1, display: "flex", alignItems: "center", gap: 10, paddingRight: 12 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 9, background: "#F2F0FD", color: "#5B4BDB", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 2 3 7v6c0 5 4 9 9 9s9-4 9-9V7l-9-5Z" /></svg>
                  </div>
                  <div>
                    <p style={{ fontSize: 10.5, color: "#6D6B80", textTransform: "uppercase", letterSpacing: "0.03em", margin: "0 0 2px" }}>Experience</p>
                    <p style={{ fontSize: 13, fontWeight: 700, color: "var(--navy, #100C2E)", margin: 0 }}>{experienceRequired}</p>
                  </div>
                </div>
              )}
              {salary && (
                <div style={{ flex: isMobile ? "1 1 45%" : 1, display: "flex", alignItems: "center", gap: 10, paddingLeft: isMobile ? 0 : 16, borderLeft: isMobile ? "none" : "1px solid #E3E2EC" }}>
                  <div style={{ width: 34, height: 34, borderRadius: 9, background: "#F2F0FD", color: "#5B4BDB", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>
                  </div>
                  <div>
                    <p style={{ fontSize: 10.5, color: "#6D6B80", textTransform: "uppercase", letterSpacing: "0.03em", margin: "0 0 2px" }}>Salary</p>
                    <p style={{ fontSize: 13, fontWeight: 700, color: "var(--navy, #100C2E)", margin: 0 }}>{salary}</p>
                  </div>
                </div>
              )}
              {location && (
                <div style={{ flex: isMobile ? "1 1 45%" : 1, display: "flex", alignItems: "center", gap: 10, paddingLeft: isMobile ? 0 : 16, borderLeft: isMobile ? "none" : "1px solid #E3E2EC" }}>
                  <div style={{ width: 34, height: 34, borderRadius: 9, background: "#F2F0FD", color: "#5B4BDB", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="10" r="3" /><path d="M12 21c-4-4-7-7.5-7-11a7 7 0 0 1 14 0c0 3.5-3 7-7 11Z" /></svg>
                  </div>
                  <div>
                    <p style={{ fontSize: 10.5, color: "#6D6B80", textTransform: "uppercase", letterSpacing: "0.03em", margin: "0 0 2px" }}>Location</p>
                    <p style={{ fontSize: 13, fontWeight: 700, color: "var(--navy, #100C2E)", margin: 0 }}>{location}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          <div style={{ padding: "1.5rem 1.75rem" }}>
            <div style={{ marginBottom: "1.5rem" }}>
              <p style={{ fontSize: 14, fontWeight: 700, color: "var(--navy, #100C2E)", margin: "0 0 10px" }}>Job description</p>
              <p style={{ fontSize: 13.5, color: description ? "#4D4A68" : "#B9B7C9", lineHeight: 1.7, margin: 0, whiteSpace: "pre-wrap" }}>
                {description || "Description will appear here as you write it..."}
              </p>
            </div>

            {skillList.length > 0 && (
              <div style={{ marginBottom: "1.5rem" }}>
                <p style={{ fontSize: 14, fontWeight: 700, color: "var(--navy, #100C2E)", margin: "0 0 10px" }}>Key skills</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {skillList.map((s, i) => (
                    <span key={i} style={{ background: "#F2F0FD", border: "1px solid #E7E5FA", fontSize: 12, fontWeight: 600, color: "#3F31B5", padding: "6px 13px", borderRadius: 999 }}>{s}</span>
                  ))}
                </div>
              </div>
            )}

            <JobExtrasView job={{ responsibilities, shift, work_mode: workMode, benefits }} />

            {domain && (
              <div style={{ marginTop: "1.5rem" }}>
                <p style={{ fontSize: 14, fontWeight: 700, color: "var(--navy, #100C2E)", margin: "0 0 10px" }}>Industry</p>
                <span style={{ display: "inline-block", background: "#F6F5FB", border: "1px solid #E3E2EC", color: "#17153B", fontSize: 12, fontWeight: 600, padding: "5px 12px", borderRadius: 999 }}>{domain}</span>
              </div>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "1.25rem 1.75rem", borderTop: "1px solid #E3E2EC" }}>
            <button
              type="button"
              style={{ background: "#5B4BDB", color: "#fff", border: "none", borderRadius: 10, padding: "11px 30px", fontSize: 14, fontWeight: 700, width: isMobile ? "100%" : "auto" }}
            >
              Apply now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const JOB_POST_COST = 10; // CT tokens per new job post (the server decides; this is for the note)

function PostJobPage({ token, tokensLeft = null, onTokensChanged }) {
  const [posted, setPosted] = useState(false);
  const [lastJobId, setLastJobId] = useState(null); // offered first in the YouTube/WhatsApp ad panel
  const short = tokensLeft != null && tokensLeft < JOB_POST_COST;

  return (
    <div>
      <h2 className="page-title shell-dup-title">Post a Job</h2>
      <p
        style={{
          margin: "0 0 14px", padding: "10px 14px", borderRadius: 10, fontSize: 14,
          background: short ? "#FEF2F2" : "#F1EFFD", color: short ? "#991B1B" : "#3B2FB0",
        }}
      >
        Posting a job uses <b>{JOB_POST_COST} CT tokens</b>
        {tokensLeft != null && <> · you have <b>{tokensLeft}</b></>}
        {short && ". Not enough tokens: they top up on your renewal date, or request an upgrade in Packages."}
      </p>
      <PostJobForm
        token={token}
        onPosted={(job) => {
          if (job && job.id) setLastJobId(job.id);
          setPosted(true);
          setTimeout(() => setPosted(false), 3000);
          if (onTokensChanged) onTokensChanged();
        }}
      />
      {posted && <p className="msg-success">Job posted successfully. {JOB_POST_COST} CT tokens used.</p>}
      <JobPromotion apiBase={API_BASE} token={token} justPostedJobId={lastJobId} />
    </div>
  );
}

// Campus Exploration (recruiter-only) lives in CampusExploration.jsx

const PIPELINE_STAGES = ["applied", "shortlisted", "interview", "offer", "hired"];

function stageLabel(status) {
  if (status === "pending") return "Applied";
  if (status === "accepted") return "Hired";
  if (status === "rejected") return "Rejected";
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function ApplicantRow({ applicant, jobId, token, onStatusChanged }) {
  const [updating, setUpdating] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  async function updateStatus(newStatus) {
    setUpdating(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/jobs/${jobId}/applicants/${applicant.application_id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Failed to update status");

      onStatusChanged(applicant.application_id, data.status);
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(false);
    }
  }

  async function handleDownloadResume() {
    setError("");
    setDownloading(true);
    try {
      const res = await fetch(`${API_BASE}/jobs/${jobId}/applicants/${applicant.application_id}/resume`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || "Failed to download resume");
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${applicant.name}_resume.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    } finally {
      setDownloading(false);
    }
  }

  const isRejected = applicant.status === "rejected";
  const normalizedStatus =
    applicant.status === "pending" ? "applied" :
    applicant.status === "accepted" ? "hired" :
    applicant.status;
  const currentIndex = PIPELINE_STAGES.indexOf(normalizedStatus);

  return (
    <div className="applicant-row">
      <p className="name">{applicant.name}</p>
      <p className="meta">
        {applicant.email}
        {applicant.mobile_number && ` · ${applicant.mobile_number}`} · Skills: {applicant.skills} · Relevance: {applicant.relevance}
      </p>
      <span className={`status-line ${applicant.status}`}>
        <span className={`status-dot ${applicant.status}`}></span>
        {stageLabel(applicant.status)}
      </span>

      {!isRejected && (
        <div className="pipeline-stepper" style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", margin: "0.6rem 0" }}>
          {PIPELINE_STAGES.map((stage, i) => (
            <button
              key={stage}
              type="button"
              disabled={updating}
              onClick={() => updateStatus(stage)}
              className={i === currentIndex ? "btn-applied" : ""}
              style={{
                padding: "0.35rem 0.7rem",
                borderRadius: "6px",
                fontSize: "0.8rem",
                fontWeight: i === currentIndex ? 700 : 500,
                border: "1px solid var(--line, #ccc)",
                background: i === currentIndex ? undefined : "#fff",
                cursor: updating ? "default" : "pointer",
                opacity: i < currentIndex ? 0.6 : 1,
              }}
              title={i < currentIndex ? "Move back to this stage" : i > currentIndex ? "Move forward to this stage" : "Current stage"}
            >
              {stageLabel(stage)}
            </button>
          ))}
        </div>
      )}

      <div className="applicant-actions">
        <button
          disabled={updating || isRejected}
          onClick={() => updateStatus("rejected")}
          style={{ color: isRejected ? undefined : "#B3261E" }}
          className={isRejected ? "btn-applied" : ""}
        >
          {isRejected ? "Rejected" : "Reject"}
        </button>
        <button onClick={handleDownloadResume} disabled={downloading}>
          {downloading ? "Downloading..." : "Download Resume"}
        </button>
      </div>
      {error && <p className="msg-error">{error}</p>}
    </div>
  );
}

const REJECTION_REASONS = [
  ["skills_mismatch", "Skills don't match"],
  ["experience", "Not enough experience"],
  ["salary", "Salary expectation too high"],
  ["location", "Location / relocation"],
  ["notice_period", "Notice period too long"],
  ["assessment", "Didn't clear the assessment"],
  ["interview", "Interview performance"],
  ["no_show", "Didn't attend the interview"],
  ["candidate_withdrew", "Candidate withdrew"],
  ["offer_declined", "Declined our offer"],
  ["position_filled", "Position already filled"],
  ["other", "Other"],
];

function ApplicantDetailModal({ applicant, jobId, token, onClose, onStatusChanged }) {
  const [updating, setUpdating] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [offerOpen, setOfferOpen] = useState(null); // "offer" | "loi" | null
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
  const [contact, setContact] = useState(applicant.unlocked ? { email: applicant.email, mobile: applicant.mobile_number } : null);
  const [confirming, setConfirming] = useState(null); // "unlock" | "resume"
  const [unlocking, setUnlocking] = useState(false);

  async function unlockContact() {
    setUnlocking(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/candidates/${applicant.candidate_id}`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Couldn't open this profile");
      setContact({ email: data.email, mobile: data.mobile_number || data.phone });
      refreshPlanEverywhere();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setUnlocking(false);
    }
  }

  async function updateStatus(newStatus, reason = null) {
    setUpdating(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/jobs/${jobId}/applicants/${applicant.application_id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(reason ? { status: newStatus, reason } : { status: newStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Failed to update status");
      onStatusChanged(applicant.application_id, data.status);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(false);
    }
  }

  async function handleDownloadResume(confirmed = false) {
    if (!contact && confirmed !== true) {
      setConfirming("resume");
      return;
    }
    setError("");
    setDownloading(true);
    try {
      const res = await fetch(`${API_BASE}/jobs/${jobId}/applicants/${applicant.application_id}/resume`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.detail || "Failed to download resume");
      }
      if (!contact) unlockContact();
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${applicant.name}_resume.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    } finally {
      setDownloading(false);
    }
  }

  const [showSchedule, setShowSchedule] = useState(false);
  const [ivDate, setIvDate] = useState("");
  const [ivTime, setIvTime] = useState("11:00");
  const [ivDuration, setIvDuration] = useState(30);
  const [ivNote, setIvNote] = useState("");
  const [ivMode, setIvMode] = useState("virtual");
  const [ivVenue, setIvVenue] = useState("");
  const [ivSlotId, setIvSlotId] = useState("");
  const [openSlots, setOpenSlots] = useState([]);
  const [scheduling, setScheduling] = useState(false);
  const [ivMessage, setIvMessage] = useState("");

  useEffect(() => {
    if (!showSchedule) return;
    fetch(`${API_BASE}/interviews/slots/mine?open_only=true`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setOpenSlots(Array.isArray(data) ? data.filter((s) => s.status !== "booked" && new Date(s.start_at) > new Date()) : []))
      .catch(() => setOpenSlots([]));
  }, [showSchedule, token]);

  function pickSlot(id) {
    setIvSlotId(id);
    const slot = openSlots.find((s) => String(s.id) === String(id));
    if (!slot) return;
    const shifted = new Date(new Date(slot.start_at).getTime() + 330 * 60000);
    setIvDate(shifted.toISOString().slice(0, 10));
    setIvTime(shifted.toISOString().slice(11, 16));
    const mins = Math.round((new Date(slot.end_at) - new Date(slot.start_at)) / 60000);
    if ([15, 30, 45, 60].includes(mins)) setIvDuration(mins);
    setIvMode(slot.mode === "in_person" ? "in_person" : "virtual");
    setIvVenue(slot.venue || "");
  }

  async function scheduleInterview() {
    setError("");
    setIvMessage("");
    if (!ivDate || !ivTime) {
      setError("Choose a date and time");
      return;
    }
    const when = new Date(`${ivDate}T${ivTime}:00+05:30`);
    if (isNaN(when.getTime())) {
      setError("That date or time isn't valid");
      return;
    }
    if (ivMode === "in_person" && !ivVenue.trim()) {
      setError("Add the venue address for an in-person interview");
      return;
    }
    setScheduling(true);
    try {
      const res = await fetch(`${API_BASE}/interviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          application_id: applicant.application_id,
          scheduled_at: when.toISOString(),
          duration_min: Number(ivDuration),
          instructions: ivNote,
          mode: ivMode,
          venue: ivMode === "in_person" ? ivVenue.trim() : null,
          slot_id: ivSlotId ? Number(ivSlotId) : null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(Array.isArray(data.detail) ? "Check the details and try again" : data.detail || "Failed to schedule interview");
      }
      setIvMessage(`${ivMode === "in_person" ? "In-person" : "Virtual"} interview scheduled for ${ivDate} at ${ivTime} IST. The candidate gets an email invite and reminders.`);
      setIvSlotId("");
      setShowSchedule(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setScheduling(false);
    }
  }

  const normalizedStatus =
    applicant.status === "pending" ? "applied" : applicant.status === "accepted" ? "hired" : applicant.status;
  const currentIndex = PIPELINE_STAGES.indexOf(normalizedStatus);

  return (
    <div
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}
      onClick={onClose}
    >
      <div className="form-card" style={{ maxWidth: 420, width: "90%" }} onClick={(e) => e.stopPropagation()}>
        <button className="btn-link" style={{ float: "right" }} onClick={onClose}>✕</button>
        <h2>{applicant.name}</h2>
        {contact ? (
          <p className="card-meta" style={{ marginTop: "0.5rem" }}>
            {contact.email}
            {contact.mobile && ` · ${contact.mobile}`}
          </p>
        ) : (
          <button type="button" className="btn-link" style={{ marginTop: "0.5rem", padding: 0, fontWeight: 700 }} disabled={unlocking} onClick={() => setConfirming("unlock")}>
            {unlocking ? "Opening..." : "🔓 Show contact & full profile · 1 CT token"}
          </button>
        )}
        {confirming && (
          <TokenConfirm
            name={applicant.name}
            balance={null}
            busy={unlocking}
            onCancel={() => setConfirming(null)}
            onConfirm={async () => {
              const what = confirming;
              setConfirming(null);
              if (what === "resume") await handleDownloadResume(true);
              else await unlockContact();
            }}
          />
        )}
        <p className="card-meta" style={{ marginTop: "0.35rem" }}>
          Skills: {applicant.skills} · Relevance: {applicant.relevance}
        </p>
        <p className="hint" style={{ marginTop: "0.5rem" }}>Current stage: {stageLabel(normalizedStatus)}</p>

        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "1rem" }}>
          {currentIndex > 0 && (
            <button disabled={updating} onClick={() => updateStatus(PIPELINE_STAGES[currentIndex - 1])}>← Back</button>
          )}
          {currentIndex < PIPELINE_STAGES.length - 1 && applicant.status !== "rejected" && (
            <button disabled={updating} onClick={() => updateStatus(PIPELINE_STAGES[currentIndex + 1])} className="btn-primary">Advance →</button>
          )}
          <button disabled={updating || applicant.status === "rejected"} onClick={() => { setRejectReason(""); setRejectOpen(true); }} style={{ color: "#B3261E" }}>
            {applicant.status === "rejected" ? "Rejected" : "Reject"}
          </button>
          {["shortlisted", "interview", "offer"].includes(normalizedStatus) && (
            <button onClick={() => setOfferOpen("loi")}>📝 Letter of Intent</button>
          )}
          {["interview", "offer", "hired"].includes(normalizedStatus) && (
            <button onClick={() => setOfferOpen("offer")} className={normalizedStatus === "interview" ? "" : "btn-primary"}>📄 Offer letter</button>
          )}
          <button onClick={() => handleDownloadResume()} disabled={downloading}>
            {downloading ? "Downloading..." : "Download Resume"}
          </button>
          <button onClick={() => setShowSchedule((s) => !s)}>Schedule interview</button>
        </div>
        {showSchedule && (
          <div style={{ marginTop: "1rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label className="hint">Interview type</label>
            <div className="ivc-segment" role="group" aria-label="Interview type">
              <button type="button" className={ivMode === "virtual" ? "is-active" : ""} onClick={() => { setIvMode("virtual"); setIvSlotId(""); }}>Virtual call</button>
              <button type="button" className={ivMode === "in_person" ? "is-active" : ""} onClick={() => { setIvMode("in_person"); setIvSlotId(""); }}>In person</button>
            </div>
            {openSlots.filter((s) => (s.mode === "in_person" ? "in_person" : "virtual") === ivMode).length > 0 && (
              <>
                <label className="hint">Use one of your open slots</label>
                <select value={ivSlotId} onChange={(e) => pickSlot(e.target.value)}>
                  <option value="">Pick a time myself</option>
                  {openSlots
                    .filter((s) => (s.mode === "in_person" ? "in_person" : "virtual") === ivMode)
                    .sort((a, b) => new Date(a.start_at) - new Date(b.start_at))
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {new Date(s.start_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true })}
                        {" – "}
                        {new Date(s.end_at).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", hour12: true })}
                      </option>
                    ))}
                </select>
              </>
            )}
            <label className="hint">Date (IST)</label>
            <input type="date" value={ivDate} disabled={!!ivSlotId} onChange={(e) => setIvDate(e.target.value)} />
            <label className="hint">Time (IST)</label>
            <input type="time" value={ivTime} disabled={!!ivSlotId} onChange={(e) => setIvTime(e.target.value)} />
            {ivMode === "in_person" && (
              <>
                <label className="hint">Venue address</label>
                <input type="text" value={ivVenue} onChange={(e) => setIvVenue(e.target.value)} placeholder="Office address, floor, whom to meet" />
              </>
            )}
            <label className="hint">Duration</label>
            <select value={ivDuration} onChange={(e) => setIvDuration(e.target.value)}>
              <option value={15}>15 minutes</option>
              <option value={30}>30 minutes</option>
              <option value={45}>45 minutes</option>
              <option value={60}>60 minutes</option>
            </select>
            <label className="hint">Note for the candidate (optional)</label>
            <input type="text" value={ivNote} onChange={(e) => setIvNote(e.target.value)} placeholder="Keep your resume handy" />
            <button className="btn-primary" disabled={scheduling} onClick={scheduleInterview}>
              {scheduling ? "Scheduling..." : "Send invite"}
            </button>
          </div>
        )}
        {rejectOpen && (
          <div style={{ marginTop: "1rem", display: "flex", flexDirection: "column", gap: "0.5rem", borderTop: "1px solid #E4E3EF", paddingTop: "0.75rem" }}>
            <label className="hint" htmlFor="reject-reason">Why are you rejecting {applicant.name}? (only you see this, in Hiring insights)</label>
            <select id="reject-reason" value={rejectReason} onChange={(e) => setRejectReason(e.target.value)}>
              <option value="">Choose a reason</option>
              {REJECTION_REASONS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
            <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
              <button type="button" onClick={() => setRejectOpen(false)} disabled={updating}>Cancel</button>
              <button type="button" disabled={updating || !rejectReason} onClick={() => updateStatus("rejected", rejectReason)} style={{ color: "#fff", background: "#B3261E", borderColor: "#B3261E" }}>
                {updating ? "Saving..." : "Reject applicant"}
              </button>
            </div>
          </div>
        )}
        {normalizedStatus === "interview" && !rejectOpen && (
          <p className="hint" style={{ marginTop: "0.5rem" }}>Selected? Send a Letter of Intent first, or go straight to the offer letter. Sending the offer letter moves {applicant.name} to the Offer stage.</p>
        )}
        {ivMessage && <p className="hint" style={{ marginTop: "0.5rem" }}>{ivMessage}</p>}
        {error && <p className="msg-error" style={{ marginTop: "0.5rem" }}>{error}</p>}
      </div>
      {offerOpen && (
        <OfferLetterEditor
          apiBase={API_BASE}
          token={token}
          applicationId={applicant.application_id}
          letterType={offerOpen}
          onClose={() => setOfferOpen(null)}
          onChanged={(stage) => { if (stage === "offer" && !["offer", "hired"].includes(normalizedStatus)) onStatusChanged(applicant.application_id, "offer"); }}
        />
      )}
    </div>
  );
}

function KanbanCard({ applicant, onOpen, test }) {
  return (
    <div
      className="card"
      onClick={() => onOpen(applicant)}
      style={{ padding: "0.6rem 0.75rem", marginBottom: "0.5rem", cursor: "pointer" }}
    >
      <p style={{ fontWeight: 600, fontSize: 13, margin: 0 }}>{applicant.name}</p>
      <LetterChip letters={applicant.letters} />
      {test && test.status !== "in_progress" && (
        <p style={{ margin: "4px 0 0", fontSize: 11.5, fontWeight: 700, color: test.knocked_out ? "#B42318" : test.passed ? "#1E8E5A" : "#B7791F" }}>
          {test.knocked_out ? "Screened out" : `${Math.round(test.percent || 0)}% · #${test.rank}`}
          {test.warnings > 0 ? ` · ${test.warnings}⚠` : ""}
        </p>
      )}
    </div>
  );
}

function JobApplicantsPanel({ job, token, onBack }) {
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openApplicant, setOpenApplicant] = useState(null);
  const [tab, setTab] = useState("pipeline");
  const [showBuilder, setShowBuilder] = useState(false);
  const [tests, setTests] = useState({});
  const [hasTest, setHasTest] = useState(false);
  const [testVersion, setTestVersion] = useState(0);

  useEffect(() => {
    fetch(`${API_BASE}/assessments/job/${job.id}/results`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        setHasTest(!!(data && data.assessment));
        setTests(Object.fromEntries(((data && data.results) || []).map((r) => [r.application_id, r])));
      })
      .catch(() => {});
  }, [job.id, token, testVersion]);

  useEffect(() => {
    setLoading(true);
    fetch(`${API_BASE}/jobs/${job.id}/applicants`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.json())
      .then((data) => setApplicants(data.applicants || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [job.id, token]);

  function handleStatusChanged(applicationId, newStatus) {
    setApplicants((prev) => prev.map((a) => (a.application_id === applicationId ? { ...a, status: newStatus } : a)));
  }

  return (
    <div>
      <button className="btn-link" onClick={onBack}>← Back to my jobs</button>
      <h2 className="page-title">{job.title} — Applicants</h2>
      {job.job_code && <p className="hint" style={{ marginTop: -6 }}>Job ID <b style={{ fontFamily: "ui-monospace, Menlo, monospace", color: "#3F31B5" }}>{job.job_code}</b></p>}

      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center", margin: "0.75rem 0 0.25rem" }}>
        <button className={tab === "pipeline" ? "btn-primary" : ""} onClick={() => setTab("pipeline")}>Pipeline</button>
        <button className={tab === "ranking" ? "btn-primary" : ""} onClick={() => setTab("ranking")}>Assessment ranking</button>
        <button style={{ marginLeft: "auto" }} onClick={() => setShowBuilder(true)}>
          {hasTest ? "Edit Natasha assessment" : "+ Add Natasha assessment"}
        </button>
      </div>

      {tab === "ranking" && !loading && (
        <div style={{ marginTop: "1rem" }}>
          <AssessmentRanking
            key={testVersion}
            job={job}
            token={token}
            apiBase={API_BASE}
            applicants={applicants}
            onStatusChanged={handleStatusChanged}
            onOpenApplicant={setOpenApplicant}
            onEdit={() => setShowBuilder(true)}
          />
        </div>
      )}

      {loading && <p className="empty-state">Loading applicants...</p>}
      {error && <p className="msg-error">{error}</p>}
      {tab === "pipeline" && !loading && applicants.length === 0 && <p className="empty-state">No applicants yet.</p>}

      {tab === "pipeline" && !loading && applicants.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: "12px", marginTop: "1rem" }}>
          {PIPELINE_STAGES.map((stage) => {
            const inStage = applicants.filter((a) => {
              const norm = a.status === "pending" ? "applied" : a.status === "accepted" ? "hired" : a.status;
              return norm === stage;
            });
            return (
              <div key={stage} style={{ background: "var(--bg, #F5F4FC)", borderRadius: "12px", padding: "10px" }}>
                <p className="hint" style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                  {stageLabel(stage)} <span>{inStage.length}</span>
                </p>
                {inStage.map((a) => (
                  <KanbanCard key={a.application_id} applicant={a} onOpen={setOpenApplicant} test={tests[a.application_id]} />
                ))}
              </div>
            );
          })}
        </div>
      )}

      {openApplicant && (
        <ApplicantDetailModal
          applicant={openApplicant}
          jobId={job.id}
          token={token}
          onClose={() => setOpenApplicant(null)}
          onStatusChanged={handleStatusChanged}
        />
      )}

      {showBuilder && (
        <AssessmentBuilder
          job={job}
          token={token}
          apiBase={API_BASE}
          onClose={() => setShowBuilder(false)}
          onSaved={() => setTestVersion((v) => v + 1)}
        />
      )}
    </div>
  );
}

function MatchedCandidatesPanel({ job, token, onBack }) {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    fetch(`${API_BASE}/jobs/${job.id}/matches`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.json())
      .then((data) => setMatches(data.matches || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [job.id, token]);

  return (
    <div>
      <button className="btn-link" onClick={onBack}>← Back to my jobs</button>
      <h2 className="page-title">{job.title} — Suggested candidates</h2>
      <p className="card-desc" style={{ marginBottom: "1rem" }}>
        Ranked by skills, experience, salary, location, and field of study match.
      </p>

      {loading && <p className="empty-state">Finding matches...</p>}
      {error && <p className="msg-error">{error}</p>}
      {!loading && matches.length === 0 && <p className="empty-state">No strong matches found yet.</p>}

      {matches.map((m) => (
        <div key={m.candidate_id} className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <div>
            <p style={{ margin: 0, fontWeight: 600, fontSize: 15 }}>{m.name}</p>
            <p className="card-meta" style={{ margin: "4px 0 0" }}>
              {m.designation}{m.current_company && ` at ${m.current_company}`}
              {m.location && ` · ${m.location}`}
            </p>
            <p className="card-meta" style={{ margin: "2px 0 0", fontSize: 12.5 }}>
              {m.years_of_experience && `${m.years_of_experience} yrs`}
              {m.expected_ctc && ` · Expects ${m.expected_ctc}`}
            </p>
          </div>
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                width: 48, height: 48, borderRadius: "50%",
                background: m.match_score >= 70 ? "var(--bg-success, #E1F5EE)" : m.match_score >= 40 ? "var(--bg-warning, #FAEEDA)" : "var(--bg, #F5F4FC)",
                color: m.match_score >= 70 ? "#0F6E56" : m.match_score >= 40 ? "#854F0B" : "var(--text-secondary, #666)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontWeight: 700, fontSize: 14,
              }}
            >
              {m.match_score}%
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}



function EditJobModal({ job, token, onClose, onSaved }) {
  const [form, setForm] = useState({
    title: job.title || "",
    description: job.description || "",
    company_name: job.company_name || "",
    location: job.location || "",
    employment_type: job.employment_type || "",
    skills_required: job.skills_required || "",
    experience_required: job.experience_required || "",
    salary: job.salary || "",
    domain: job.domain || "",
    responsibilities: job.responsibilities || "",
    shift: job.shift || "",
    work_mode: job.work_mode || "",
    benefits: job.benefits || "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSave = () => {
    setSaving(true);
    setError("");
    fetch(`${API_BASE}/jobs/${job.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(form),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to update job");
        return res.json();
      })
      .then((updated) => {
        onSaved(updated);
        onClose();
      })
      .catch((err) => setError(err.message))
      .finally(() => setSaving(false));
  };

  return (
    <div
      style={{
        position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
        background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center",
        justifyContent: "center", zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        className="card"
        style={{ maxWidth: 480, width: "90%", maxHeight: "85vh", overflowY: "auto" }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 style={{ marginTop: 0 }}>Edit Job</h3>

        {error && <p className="msg-error">{error}</p>}

        <label className="hint">Title</label>
        <input value={form.title} onChange={handleChange("title")} style={{ width: "100%", marginBottom: 10 }} />

        <label className="hint">Description</label>
        <textarea
          value={form.description}
          onChange={handleChange("description")}
          rows={4}
          style={{ width: "100%", marginBottom: 10 }}
        />

        <label className="hint">Company Name</label>
        <input value={form.company_name} onChange={handleChange("company_name")} style={{ width: "100%", marginBottom: 10 }} />

        <label className="hint">Location</label>
        <input value={form.location} onChange={handleChange("location")} style={{ width: "100%", marginBottom: 10 }} />

        <label className="hint">Employment Type</label>
        <input value={form.employment_type} onChange={handleChange("employment_type")} style={{ width: "100%", marginBottom: 10 }} />

        <label className="hint">Skills Required (comma-separated)</label>
        <input value={form.skills_required} onChange={handleChange("skills_required")} style={{ width: "100%", marginBottom: 10 }} />

        <label className="hint">Experience Required</label>
        <input value={form.experience_required} onChange={handleChange("experience_required")} style={{ width: "100%", marginBottom: 10 }} />

        <label className="hint">Salary</label>
        <input value={form.salary} onChange={handleChange("salary")} style={{ width: "100%", marginBottom: 10 }} />

        <label className="hint">Domain</label>
        <input value={form.domain} onChange={handleChange("domain")} style={{ width: "100%", marginBottom: 10 }} />

        <ResponsibilitiesField value={form.responsibilities} domain={form.domain} onChange={(v) => setForm((f) => ({ ...f, responsibilities: v }))} labelStyle={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 }} />
        <ShiftBenefitsFields
          workMode={form.work_mode}
          onWorkMode={(v) => setForm((f) => ({ ...f, work_mode: v }))}
          shift={form.shift}
          onShift={(v) => setForm((f) => ({ ...f, shift: v }))}
          benefits={form.benefits}
          onBenefits={(v) => setForm((f) => ({ ...f, benefits: v }))}
          labelStyle={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 }}
        />
        <div style={{ height: 8 }} />

        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <button onClick={onClose} disabled={saving}>Cancel</button>
          <button onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ===== RECRUITER_DASHBOARD_START ===== */
function RecruiterDashboard({ token, onSessionExpired }) {
  const [myJobs, setMyJobs] = useState([]);
  const [jobStats, setJobStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedJob, setSelectedJob] = useState(null);
  const [matchesJob, setMatchesJob] = useState(null);
  const [editingJob, setEditingJob] = useState(null);
  const [statusUpdating, setStatusUpdating] = useState(null);
  const [jobFilter, setJobFilter] = useState("active");
  const [jobQuery, setJobQuery] = useState("");

  useEffect(() => {
    setLoading(true);
    fetch(`${API_BASE}/jobs/mine/list`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          if (res.status === 401) {
            const err = new Error("Your session has expired. Taking you to the login page...");
            err.expired = true;
            throw err;
          }
          throw new Error(data.detail || "Failed to load your jobs");
        }
        return data;
      })
      .then((data) => {
        setMyJobs(data);
        Promise.all(
          data.map((job) =>
            fetch(`${API_BASE}/jobs/${job.id}/applicants`, { headers: { Authorization: `Bearer ${token}` } })
              .then((res) => res.json())
              .then((d) => ({ id: job.id, applicants: d.applicants || [] }))
              .catch(() => ({ id: job.id, applicants: [] }))
          )
        ).then((results) => {
          const stats = {};
          results.forEach((r) => {
            const counts = [0, 0, 0, 0, 0];
            r.applicants.forEach((a) => {
              const norm = a.status === "pending" ? "applied" : a.status === "accepted" ? "hired" : a.status;
              const idx = PIPELINE_STAGES.indexOf(norm);
              if (idx !== -1) counts[idx] += 1;
            });
            stats[r.id] = counts;
          });
          setJobStats(stats);
        });
      })
      .catch((err) => {
        setError(err.message);
        if (err.expired && onSessionExpired) setTimeout(onSessionExpired, 1500);
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleToggleStatus = (job) => {
    setStatusUpdating(job.id);
    fetch(`${API_BASE}/jobs/${job.id}/status`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((result) => {
        setMyJobs((prev) =>
          prev.map((j) => (j.id === job.id ? { ...j, is_active: result.is_active } : j))
        );
      })
      .catch((err) => setError(err.message))
      .finally(() => setStatusUpdating(null));
  };

  const handleJobSaved = (updatedJob) => {
    setMyJobs((prev) => prev.map((j) => (j.id === updatedJob.id ? updatedJob : j)));
  };

  if (matchesJob) {
    return <MatchedCandidatesPanel job={matchesJob} token={token} onBack={() => setMatchesJob(null)} />;
  }
  if (selectedJob) {
    return <JobApplicantsPanel job={selectedJob} token={token} onBack={() => setSelectedJob(null)} />;
  }

  const activeJobs = myJobs.filter((j) => j.is_active !== false);
  const inactiveJobs = myJobs.filter((j) => j.is_active === false);
  const needle = jobQuery.trim().toLowerCase();
  // Searching looks through all jobs (active and inactive) by Job ID, title, location or company
  const listed = needle
    ? myJobs.filter((j) => [j.job_code, j.title, j.location, j.company_name].filter(Boolean).join(" ").toLowerCase().includes(needle))
    : jobFilter === "active" ? activeJobs : inactiveJobs;
  const stageTotal = (i) => myJobs.reduce((sum, j) => sum + ((jobStats[j.id] || [])[i] || 0), 0);
  const totalApplicants = myJobs.reduce(
    (sum, j) => sum + (jobStats[j.id] || []).reduce((a, b) => a + b, 0),
    0
  );
  const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

  const stats = [
    { label: "Active jobs", value: activeJobs.length, note: `${inactiveJobs.length} inactive` },
    { label: "Total applicants", value: totalApplicants, note: `across ${plural(myJobs.length, "job post")}` },
    { label: "Shortlisted", value: stageTotal(1), note: "waiting for interview" },
    { label: "In interview", value: stageTotal(2), note: "schedule from Interviews" },
  ];

  return (
    <div className="rd-wrap">
      {error && <p className="msg-error">{error}</p>}

      {editingJob && (
        <EditJobModal
          job={editingJob}
          token={token}
          onClose={() => setEditingJob(null)}
          onSaved={handleJobSaved}
        />
      )}

      {!error && (
        <>
          <div className="rd-stats">
            {stats.map((s) => (
              <div className="rd-stat" key={s.label}>
                <div className="rd-stat-label">{s.label}</div>
                <div className="rd-stat-value">{loading ? "–" : s.value}</div>
                <div className="rd-stat-note">{s.note}</div>
              </div>
            ))}
          </div>

          <div className="rd-panel">
            <div className="rd-panel-head">
              <h2>Your job posts</h2>
              <label style={{ flex: "1 1 240px", maxWidth: 380, display: "flex", alignItems: "center", gap: 8, border: "1px solid #D9D7EA", borderRadius: 10, padding: "0 12px", minHeight: 40, background: "#fff" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#55536E" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                <input
                  aria-label="Search your jobs"
                  value={jobQuery}
                  onChange={(e) => setJobQuery(e.target.value)}
                  placeholder="Search by Job ID, title or location"
                  style={{ flex: 1, border: 0, outline: "none", font: "inherit", fontSize: 14, minWidth: 0, background: "transparent" }}
                />
                {jobQuery && <button type="button" aria-label="Clear search" onClick={() => setJobQuery("")} style={{ border: 0, background: "none", cursor: "pointer", color: "#55536E", fontSize: 14 }}>✕</button>}
              </label>
              <div className="rd-tabs" role="tablist" aria-label="Filter job posts">
                <button
                  role="tab"
                  aria-selected={jobFilter === "active"}
                  className={jobFilter === "active" ? "on" : ""}
                  onClick={() => setJobFilter("active")}
                >
                  Active ({activeJobs.length})
                </button>
                <button
                  role="tab"
                  aria-selected={jobFilter === "inactive"}
                  className={jobFilter === "inactive" ? "on" : ""}
                  onClick={() => setJobFilter("inactive")}
                >
                  Inactive ({inactiveJobs.length})
                </button>
              </div>
            </div>

            {loading && <p className="rd-empty">Loading your jobs...</p>}
            {!loading && needle && (
              <p className="hint" style={{ margin: "0 0 8px" }}>{listed.length} job{listed.length === 1 ? "" : "s"} match “{jobQuery.trim()}” (active and inactive)</p>
            )}
            {!loading && listed.length === 0 && (
              <p className="rd-empty">
                {needle ? "No job matches that Job ID, title or location." : myJobs.length === 0
                  ? "You haven't posted any jobs yet. Use “Post a job” to get started."
                  : jobFilter === "active"
                  ? "No active jobs right now."
                  : "No inactive jobs."}
              </p>
            )}

            {!loading && listed.length > 0 && (
              <div className="rd-table-head" aria-hidden="true">
                <div>Job</div>
                <div>Location</div>
                <div>Hiring pipeline</div>
                <div>Applicants</div>
                <div />
              </div>
            )}

            {!loading &&
              listed.map((job) => {
                const stages = jobStats[job.id] || [0, 0, 0, 0, 0];
                const total = stages.reduce((a, b) => a + b, 0);
                return (
                  <div
                    key={job.id}
                    className="rd-row"
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedJob(job)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") setSelectedJob(job);
                    }}
                  >
                    <div className="rd-job">
                      <div className="rd-job-title">{job.title}</div>
                      <div className="rd-job-sub">
                        {job.job_code && <span style={{ fontFamily: "ui-monospace, Menlo, monospace", fontSize: 11.5, fontWeight: 700, background: "#ECEAFD", color: "#3F31B5", borderRadius: 6, padding: "2px 7px", marginRight: 8, whiteSpace: "nowrap" }}>{job.job_code}</span>}
                        {[job.company_name, job.employment_type, needle && job.is_active === false ? "Inactive" : null].filter(Boolean).join(" · ")}
                      </div>
                    </div>
                    <div className="rd-loc">{job.location}</div>
                    <div className="rd-pipe">
                      {PIPELINE_STAGES.map((stage, i) => (
                        <div key={stage} className={"rd-stage" + (stages[i] > 0 ? " on" : "")}>
                          <b>{stages[i]}</b>
                          <span>{stage === "shortlisted" ? "Shortlist" : stageLabel(stage)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="rd-count">{plural(total, "applicant")}</div>
                    <div className="rd-actions" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                      <ShareJobButton job={job} />
                      <JobActionsMenu
                        job={job}
                        onEdit={setEditingJob}
                        onToggleStatus={handleToggleStatus}
                        statusUpdating={statusUpdating}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </>
      )}
    </div>
  );
}
/* ===== RECRUITER_DASHBOARD_END ===== */

function MyApplications({ token, onBack }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    fetch(`${API_BASE}/candidates/my-applications`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.json())
      .then((data) => setApplications(data.applications || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <div>
      {onBack && <button className="btn-link" onClick={onBack}>← Back to profile</button>}
      <h2 className="page-title shell-dup-title">My Applications</h2>

      {loading && <p className="empty-state">Loading your applications...</p>}
      {error && <p className="msg-error">{error}</p>}
      {!loading && applications.length === 0 && <p className="empty-state">You haven't applied to any jobs yet.</p>}

      {applications.map((app) => (
        <div key={app.application_id} className="card">
          <h2>{app.job_title}</h2>
          <p className="card-meta">{app.company_name} · {app.location} · {app.employment_type}</p>
          {app.status ? (
            <span className={`status-line ${app.status}`}>
              <span className={`status-dot ${app.status}`}></span>
              {app.status}
            </span>
          ) : (
            <span className="hint">Status not available yet</span>
          )}
        </div>
      ))}
    </div>
  );
}

const RESUME_TYPES = {
  "application/pdf": "PDF",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "DOCX",
};

function MyResume({ token, onBack, embedded = false, onProfileUpdated }) {
  const [hasResume, setHasResume] = useState(null);
  const [suggestions, setSuggestions] = useState(null);
  const [reading, setReading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [inputKey, setInputKey] = useState(0);

  function checkResumeExists() {
    setChecking(true);
    fetch(`${API_BASE}/candidates/me/resume`, { method: "GET", headers: { Authorization: `Bearer ${token}` } })
      .then((res) => { setHasResume(res.ok); })
      .catch(() => setHasResume(false))
      .finally(() => setChecking(false));
  }

  useEffect(() => {
    checkResumeExists();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  function pickFile(f) {
    setError("");
    setMessage("");
    if (!f) { setFile(null); return; }
    if (!RESUME_TYPES[f.type]) { setError("Please choose a PDF or Word (.docx) file."); setFile(null); return; }
    if (f.size > 5 * 1024 * 1024) { setError("That file is bigger than 5 MB."); setFile(null); return; }
    setFile(f);
  }

  async function handleUpload(e) {
    e.preventDefault();
    if (!file) return;

    setError("");
    setMessage("");
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(`${API_BASE}/candidates/me/resume`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Failed to upload resume");

      setMessage(hasResume ? "Resume replaced." : "Resume uploaded.");
      setFile(null);
      setInputKey((k) => k + 1);
      setHasResume(true);
      if (Array.isArray(data.suggestions) && data.suggestions.length > 0) {
        setSuggestions(data.suggestions);
      } else if (data.text_found === false) {
        setMessage("Resume uploaded. We couldn't read text from it (it may be a scanned image), so please fill your profile by hand.");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function readExistingResume() {
    setError("");
    setMessage("");
    setReading(true);
    try {
      const res = await fetch(`${API_BASE}/candidates/me/resume/parsed`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Couldn't read your resume");
      if (!data.text_found) setMessage("We couldn't read text from your resume. Try uploading it again as a PDF or .docx.");
      else setSuggestions(data.suggestions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setReading(false);
    }
  }

  async function handleDownload() {
    setError("");
    setDownloading(true);
    try {
      const res = await fetch(`${API_BASE}/candidates/me/resume`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || "Failed to download resume");
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = blob.type.includes("word") ? "resume.docx" : "resume.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className={embedded ? "" : "cp-page"}>
      {!embedded && <h2 className="page-title shell-dup-title">My Resume</h2>}

      <section className="cp-section">
        <div className="cp-section-head">
          <h2>Resume</h2>
          {!checking && (
            <span className={"cp-badge " + (hasResume ? "ok" : "warn")}>
              {hasResume ? "On file" : "Not uploaded"}
            </span>
          )}
        </div>

        {checking ? (
          <p className="hint">Checking your resume...</p>
        ) : hasResume ? (
          <div className="cp-file-row">
            <div className="cp-file-icon" aria-hidden="true">PDF</div>
            <div className="cp-file-text">
              <strong>Your resume</strong>
              <span>Recruiters can download this when they view your profile.</span>
            </div>
            <button type="button" className="cp-btn" onClick={handleDownload} disabled={downloading}>
              {downloading ? "Downloading..." : "Download"}
            </button>
            {!suggestions && (
              <button type="button" className="cp-btn" onClick={readExistingResume} disabled={reading}>
                {reading ? "Reading..." : "Fill profile from resume"}
              </button>
            )}
          </div>
        ) : (
          <p className="cp-muted">Recruiters look for a resume first. Upload one to get noticed.</p>
        )}

        {suggestions && (
          <ResumeSuggestions
            suggestions={suggestions}
            token={token}
            apiBase={API_BASE}
            onClose={() => setSuggestions(null)}
            onApplied={(updated, n) => {
              setSuggestions(null);
              setMessage(`${n} detail${n === 1 ? "" : "s"} added to your profile.`);
              if (onProfileUpdated) onProfileUpdated(updated);
            }}
          />
        )}

        <form onSubmit={handleUpload} className="cp-upload">
          <label className="cp-drop" htmlFor="cp-resume-input">
            <span className="cp-drop-title">{file ? file.name : hasResume ? "Choose a new file to replace it" : "Choose your resume (PDF or Word)"}</span>
            <span className="cp-drop-hint">{file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : "PDF or .docx, up to 5 MB. We'll read it and offer to fill your profile."}</span>
            <input
              key={inputKey}
              id="cp-resume-input"
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={(e) => pickFile(e.target.files[0] || null)}
            />
          </label>
          {error && <p className="msg-error">{error}</p>}
          {message && <p className="msg-success">{message}</p>}
          <button type="submit" className="cp-btn cp-btn-primary" disabled={uploading || !file}>
            {uploading ? "Uploading..." : hasResume ? "Replace resume" : "Upload resume"}
          </button>
        </form>
      </section>
    </div>
  );
}

function calculateProfileCompletion(profile) {
  if (!profile) return 0;
  const fields = [
    profile.full_name,
    profile.email,
    profile.mobile_number,
    profile.location,
    profile.designation,
    profile.current_company,
    profile.years_of_experience,
    profile.current_ctc,
    profile.expected_ctc,
    profile.notice_period,
    profile.resume_headline,
    profile.skills,
    profile.education_level,
    profile.field_of_study,
    profile.resume_file,
    profile.mother_tongue,
    profile.languages_known,
    profile.preferred_locations,
    profile.institution_name,
    profile.profile_picture_file,
  ];
  const filled = fields.filter((f) => f !== null && f !== undefined && f !== "").length;
  return Math.round((filled / fields.length) * 100);
}

function getInitials(name) {
  if (!name) return "?";
  const parts = name.trim().split(" ").filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function DeleteAccountFlow({ token, endpoint, description, requirePassword = false }) {
  const [step, setStep] = useState("closed"); // "closed" | "confirm" | "success"
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [doneText, setDoneText] = useState("");

  const handleConfirmDelete = () => {
    setDeleting(true);
    setError("");
    fetch(`${API_BASE}${endpoint}`, requirePassword
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ password: confirmText }),
        }
      : { method: "DELETE", headers: { Authorization: `Bearer ${token}` } })
      .then(async (res) => {
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(typeof data.detail === "string" ? data.detail : "Failed to delete account");
        }
        const data = await res.json().catch(() => ({}));
        setDoneText(typeof data.detail === "string" ? data.detail : "");
        setStep("success");
      })
      .catch((err) => setError(err.message))
      .finally(() => setDeleting(false));
  };

  const handleReturnHome = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("candidate_token");
    localStorage.removeItem("recruiter_token");
    window.location.href = "/";
  };

  const overlay = {
    position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
    background: "rgba(23,21,59,0.55)", display: "flex", alignItems: "center",
    justifyContent: "center", zIndex: 1000, padding: 16,
  };

  return (
    <section className="cp-section cp-danger">
      <div className="cp-section-head">
        <h2>Delete account</h2>
      </div>
      <p className="cp-muted">
        {description || "This permanently removes your profile, resume and all your applications. Recruiters will no longer see you."}{" "}
        Your account is hidden straight away and erased after 30 days, so you can log in and change your mind until then.
      </p>
      <button type="button" className="cp-btn cp-btn-danger-outline" onClick={() => { setConfirmText(""); setStep("confirm"); }}>
        Delete my account
      </button>

      {step === "confirm" && createPortal(
        <div style={overlay} onClick={() => !deleting && setStep("closed")}>
          <div className="cp-modal" role="dialog" aria-modal="true" aria-labelledby="cp-del-title" onClick={(e) => e.stopPropagation()}>
            <h3 id="cp-del-title">Delete your account?</h3>
            <p className="cp-muted">
              {description || "Your profile, resume and applications will be removed for good."} It's erased after 30 days, and after that it can't be undone.
            </p>
            <label className="cp-label" htmlFor="cp-del-confirm">
              {requirePassword ? "Enter your password to confirm" : <>Type <strong>DELETE</strong> to confirm</>}
            </label>
            <input
              id="cp-del-confirm"
              className="cp-input"
              type={requirePassword ? "password" : "text"}
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              autoComplete="off"
            />
            {error && <p className="msg-error">{error}</p>}
            <div className="cp-modal-actions">
              <button type="button" className="cp-btn" onClick={() => setStep("closed")} disabled={deleting}>Cancel</button>
              <button
                type="button"
                className="cp-btn cp-btn-danger"
                onClick={handleConfirmDelete}
                disabled={deleting || (requirePassword ? confirmText === "" : confirmText.trim().toUpperCase() !== "DELETE")}
              >
                {deleting ? "Deleting..." : "Delete account"}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {step === "success" && createPortal(
        <div style={overlay}>
          <div className="cp-modal" role="dialog" aria-modal="true" style={{ textAlign: "center" }}>
            <h3>Account scheduled for deletion</h3>
            <p className="cp-muted">{doneText || "Your account will be permanently deleted in 30 days."} You'll now be signed out.</p>
            <button type="button" className="cp-btn cp-btn-primary" onClick={handleReturnHome}>Return to home</button>
          </div>
        </div>,
        document.body
      )}
    </section>
  );
}

const INDIAN_LANGUAGES = [
  "Tamil", "Telugu", "Kannada", "Malayalam", "Hindi", "English", "Marathi", "Bengali",
  "Gujarati", "Odia", "Punjabi", "Urdu", "Assamese", "Konkani", "Tulu", "Sanskrit",
];

function buildProfileSummary(p) {
  if (!p) return "";
  const has = (v) => v !== null && v !== undefined && String(v).trim() !== "";
  const name = has(p.full_name) ? p.full_name.trim() : "This candidate";
  const first = name.split(" ")[0];
  const parts = [];

  let opener = name;
  if (has(p.designation)) {
    opener += ` is ${/^[aeiou]/i.test(p.designation.trim()) ? "an" : "a"} ${p.designation.trim()}`;
    if (has(p.current_company)) opener += ` at ${p.current_company.trim()}`;
  } else if (has(p.current_company)) {
    opener += ` works at ${p.current_company.trim()}`;
  } else {
    opener += " is looking for a new role";
  }
  const yrs = parseFloat(p.years_of_experience);
  if (!isNaN(yrs)) {
    opener += yrs === 0 ? " and is a fresher" : ` with ${yrs} year${yrs === 1 ? "" : "s"} of experience`;
  }
  if (has(p.location)) opener += `, based in ${p.location.trim()}`;
  parts.push(opener + ".");

  if (has(p.education_level)) {
    parts.push(`${first} holds a ${p.education_level.trim()} qualification${has(p.field_of_study) ? ` in ${p.field_of_study.trim()}` : ""}.`);
  }

  const skills = (p.skills || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (skills.length) {
    const top = skills.slice(0, 5);
    const list = top.length > 1 ? `${top.slice(0, -1).join(", ")} and ${top[top.length - 1]}` : top[0];
    parts.push(`Key skills include ${list}.`);
  }

  if (has(p.mother_tongue) || has(p.languages_known)) {
    const others = (p.languages_known || "").split(",").map((s) => s.trim()).filter(Boolean)
      .filter((l) => l.toLowerCase() !== (p.mother_tongue || "").trim().toLowerCase());
    const langs = [has(p.mother_tongue) ? `${p.mother_tongue.trim()} (mother tongue)` : null, ...others].filter(Boolean);
    const list = langs.length > 1 ? `${langs.slice(0, -1).join(", ")} and ${langs[langs.length - 1]}` : langs[0];
    parts.push(`${first} speaks ${list}.`);
  }

  if (has(p.preferred_locations)) {
    parts.push(`Prefers to work in ${p.preferred_locations.trim()}${p.willing_to_relocate ? " and is open to relocating" : ""}.`);
  } else if (p.willing_to_relocate) {
    parts.push(`${first} is open to relocating.`);
  }

  const avail = [];
  const notice = formatNotice(p.notice_period);
  if (notice) {
    const days = notice.match(/^(\d+) days notice$/);
    avail.push(
      notice === "Immediate joiner"
        ? "can join immediately"
        : days
        ? `has a ${days[1]}-day notice period`
        : `has a notice period of ${notice.replace(/ notice$/, "")}`
    );
  }
  const exp = formatCtc(p.expected_ctc);
  if (exp) avail.push(`is expecting ${exp.replace(/ expected$/, "")}`);
  if (avail.length) parts.push(`${first} ${avail.join(" and ")}.`);

  return parts.join(" ");
}

function CandidateProfile({ token }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [file, setFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const [uploadError, setUploadError] = useState("");

  const [editing, setEditing] = useState(false);
  const EMPTY_FORM = {
    full_name: "",
    email: "",
    mobile_number: "",
    location: "",
    designation: "",
    current_company: "",
    years_of_experience: "",
    current_ctc: "",
    expected_ctc: "",
    notice_period: "",
    education_level: "",
    field_of_study: "",
    skills: "",
    resume_headline: "",
    mother_tongue: "",
    languages_known: "",
    preferred_locations: "",
    willing_to_relocate: false,
    job_type_preference: "",
    institution_name: "",
    graduation_year: "",
    certifications: "",
    technical_skills: "",
    linkedin_url: "",
    job_alerts_opt_in: false,
  };
  const [form, setForm] = useState(EMPTY_FORM);

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  function fillForm(data) {
    setForm({
      full_name: data.full_name || "",
      email: data.email || "",
      mobile_number: data.mobile_number || "",
      location: data.location || "",
      designation: data.designation || "",
      current_company: data.current_company || "",
      years_of_experience: data.years_of_experience ?? "",
      current_ctc: data.current_ctc ?? "",
      expected_ctc: data.expected_ctc ?? "",
      notice_period: data.notice_period || "",
      education_level: data.education_level || "",
      field_of_study: data.field_of_study || "",
      skills: data.skills || "",
      resume_headline: data.resume_headline || "",
      mother_tongue: data.mother_tongue || "",
      languages_known: data.languages_known || "",
      preferred_locations: data.preferred_locations || "",
      willing_to_relocate: !!data.willing_to_relocate,
      job_type_preference: data.job_type_preference || "",
      institution_name: data.institution_name || "",
      graduation_year: data.graduation_year || "",
      certifications: data.certifications || "",
      technical_skills: data.technical_skills || "",
      linkedin_url: data.linkedin_url || "",
      job_alerts_opt_in: data.job_alerts_opt_in || false,
    });
  }

  function loadProfile() {
    setLoading(true);
    fetch(`${API_BASE}/candidates/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.detail || "Could not load your profile");
        return data;
      })
      .then((data) => {
        setProfile(data);
        fillForm(data);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const [ownPhoto, setOwnPhoto] = useState(null);
  useEffect(() => {
    let objectUrl = null;
    fetch(`${API_BASE}/candidates/me/profile-picture`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (blob && blob.type.startsWith("image/")) {
          objectUrl = URL.createObjectURL(blob);
          setOwnPhoto(objectUrl);
        }
      })
      .catch(() => {});
    return () => { if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [token]);

  useEffect(() => {
    if (!file) { setPhotoPreview(null); return undefined; }
    const u = URL.createObjectURL(file);
    setPhotoPreview(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  async function handleUploadPicture(e) {
    e.preventDefault();
    if (!file) return;

    setUploadError("");
    setUploadMessage("");
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(`${API_BASE}/candidates/me/profile-picture`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Failed to upload profile picture");

      setUploadMessage("Profile photo updated.");
      setOwnPhoto(URL.createObjectURL(file));
    } catch (err) {
      setUploadError(err.message);
    } finally {
      setUploading(false);
    }
  }

  function handleFormChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    setSaveError("");
    setSaveMessage("");
    setSaving(true);

    try {
      const res = await fetch(`${API_BASE}/candidates/me`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Failed to update profile");

      setProfile(data);
      fillForm(data);
      const dropped = ["skills", "resume_headline", "mother_tongue", "languages_known"].filter(
        (k) => (form[k] || "").trim() !== "" && (data[k] || "").trim() !== (form[k] || "").trim()
      );
      setSaveMessage(
        dropped.length
          ? "Profile saved, but some new fields weren't stored. Deploy the latest backend update and save again."
          : "Profile saved."
      );
      setEditing(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="hint">Loading profile...</p>;
  if (error) return <p className="msg-error">{error}</p>;
  if (!profile) return null;

  const completion = calculateProfileCompletion(profile);
  const initials = getInitials(profile.full_name);
  const summary = buildProfileSummary(profile);
  const skills = (profile.skills || "").split(",").map((s) => s.trim()).filter(Boolean);
  const techSkills = (profile.technical_skills || "").split(",").map((s) => s.trim()).filter(Boolean);
  function openField(id) {
    if (id === "cp-resume") {
      document.getElementById("cp-resume")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    setSaveMessage("");
    setEditing(true);
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); el.focus({ preventScroll: true }); }
    }, 150);
  }
  const roleLine = [profile.designation, profile.current_company].filter(Boolean).join(" · ");
  const ctc = formatCtc(profile.current_ctc);
  const quick = [
    { label: "Experience", value: isBlankValue(profile.years_of_experience) ? "—" : `${profile.years_of_experience} yrs` },
    { label: "Notice period", value: formatNotice(profile.notice_period) || "—" },
    { label: "Expected", value: (formatCtc(profile.expected_ctc) || "—").replace(/ expected$/, "") },
  ];

  const details = [
    ["Email", profile.email],
    ["Mobile", profile.mobile_number],
    ["Location", profile.location],
    ["Current company", profile.current_company],
    ["Current salary", ctc ? ctc.replace(/ expected$/, "") : null],
    ["Education", profile.education_level ? `${profile.education_level}${profile.field_of_study ? ` · ${profile.field_of_study}` : ""}` : null],
    ["College / institute", [profile.institution_name, profile.graduation_year].filter(Boolean).join(" · ")],
    ["Mother tongue", profile.mother_tongue],
    ["Other languages", profile.languages_known],
    ["Preferred locations", profile.preferred_locations],
    ["Job type", profile.job_type_preference],
    ["Willing to relocate", profile.willing_to_relocate == null ? null : profile.willing_to_relocate ? "Yes" : "No"],
    ["LinkedIn", profile.linkedin_url],
    ["Certifications", profile.certifications],
  ].filter(([, v]) => !isBlankValue(v));

  if (editing) {
    return (
      <div className="cp-page">
        <h2 className="page-title shell-dup-title">My Profile</h2>
        <form onSubmit={handleSaveProfile} className="cp-edit">
          <div className="cp-edit-head">
            <div>
              <h2>Edit profile</h2>
              <p className="cp-muted">Fields marked * are required.</p>
            </div>
          </div>

          <section className="cp-section">
            <h3 className="cp-group-title">Personal details</h3>
            <div className="cp-grid">
              <div className="field">
                <label htmlFor="cp-name">Full name *</label>
                <input id="cp-name" value={form.full_name} onChange={(e) => handleFormChange("full_name", e.target.value)} required />
              </div>
              <div className="field">
                <label htmlFor="cp-email">Email *</label>
                <input id="cp-email" type="email" value={form.email} onChange={(e) => handleFormChange("email", e.target.value)} required />
              </div>
              <div className="field">
                <label htmlFor="cp-mobile">Mobile number *</label>
                <input id="cp-mobile" inputMode="numeric" value={form.mobile_number} onChange={(e) => handleFormChange("mobile_number", e.target.value.replace(/\D/g, "").slice(0, 10))} required pattern="[0-9]{10}" title="10-digit mobile number" />
              </div>
              <div className="field">
                <label htmlFor="cp-loc">Location</label>
                <input id="cp-loc" value={form.location} onChange={(e) => handleFormChange("location", e.target.value)} placeholder="e.g. Hosur" />
              </div>
            </div>
          </section>

          <section className="cp-section">
            <h3 className="cp-group-title">Work</h3>
            <div className="cp-grid">
              <div className="field">
                <label htmlFor="cp-des">Current role</label>
                <input id="cp-des" value={form.designation} onChange={(e) => handleFormChange("designation", e.target.value)} placeholder="e.g. CNC Operator" />
              </div>
              <div className="field">
                <label htmlFor="cp-co">Current company</label>
                <input id="cp-co" value={form.current_company} onChange={(e) => handleFormChange("current_company", e.target.value)} placeholder="e.g. Tata Motors" />
              </div>
              <div className="field">
                <label htmlFor="cp-yrs">Years of experience</label>
                <input id="cp-yrs" inputMode="decimal" value={form.years_of_experience} onChange={(e) => handleFormChange("years_of_experience", e.target.value)} placeholder="e.g. 3 (0 for fresher)" />
              </div>
              <div className="field">
                <label htmlFor="cp-notice">Notice period (days)</label>
                <input id="cp-notice" value={form.notice_period} onChange={(e) => handleFormChange("notice_period", e.target.value)} placeholder="e.g. 30, or Immediate" />
              </div>
              <div className="field">
                <label htmlFor="cp-cctc">Current salary (₹ LPA)</label>
                <input id="cp-cctc" inputMode="decimal" value={form.current_ctc} onChange={(e) => handleFormChange("current_ctc", e.target.value)} placeholder="e.g. 4.5" />
              </div>
              <div className="field">
                <label htmlFor="cp-ectc">Expected salary (₹ LPA)</label>
                <input id="cp-ectc" inputMode="decimal" value={form.expected_ctc} onChange={(e) => handleFormChange("expected_ctc", e.target.value)} placeholder="e.g. 6" />
              </div>
            </div>
          </section>

          <section className="cp-section">
            <h3 className="cp-group-title">Education and skills</h3>
            <div className="cp-grid">
              <div className="field">
                <label htmlFor="cp-edu">Education level</label>
                <select id="cp-edu" value={form.education_level} onChange={(e) => handleFormChange("education_level", e.target.value)}>
                  <option value="">Select</option>
                  <option value="ITI">ITI</option>
                  <option value="Diploma">Diploma</option>
                  <option value="Graduate">Graduate</option>
                  <option value="Postgraduate">Postgraduate</option>
                  <option value="PhD">PhD</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="cp-field">Field of study</label>
                <input id="cp-field" value={form.field_of_study} onChange={(e) => handleFormChange("field_of_study", e.target.value)} placeholder="e.g. Mechanical" />
              </div>
            </div>
            <div className="cp-grid">
              <div className="field">
                <label htmlFor="cp-inst">College / institute</label>
                <input id="cp-inst" value={form.institution_name} onChange={(e) => handleFormChange("institution_name", e.target.value)} placeholder="e.g. Government Polytechnic, Krishnagiri" />
              </div>
              <div className="field">
                <label htmlFor="cp-year">Year of passing</label>
                <input id="cp-year" inputMode="numeric" value={form.graduation_year} onChange={(e) => handleFormChange("graduation_year", e.target.value.replace(/\D/g, "").slice(0, 4))} placeholder="e.g. 2021" />
              </div>
            </div>
            <div className="field">
              <label htmlFor="cp-skills">Skills (separate with commas)</label>
              <input id="cp-skills" value={form.skills} onChange={(e) => handleFormChange("skills", e.target.value)} placeholder="e.g. CNC, Fanuc, GD&T, 5S" />
            </div>
            <div className="field">
              <label htmlFor="cp-tech">Technical skills <span className="cp-muted" style={{ fontWeight: 400 }}>(optional)</span></label>
              <input id="cp-tech" maxLength={1000} value={form.technical_skills} onChange={(e) => handleFormChange("technical_skills", e.target.value)} placeholder="Software, tools or machines, e.g. Java, React, AWS, Excel, Tally, AutoCAD, Fanuc CNC" />
              <p className="cp-muted cp-small" style={{ margin: "4px 0 0" }}>Separate with commas. Recruiters can find you by these.</p>
            </div>
            <div className="field">
              <label htmlFor="cp-head">One-line headline</label>
              <input id="cp-head" maxLength={140} value={form.resume_headline} onChange={(e) => handleFormChange("resume_headline", e.target.value)} placeholder="e.g. CNC programmer with 5 years in automotive parts" />
            </div>
            <div className="field">
              <label htmlFor="cp-cert">Certifications and trainings</label>
              <textarea id="cp-cert" rows={3} maxLength={2000} value={form.certifications} onChange={(e) => handleFormChange("certifications", e.target.value)} placeholder="One per line, e.g. Six Sigma Green Belt, Fanuc CNC programming (NSDC)" />
            </div>
          </section>

          <section className="cp-section">
            <h3 className="cp-group-title">Languages</h3>
            <div className="cp-grid">
              <div className="field">
                <label htmlFor="cp-mt">Mother tongue</label>
                <input id="cp-mt" list="cp-lang-list" value={form.mother_tongue} onChange={(e) => handleFormChange("mother_tongue", e.target.value)} placeholder="e.g. Tamil" />
              </div>
              <div className="field">
                <label htmlFor="cp-langs">Other languages you speak</label>
                <input id="cp-langs" value={form.languages_known} onChange={(e) => handleFormChange("languages_known", e.target.value)} placeholder="e.g. English, Hindi, Kannada" />
              </div>
            </div>
            <datalist id="cp-lang-list">
              {INDIAN_LANGUAGES.map((l) => <option key={l} value={l} />)}
            </datalist>
          </section>

          <section className="cp-section">
            <h3 className="cp-group-title">Job preferences</h3>
            <div className="cp-grid">
              <div className="field">
                <label htmlFor="cp-pref">Preferred job locations</label>
                <input id="cp-pref" value={form.preferred_locations} onChange={(e) => handleFormChange("preferred_locations", e.target.value)} placeholder="e.g. Hosur, Bengaluru, Chennai" />
              </div>
              <div className="field">
                <label htmlFor="cp-jt">Job type</label>
                <select id="cp-jt" value={form.job_type_preference} onChange={(e) => handleFormChange("job_type_preference", e.target.value)}>
                  <option value="">Any</option>
                  <option value="Full-time">Full-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Internship">Internship</option>
                  <option value="Part-time">Part-time</option>
                </select>
              </div>
            </div>
            <label className="cp-check" htmlFor="cp-reloc">
              <input type="checkbox" id="cp-reloc" checked={form.willing_to_relocate} onChange={(e) => handleFormChange("willing_to_relocate", e.target.checked)} />
              <span>I'm willing to relocate for the right job</span>
            </label>
            <div className="field" style={{ marginTop: 14 }}>
              <label htmlFor="cp-li">LinkedIn profile (optional)</label>
              <input id="cp-li" inputMode="url" value={form.linkedin_url} onChange={(e) => handleFormChange("linkedin_url", e.target.value)} placeholder="e.g. linkedin.com/in/your-name" />
            </div>
          </section>

          <section className="cp-section">
            <h3 className="cp-group-title">Profile photo</h3>
            <div className="cp-photo-row">
              <div className="cp-avatar cp-avatar-sm">
                {photoPreview || ownPhoto ? <img src={photoPreview || ownPhoto} alt="" /> : <span>{initials}</span>}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <label className="cp-label" htmlFor="cp-photo">JPG or PNG, up to 5 MB</label>
                <input id="cp-photo" type="file" accept="image/jpeg,image/png" onChange={(e) => { setUploadMessage(""); setFile(e.target.files[0] || null); }} />
                {uploadError && <p className="msg-error">{uploadError}</p>}
                {uploadMessage && <p className="msg-success">{uploadMessage}</p>}
              </div>
              <button type="button" className="cp-btn" onClick={handleUploadPicture} disabled={uploading || !file}>
                {uploading ? "Uploading..." : "Upload photo"}
              </button>
            </div>
          </section>

          <section className="cp-section">
            <label className="cp-check" htmlFor="jobAlertsOptIn">
              <input
                type="checkbox"
                id="jobAlertsOptIn"
                checked={form.job_alerts_opt_in}
                onChange={(e) => handleFormChange("job_alerts_opt_in", e.target.checked)}
              />
              <span>Email me a weekly digest of new matching jobs</span>
            </label>
          </section>

          {saveError && <p className="msg-error">{saveError}</p>}

          <div className="cp-edit-bar">
            <button type="button" className="cp-btn" onClick={() => { setEditing(false); setSaveError(""); fillForm(profile); }} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="cp-btn cp-btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="cp-page">
      <h2 className="page-title shell-dup-title">My Profile</h2>
      {saveMessage && <p className="msg-success">{saveMessage}</p>}

      <ProfileViews apiBase={API_BASE} token={token} complete={completion >= 100} />

      {/* 1. Candidate card */}
      <section className="cp-card">
        <div className="cp-card-top">
          <div className="cp-avatar">{ownPhoto ? <img src={ownPhoto} alt="" /> : <span>{initials}</span>}</div>
          <div className="cp-card-id">
            <h2>{profile.full_name}</h2>
            {roleLine && <p className="cp-role">{roleLine}</p>}
            {profile.location && <p className="cp-loc">{profile.location}</p>}
          </div>
          <button type="button" className="cp-btn cp-btn-primary cp-edit-btn" onClick={() => { setSaveMessage(""); setEditing(true); }}>
            Edit profile
          </button>
        </div>

        <div className="cp-quick">
          {quick.map((q) => (
            <div key={q.label}>
              <span>{q.label}</span>
              <strong>{q.value}</strong>
            </div>
          ))}
        </div>

        <ProfileStrength profile={profile} completion={completion} hasPhoto={Boolean(ownPhoto || profile.profile_picture_file)} onFix={openField} />

        {skills.length > 0 && (
          <div className="cp-skills">
            {skills.map((s) => <span key={s}>{s}</span>)}
          </div>
        )}
        {techSkills.length > 0 && (
          <div className="cp-skills" aria-label="Technical skills">
            {techSkills.map((s) => <span key={s} style={{ background: "#ECFDF5", color: "#166534", borderColor: "#BBF7D0" }}>{s}</span>)}
          </div>
        )}
      </section>

      {/* 2. Auto-generated summary */}
      <section className="cp-section">
        <div className="cp-section-head">
          <h2>Profile summary</h2>
          <span className="cp-badge">Auto-generated</span>
        </div>
        {profile.resume_headline && <p className="cp-headline">“{profile.resume_headline}”</p>}
        <p className="cp-summary">{summary}</p>
        <p className="cp-muted cp-small">Written from the details in your profile. Edit your profile to change it.</p>
      </section>

      {/* 3. Resume */}
      <div id="cp-resume" style={{ scrollMarginTop: 80 }}>
        <MyResume token={token} embedded onProfileUpdated={(data) => { setProfile(data); fillForm(data); }} />
      </div>

      {/* Details */}
      {details.length > 0 && (
        <section className="cp-section">
          <div className="cp-section-head"><h2>Contact and details</h2></div>
          <dl className="cp-details">
            {details.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd style={{ whiteSpace: "pre-line" }}>{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <DeleteAccountFlow token={token} endpoint="/candidates/me/delete-account" requirePassword />
    </div>
  );
}

const CANDIDATE_PROFILE_CSS = `
.cp-page{ max-width:760px; margin:0 auto; display:flex; flex-direction:column; gap:16px; text-align:left; color:#17153B; }
.cp-card,.cp-section{ background:#fff; border:1px solid #E4E3EF; border-radius:12px; padding:20px 22px; }
.cp-card-top{ display:flex; align-items:center; gap:16px; flex-wrap:wrap; }
.cp-avatar{ width:72px; height:72px; border-radius:50%; background:#ECEAFD; color:#3F31B5; display:flex; align-items:center; justify-content:center; flex-shrink:0; overflow:hidden; font-family:'Manrope',sans-serif; font-size:24px; font-weight:800; }
.cp-avatar img{ width:100%; height:100%; object-fit:cover; }
.cp-avatar-sm{ width:56px; height:56px; font-size:18px; }
.cp-card-id{ flex:1; min-width:180px; }
.cp-card-id h2{ margin:0; font-size:22px; font-weight:800; letter-spacing:-0.01em; }
.cp-role{ margin:2px 0 0; font-size:14px; color:#55536E; }
.cp-loc{ margin:2px 0 0; font-size:13px; color:#55536E; }
.cp-quick{ display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:10px; margin-top:18px; }
.cp-quick div{ background:#F5F5FA; border-radius:10px; padding:10px 12px; }
.cp-quick span{ display:block; font-size:12px; font-weight:600; color:#55536E; }
.cp-quick strong{ display:block; font-size:15px; margin-top:2px; }
.cp-progress{ margin-top:16px; }
.cp-progress-label{ display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap; font-size:13px; font-weight:700; margin-bottom:6px; }
.cp-progress-label .cp-muted{ font-weight:500; }
.cp-bar{ height:8px; border-radius:999px; background:#EFEEF7; overflow:hidden; }
.cp-bar div{ height:100%; background:#5B4BDB; border-radius:999px; }
.cp-skills{ display:flex; flex-wrap:wrap; gap:6px; margin-top:16px; }
.cp-skills span{ font-size:12.5px; font-weight:600; padding:5px 11px; border-radius:999px; background:#ECEAFD; color:#3F31B5; }
.cp-section-head{ display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:10px; }
.cp-section-head h2{ margin:0; font-size:17px; font-weight:800; }
.cp-badge{ font-size:11.5px; font-weight:700; padding:3px 10px; border-radius:999px; background:#EFEEF7; color:#3F31B5; }
.cp-badge.ok{ background:#E7F6EE; color:#1E6B45; }
.cp-badge.warn{ background:#FFF4DE; color:#7A4A06; }
.cp-headline{ margin:0 0 8px; font-weight:700; font-size:15px; }
.cp-summary{ margin:0; font-size:15px; line-height:1.65; }
.cp-muted{ color:#55536E; font-size:14px; margin:0; line-height:1.5; }
.cp-small{ font-size:12.5px; margin-top:10px; }
.cp-file-row{ display:flex; align-items:center; gap:12px; padding:12px; border:1px solid #E4E3EF; border-radius:10px; margin-bottom:14px; flex-wrap:wrap; }
.cp-file-icon{ width:40px; height:48px; border-radius:6px; background:#ECEAFD; color:#3F31B5; font-size:11px; font-weight:800; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
.cp-file-text{ flex:1; min-width:160px; display:flex; flex-direction:column; }
.cp-file-text span{ font-size:13px; color:#55536E; }
.cp-upload{ display:flex; flex-direction:column; gap:10px; margin-top:12px; }
.cp-drop{ position:relative; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; padding:22px 16px; border:1.5px dashed #C9C4EF; border-radius:10px; background:#FAFAFE; cursor:pointer; text-align:center; }
.cp-drop:hover{ border-color:#5B4BDB; }
.cp-drop input{ position:absolute; inset:0; opacity:0; cursor:pointer; width:100% !important; }
.cp-drop-title{ font-weight:700; font-size:14px; color:#17153B; word-break:break-all; }
.cp-drop-hint{ font-size:12.5px; color:#55536E; }
.cp-btn{ min-height:44px; padding:0 18px; border-radius:10px; border:1px solid #E4E3EF; background:#fff; color:#17153B; font:inherit; font-size:14px; font-weight:700; cursor:pointer; }
.cp-btn:hover:not(:disabled){ border-color:#5B4BDB; color:#3F31B5; }
.cp-btn-primary{ background:#5B4BDB; border-color:#5B4BDB; color:#fff; }
.cp-btn-primary:hover:not(:disabled){ background:#3F31B5; border-color:#3F31B5; color:#fff; }
.cp-btn-danger{ background:#B42318; border-color:#B42318; color:#fff; }
.cp-btn-danger:hover:not(:disabled){ background:#912018; border-color:#912018; color:#fff; }
.cp-btn-danger-outline{ color:#B42318; border-color:#F3C7C3; margin-top:12px; }
.cp-btn-danger-outline:hover:not(:disabled){ background:#FEF3F2; border-color:#B42318; color:#B42318; }
.cp-upload .cp-btn{ align-self:flex-start; }
.cp-parse{ border:1px solid #D9D3FF; background:#F8F6FF; border-radius:12px; padding:14px; margin:0 0 16px; }
.cp-parse-head{ display:flex; justify-content:space-between; align-items:flex-start; gap:12px; margin-bottom:10px; }
.cp-parse-head strong{ display:block; font-size:15px; color:#17153B; }
.cp-parse-head span{ font-size:13px; color:#55536E; }
.cp-parse-list{ display:flex; flex-direction:column; gap:6px; }
.cp-parse-row{ display:grid; grid-template-columns:22px 150px 1fr; gap:10px; align-items:start; background:#fff; border:1px solid #E4E3EF; border-radius:10px; padding:8px 10px; cursor:pointer; }
.cp-parse-row.is-on{ border-color:#5B4BDB; }
.cp-parse-row input[type=checkbox]{ margin-top:9px; width:16px; height:16px; accent-color:#5B4BDB; }
.cp-parse-label{ font-size:13px; font-weight:700; color:#17153B; padding-top:8px; }
.cp-parse-value{ display:flex; flex-direction:column; gap:3px; min-width:0; }
.cp-parse-value input, .cp-parse-value textarea{ width:100%; box-sizing:border-box; border:1px solid #E4E3EF; border-radius:8px; padding:7px 9px; font:inherit; font-size:14px; resize:vertical; }
.cp-parse-value small{ font-size:12px; color:#6D6B80; }
.cp-parse-actions{ display:flex; gap:8px; flex-wrap:wrap; margin-top:12px; }
@media (max-width:600px){ .cp-parse-row{ grid-template-columns:22px 1fr; } .cp-parse-value{ grid-column:1 / -1; } }
.cp-danger{ border-color:#F3C7C3; }
.cp-details{ margin:0; display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px 20px; }
.cp-details dt{ font-size:12px; font-weight:600; color:#55536E; }
.cp-details dd{ margin:2px 0 0; font-size:14.5px; font-weight:600; word-break:break-word; }
.cp-modal{ background:#fff; border-radius:14px; padding:22px; width:100%; max-width:420px; text-align:left; box-sizing:border-box; }
.cp-modal h3{ margin:0 0 8px; font-size:19px; }
.cp-modal-actions{ display:flex; gap:8px; justify-content:flex-end; margin-top:16px; flex-wrap:wrap; }
.cp-modal *{ box-sizing:border-box; }
.cp-modal-actions{ display:grid !important; grid-template-columns:1fr 1fr; }
.cp-modal-actions .cp-btn{ min-width:0; width:100%; padding:0 10px; }
.cp-modal{ color:#17153B; font-family:'Inter',system-ui,sans-serif; }
.cp-label{ display:block; font-size:13px; font-weight:600; margin:14px 0 6px; }
.cp-input{ width:100%; min-height:44px; padding:0 12px; border:1px solid #E4E3EF; border-radius:8px; font:inherit; font-size:16px; }
.cp-edit{ display:flex; flex-direction:column; gap:16px; }
.cp-edit-head h2{ margin:0; font-size:22px; font-weight:800; }
.cp-group-title{ margin:0 0 14px; font-size:15px; font-weight:800; }
.cp-grid{ display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:0 16px; }
.cp-edit .field input,.cp-edit .field select{ min-height:44px; font-size:15px; }
.cp-photo-row{ display:flex; align-items:center; gap:14px; flex-wrap:wrap; }
.cp-photo-row .cp-label{ margin-top:0; }
.cp-check{ display:flex; align-items:center; gap:10px; font-size:14px; font-weight:600; cursor:pointer; }
.cp-check input{ width:18px; height:18px; }
.cd-page{ max-width:900px; }
.cd-avatar{ width:88px; height:88px; font-size:28px; }
.cd-actions{ display:flex; gap:8px; align-items:center; flex-wrap:wrap; }
.cd-facts{ display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:10px; margin-top:16px; }
.cd-facts div{ background:#F5F5FA; border-radius:10px; padding:10px 12px; }
.cd-facts span{ display:block; font-size:12px; font-weight:600; color:#55536E; }
.cd-facts strong{ display:block; font-size:15px; margin-top:2px; }
.cd-grid{ display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:16px; }
.cd-list{ margin:0; display:grid; gap:10px; }
.cd-list dt{ font-size:12px; font-weight:600; color:#55536E; }
.cd-list dd{ margin:2px 0 0; font-size:14.5px; font-weight:600; word-break:break-word; }
.cd-contact{ display:flex; flex-wrap:wrap; gap:8px; }
.cd-contact .cp-btn{ display:inline-flex; align-items:center; text-decoration:none; }
@media (max-width:640px){ .cd-facts{ grid-template-columns:1fr 1fr; } .cd-actions{ width:100%; } .cd-actions .cp-btn{ width:100%; } .cd-contact .cp-btn{ width:100%; justify-content:center; } }
.rp-logo{ border-radius:14px; background:#17153B; color:#fff; }
.rp-count{ font-size:12px; color:#55536E; text-align:right; margin-top:4px; }
.rp-empty{ display:flex; flex-direction:column; align-items:flex-start; gap:12px; padding:14px; border:1.5px dashed #C9C4EF; border-radius:10px; background:#FAFAFE; }
.rp-person{ display:flex; align-items:center; gap:12px; }
.cp-edit textarea{ width:100%; font:inherit; font-size:15px; line-height:1.5; padding:10px 12px; border:1px solid #E4E3EF; border-radius:8px; }
.cp-edit-bar{ position:sticky; bottom:0; display:flex; justify-content:flex-end; gap:10px; padding:12px 0; background:linear-gradient(to top, #F5F5FA 70%, rgba(245,245,250,0)); }
@media (max-width:640px){
  .cp-card,.cp-section{ padding:16px; }
  .cp-edit-btn{ width:100%; }
  .cp-quick{ grid-template-columns:1fr 1fr 1fr; gap:6px; }
  .cp-quick div{ padding:8px; }
  .cp-quick strong{ font-size:13.5px; }
  .cp-grid,.cp-details{ grid-template-columns:1fr; }
  .cp-edit-bar{ bottom:72px; }
  .cp-edit-bar .cp-btn{ flex:1; }
}
`;

function CandidateJobBrowser({ token }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");

  useEffect(() => {
    setLoading(true);
    fetch(`${API_BASE}/jobs/`)
      .then((res) => res.json())
      .then((data) => setJobs(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const employmentTypes = ["All", ...new Set(jobs.map((j) => j.employment_type).filter(Boolean))];

  const filteredJobs = jobs.filter((job) => {
    const matchesType = typeFilter === "All" || job.employment_type === typeFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      job.title?.toLowerCase().includes(q) ||
      job.company_name?.toLowerCase().includes(q) ||
      job.skills_required?.toLowerCase().includes(q) ||
      job.location?.toLowerCase().includes(q);
    return matchesType && matchesSearch;
  });

  return (
    <div>
      <div style={{ background: "#17153B", borderRadius: 16, padding: "24px 24px 40px", marginBottom: "-24px" }}>
        <p style={{ margin: "0 0 4px", fontSize: 13, color: "#BAB3EC" }}>Welcome back</p>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 600, color: "#fff" }}>Find your next role</h1>
        <div style={{ marginTop: 16, background: "#fff", borderRadius: 12, padding: 6, display: "flex", gap: 6, alignItems: "center" }}>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, skill, or company"
            style={{ flex: 1, border: "none", outline: "none", fontSize: 14, padding: "8px 10px" }}
          />
        </div>
      </div>

      <div style={{ position: "relative", background: "#fff", border: "1px solid var(--line)", borderRadius: 12, padding: 14, marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {employmentTypes.map((type) => (
            <button
              key={type}
              onClick={() => setTypeFilter(type)}
              className={typeFilter === type ? "btn-primary" : ""}
              style={{ borderRadius: 999, padding: "6px 14px", fontSize: 12.5 }}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <p className="hint" style={{ marginBottom: "0.75rem" }}>
        {loading ? "Loading..." : `${filteredJobs.length} opening${filteredJobs.length === 1 ? "" : "s"}`}
      </p>

      {error && <p className="msg-error">{error}</p>}
      {!loading && filteredJobs.length === 0 && <p className="empty-state">No jobs match your search.</p>}

      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        {filteredJobs.map((job) => (
          <JobCard key={job.id} job={job} token={token} onRequireLogin={() => {}} />
        ))}
      </div>
    </div>
  );
}

function MatchedJobsStrip({ token }) {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/candidates/me/matched-jobs`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.json())
      .then((data) => setMatches(data.matches || []))
      .catch(() => setMatches([]))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading || matches.length === 0) return null;

  return (
    <div style={{ marginBottom: "1.25rem" }}>
      <p style={{ fontWeight: 600, fontSize: 14, margin: "0 0 8px" }}>Recommended for you</p>
      <div style={{ display: "flex", gap: "10px", overflowX: "auto", paddingBottom: "4px" }}>
        {matches.slice(0, 6).map((job) => (
          <div key={job.job_id} className="card" style={{ minWidth: 220, flexShrink: 0 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px" }}>
              <p style={{ margin: 0, fontWeight: 600, fontSize: 13.5 }}>{job.title}</p>
              <span style={{ fontSize: 11, fontWeight: 700, color: "var(--blue-600, #5B4BDB)", whiteSpace: "nowrap" }}>{job.match_score}% match</span>
            </div>
            <p className="hint" style={{ margin: "4px 0 0" }}>{job.company_name} · {job.location}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============ small helper: profile picture thumbnail for a card ============
function CandidatePictureThumb({ candidateId, token, size = 56, name = "" }) {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    let objectUrl = null;
    fetch(`${API_BASE}/candidates/${candidateId}/profile-picture`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (blob) {
          objectUrl = URL.createObjectURL(blob);
          setUrl(objectUrl);
        }
      })
      .catch(() => setUrl(null));

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [candidateId, token]);

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        overflow: "hidden",
        background: "rgba(0,0,0,0.08)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      {url ? (
        <img src={url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : (
        <span style={{ fontSize: Math.round(size * 0.34), fontWeight: 800, color: "#3F31B5" }}>{name ? getInitials(name) : "?"}</span>
      )}
    </div>
  );
}

// ============ recruiter's full-profile view of one candidate ============
function CandidateProfileDetail({ candidateId, token, onBack }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pictureUrl, setPictureUrl] = useState(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch(`${API_BASE}/candidates/${candidateId}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.detail || "Could not load this candidate");
        return data;
      })
      .then((data) => {
        setProfile(data);
        if (data.tokens_charged) refreshPlanEverywhere();
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [candidateId, token]);

  useEffect(() => {
    let objectUrl = null;
    fetch(`${API_BASE}/candidates/${candidateId}/profile-picture`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (blob && blob.type.startsWith("image/")) {
          objectUrl = URL.createObjectURL(blob);
          setPictureUrl(objectUrl);
        }
      })
      .catch(() => setPictureUrl(null));

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [candidateId, token]);

  async function handleDownloadResume() {
    setError("");
    setDownloading(true);
    try {
      const res = await fetch(`${API_BASE}/candidates/${candidateId}/resume`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || "Failed to download resume");
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${profile?.full_name || "candidate"}_resume.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    } finally {
      setDownloading(false);
    }
  }

  const back = <button className="btn-link" onClick={onBack}>← Back to search results</button>;

  if (loading) return <div className="cp-page">{back}<p className="hint">Loading candidate profile...</p></div>;
  if (!profile) return <div className="cp-page">{back}{error && <p className="msg-error">{error}</p>}</div>;

  const p = profile;
  const has = (v) => !isBlankValue(v);
  const split = (v) => (v || "").split(",").map((x) => x.trim()).filter(Boolean);
  const skills = split(p.skills);
  const otherLangs = split(p.languages_known).filter((l) => l.toLowerCase() !== (p.mother_tongue || "").trim().toLowerCase());
  const roleLine = [p.designation, p.current_company].filter(has).join(" · ");
  const summary = buildProfileSummary(p);
  const hasResume = has(p.resume_file);
  const linkedin = has(p.linkedin_url) ? websiteHref(p.linkedin_url) : null;

  const facts = [
    { label: "Experience", value: has(p.years_of_experience) ? `${p.years_of_experience} yrs` : null },
    { label: "Current salary", value: (formatCtc(p.current_ctc) || "").replace(/ expected$/, "") || null },
    { label: "Expected salary", value: (formatCtc(p.expected_ctc) || "").replace(/ expected$/, "") || null },
    { label: "Notice period", value: formatNotice(p.notice_period) },
  ];

  const sections = [
    {
      title: "Education",
      rows: [
        ["Qualification", p.education_level ? `${p.education_level}${p.field_of_study ? ` · ${p.field_of_study}` : ""}` : null],
        ["College / institute", p.institution_name],
        ["Year of passing", p.graduation_year],
      ],
    },
    {
      title: "Languages",
      rows: [
        ["Mother tongue", p.mother_tongue],
        ["Also speaks", otherLangs.join(", ")],
      ],
    },
    {
      title: "Job preferences",
      rows: [
        ["Preferred locations", p.preferred_locations],
        ["Job type", p.job_type_preference],
        ["Willing to relocate", p.willing_to_relocate == null ? null : p.willing_to_relocate ? "Yes" : "No"],
        ["Current location", p.location],
      ],
    },
  ].map((sec) => ({ ...sec, rows: sec.rows.filter(([, v]) => has(v)) }));

  return (
    <div className="cp-page cd-page">
      {back}
      {error && <p className="msg-error">{error}</p>}

      <section className="cp-card">
        <div className="cp-card-top">
          <div className="cp-avatar cd-avatar">
            {pictureUrl ? <img src={pictureUrl} alt="" /> : <span>{getInitials(p.full_name)}</span>}
          </div>
          <div className="cp-card-id">
            <h2>{p.full_name}</h2>
            {roleLine && <p className="cp-role">{roleLine}</p>}
            {p.location && <p className="cp-loc">{p.location}</p>}
          </div>
          <div className="cd-actions">
            {hasResume ? (
              <button type="button" className="cp-btn cp-btn-primary" onClick={handleDownloadResume} disabled={downloading}>
                {downloading ? "Downloading..." : "Download resume"}
              </button>
            ) : (
              <span className="cp-badge warn">No resume uploaded</span>
            )}
          </div>
        </div>

        {p.resume_headline && <p className="cp-headline" style={{ marginTop: 14 }}>“{p.resume_headline}”</p>}

        <div className="cd-facts">
          {facts.map((f) => (
            <div key={f.label}>
              <span>{f.label}</span>
              <strong>{f.value || "Not added"}</strong>
            </div>
          ))}
        </div>
      </section>

      <section className="cp-section">
        <div className="cp-section-head">
          <h2>Summary</h2>
          <span className="cp-badge">Auto-generated</span>
        </div>
        <p className="cp-summary">{summary}</p>
      </section>

      {skills.length > 0 && (
        <section className="cp-section">
          <div className="cp-section-head"><h2>Skills</h2></div>
          <div className="cp-skills" style={{ marginTop: 0 }}>
            {skills.map((s) => <span key={s}>{s}</span>)}
          </div>
        </section>
      )}

      {split(p.technical_skills).length > 0 && (
        <section className="cp-section">
          <div className="cp-section-head"><h2>Technical skills</h2></div>
          <div className="cp-skills" style={{ marginTop: 0 }}>
            {split(p.technical_skills).map((s) => <span key={s} style={{ background: "#ECFDF5", color: "#166534", borderColor: "#BBF7D0" }}>{s}</span>)}
          </div>
        </section>
      )}

      <div className="cd-grid">
        {sections.filter((sec) => sec.rows.length > 0).map((sec) => (
          <section className="cp-section" key={sec.title}>
            <div className="cp-section-head"><h2>{sec.title}</h2></div>
            <dl className="cd-list">
              {sec.rows.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>

      {has(p.certifications) && (
        <section className="cp-section">
          <div className="cp-section-head"><h2>Certifications and trainings</h2></div>
          <p className="cp-summary" style={{ whiteSpace: "pre-line" }}>{p.certifications}</p>
        </section>
      )}

      <section className="cp-section">
        <div className="cp-section-head"><h2>Contact</h2></div>
        <div className="cd-contact">
          {p.email && <a className="cp-btn" href={`mailto:${p.email}`}>Email {p.email}</a>}
          {p.mobile_number && <a className="cp-btn" href={`tel:+91${p.mobile_number}`}>Call {p.mobile_number}</a>}
          {linkedin && <a className="cp-btn" href={linkedin} target="_blank" rel="noopener noreferrer">LinkedIn profile</a>}
        </div>
      </section>
    </div>
  );
}

function candidateInitials(name) {
  if (!name) return "?";
  return name.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

/* ===== CANDIDATE_SEARCH_START ===== */
function isBlankValue(v) {
  return v === null || v === undefined || String(v).trim() === "";
}

function formatCtc(v) {
  if (isBlankValue(v)) return null;
  const n = parseFloat(String(v).replace(/[^0-9.]/g, ""));
  if (isNaN(n) || n <= 0) return null;
  if (n >= 1000) {
    const lpa = n / 100000;
    return `₹${Number.isInteger(lpa) ? lpa : lpa.toFixed(1)} LPA expected`;
  }
  return `₹${n} LPA expected`;
}

function formatNotice(v) {
  if (isBlankValue(v)) return null;
  const s = String(v).trim();
  if (/^0+$/.test(s) || /immediate/i.test(s)) return "Immediate joiner";
  if (/^\d+$/.test(s)) return `${s} days notice`;
  const cleaned = s.replace(/(\d+)\s*days?/i, "$1 days");
  return /notice/i.test(cleaned) ? cleaned : `${cleaned} notice`;
}

function CandidateSearchCard({ candidate, token, onViewProfile, onDownloadResume, downloadingId }) {
  const skillList = (candidate.skills || "").split(",").map((s) => s.trim()).filter(Boolean);
  const visibleSkills = skillList.slice(0, 4);
  const extra = skillList.length - visibleSkills.length;
  const techLine = (candidate.technical_skills || "").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 3).join(", ");

  const ctc = formatCtc(candidate.expected_ctc);
  const notice = formatNotice(candidate.notice_period);
  const education = candidate.education_level
    ? `${candidate.education_level}${candidate.field_of_study ? ` · ${candidate.field_of_study}` : ""}`
    : null;
  const meta = [ctc, notice, education].filter(Boolean);
  const hasExp = !isBlankValue(candidate.years_of_experience);
  const roleLine = [candidate.designation, candidate.current_company].filter((x) => !isBlankValue(x)).join(" · ");
  const incomplete = !roleLine && !hasExp && meta.length === 0 && skillList.length === 0;

  return (
    <div
      className="cs-card"
      role="button"
      tabIndex={0}
      onClick={() => onViewProfile(candidate.id)}
      onKeyDown={(e) => {
        if (e.key === "Enter") onViewProfile(candidate.id);
      }}
    >
      <div className="cs-card-top">
        <CandidatePictureThumb candidateId={candidate.id} token={token} size={46} name={candidate.full_name} />
        <div className="cs-card-id">
          <p className="cs-card-name">{candidate.full_name}</p>
          {roleLine && <p className="cs-card-title">{roleLine}</p>}
          {candidate.location && <p className="cs-card-loc">{candidate.location}</p>}
        </div>
        {hasExp && <div className="cs-exp-badge">{candidate.years_of_experience} yrs</div>}
      </div>

      {candidate.resume_headline && <p className="cs-headline">{candidate.resume_headline}</p>}
      {techLine && <p className="cs-headline" style={{ fontStyle: "normal" }}><b>Technical:</b> {techLine}</p>}

      {incomplete ? (
        <div className="cs-incomplete">
          <span>Profile incomplete</span>
          <small>This candidate hasn't added experience, salary or skills yet.</small>
        </div>
      ) : (
        <>
          {meta.length > 0 && (
            <div className="cs-meta-row">
              {meta.map((m) => (
                <span className="cs-meta-item" key={m}>{m}</span>
              ))}
            </div>
          )}
          {skillList.length > 0 && (
            <div className="cs-skills-row">
              {visibleSkills.map((s) => (
                <span className="cs-skill-tag" key={s}>{s}</span>
              ))}
              {extra > 0 && <span className="cs-skill-tag extra">+{extra} more</span>}
            </div>
          )}
        </>
      )}

      <div className="cs-card-actions" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
        <button className="cs-btn cs-btn-primary" onClick={() => onViewProfile(candidate.id)}>
          {candidate.unlocked ? "View profile ✓" : "View profile · 1 CT"}
        </button>
        <button
          className="cs-btn cs-btn-outline"
          onClick={(e) => onDownloadResume(candidate, e)}
          disabled={downloadingId === candidate.id}
        >
          {downloadingId === candidate.id ? "Downloading..." : "Resume"}
        </button>
      </div>
    </div>
  );
}

function CandidateSearch({ token, tokensLeft }) {
  const EMPTY_FILTERS = {
    q: "",
    min_experience: "",
    max_experience: "",
    min_salary: "",
    max_salary: "",
    education_level: "",
    field_of_study: "",
  };
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloadingId, setDownloadingId] = useState(null);
  const [selectedCandidateId, setSelectedCandidateId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pendingOpen, setPendingOpen] = useState(null); // { candidate, run }

  function guard(candidate, run) {
    if (candidate.unlocked) return run();
    setPendingOpen({ candidate, run });
  }
  const [sort, setSort] = useState("relevance");
  const [showFilters, setShowFilters] = useState(false);
  const PAGE_SIZE = 10;

  function handleChange(field, value) {
    setFilters((prev) => ({ ...prev, [field]: value }));
  }

  async function fetchCandidates(filterValues) {
    setError("");
    setLoading(true);
    setCurrentPage(1);

    try {
      const params = new URLSearchParams();
      Object.entries(filterValues).forEach(([key, value]) => {
        if (value !== "") params.append(key, value);
      });

      const res = await fetch(`${API_BASE}/candidates/search?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json().catch(() => []);
      if (!res.ok) throw new Error(data.detail || "Search failed");

      setResults(data);
    } catch (err) {
      setError(err.message);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCandidates(EMPTY_FILTERS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  function handleSearch(e) {
    if (e) e.preventDefault();
    fetchCandidates(filters);
  }

  function handleClearFilters() {
    setFilters(EMPTY_FILTERS);
    fetchCandidates(EMPTY_FILTERS);
  }

  const hasActiveFilters = Object.values(filters).some((v) => v !== "");

  async function handleDownloadResume(candidate, e) {
    if (e) e.stopPropagation();
    setError("");
    setDownloadingId(candidate.id);
    try {
      const res = await fetch(`${API_BASE}/candidates/${candidate.id}/resume`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || "Failed to download resume");
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${candidate.full_name}_resume.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      setResults((rs) => rs.map((r) => (r.id === candidate.id ? { ...r, unlocked: true } : r)));
      refreshPlanEverywhere();
    } catch (err) {
      setError(err.message);
    } finally {
      setDownloadingId(null);
    }
  }

  const isComplete = (c) =>
    !isBlankValue(c.designation) || !isBlankValue(c.years_of_experience) || !isBlankValue(c.expected_ctc) || !isBlankValue(c.skills);

  const sortedResults = useMemo(() => {
    const list = [...results];
    if (sort === "experience") {
      list.sort((a, b) => (parseFloat(b.years_of_experience) || 0) - (parseFloat(a.years_of_experience) || 0));
    } else if (sort === "name") {
      list.sort((a, b) => (a.full_name || "").localeCompare(b.full_name || ""));
    } else {
      list.sort((a, b) => Number(isComplete(b)) - Number(isComplete(a)));
    }
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [results, sort]);

  const completeCount = results.filter(isComplete).length;
  const totalPages = Math.ceil(sortedResults.length / PAGE_SIZE);
  const paginatedResults = sortedResults.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  if (selectedCandidateId) {
    return (
      <CandidateProfileDetail
        candidateId={selectedCandidateId}
        token={token}
        onBack={() => {
          setResults((rs) => rs.map((r) => (r.id === selectedCandidateId ? { ...r, unlocked: true } : r)));
          setSelectedCandidateId(null);
        }}
      />
    );
  }

  return (
    <div className="cs-wrap">
      <form className="cs-searchbar" onSubmit={handleSearch} role="search">
        <span className="cs-icon-wrap" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </span>
        <input
          type="text"
          aria-label="Search candidates"
          value={filters.q}
          onChange={(e) => handleChange("q", e.target.value)}
          placeholder="Search by name, skill or role — e.g. CNC, HR, Quality"
        />
        <button
          type="button"
          className="cs-filter-toggle"
          aria-label="Show filters"
          aria-expanded={showFilters}
          onClick={() => setShowFilters((v) => !v)}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M4 6h16M7 12h10M10 18h4" />
          </svg>
        </button>
        <button className="cs-search-btn" type="submit" disabled={loading}>
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      <div className="cs-layout">
        <div className={"cs-panel cs-filters" + (showFilters ? " open" : "")}>
          <h3>
            Filters
            {hasActiveFilters && (
              <button className="cs-clear" onClick={handleClearFilters} type="button">Clear all</button>
            )}
          </h3>

          <div className="cs-filter-group">
            <label className="cs-group-label">Experience (years)</label>
            <div className="cs-range-row">
              <input type="number" aria-label="Minimum experience" placeholder="Min" value={filters.min_experience} onChange={(e) => handleChange("min_experience", e.target.value)} />
              <input type="number" aria-label="Maximum experience" placeholder="Max" value={filters.max_experience} onChange={(e) => handleChange("max_experience", e.target.value)} />
            </div>
          </div>

          <div className="cs-filter-group">
            <label className="cs-group-label">Expected salary</label>
            <div className="cs-range-row">
              <input type="number" aria-label="Minimum salary" placeholder="Min" value={filters.min_salary} onChange={(e) => handleChange("min_salary", e.target.value)} />
              <input type="number" aria-label="Maximum salary" placeholder="Max" value={filters.max_salary} onChange={(e) => handleChange("max_salary", e.target.value)} />
            </div>
          </div>

          <div className="cs-filter-group">
            <label className="cs-group-label" htmlFor="csEdu">Education level</label>
            <select id="csEdu" value={filters.education_level} onChange={(e) => handleChange("education_level", e.target.value)}>
              <option value="">Any</option>
              <option value="Graduate">Graduate</option>
              <option value="Postgraduate">Postgraduate</option>
            </select>
          </div>

          <div className="cs-filter-group">
            <label className="cs-group-label" htmlFor="csField">Field of study</label>
            <input id="csField" value={filters.field_of_study} onChange={(e) => handleChange("field_of_study", e.target.value)} placeholder="e.g. Mechanical" />
          </div>

          <button className="cs-btn cs-btn-primary cs-apply" onClick={handleSearch} disabled={loading}>
            Apply filters
          </button>
        </div>

        <div className="cs-results">
          <div className="cs-results-bar">
            <div className="cs-results-count">
              <b>{loading ? "…" : sortedResults.length}</b> candidate{sortedResults.length === 1 ? "" : "s"}
              {hasActiveFilters ? " match your filters" : ""}
              {!loading && results.length > 0 && <span> · {completeCount} with complete profiles</span>}
            </div>
            <div className="cs-sort-wrap">
              <label htmlFor="csSortSelect">Sort by</label>
              <select id="csSortSelect" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="relevance">Best match</option>
                <option value="experience">Most experienced</option>
                <option value="name">Name (A–Z)</option>
              </select>
            </div>
          </div>

          {error && <p className="msg-error">{error}</p>}

          <div className="cs-grid">
            {!loading && paginatedResults.length === 0 && !error && (
              <div className="cs-empty-state">
                <div className="cs-empty-big">
                  {hasActiveFilters ? "No candidates match these filters" : "No candidates registered yet"}
                </div>
                {hasActiveFilters && (
                  <>
                    <div>Try widening a range or clearing a filter.</div>
                    <button onClick={handleClearFilters} type="button">Clear all filters</button>
                  </>
                )}
              </div>
            )}

            {paginatedResults.map((candidate) => (
              <CandidateSearchCard
                key={candidate.id}
                candidate={candidate}
                token={token}
                onViewProfile={() => guard(candidate, () => setSelectedCandidateId(candidate.id))}
                onDownloadResume={(c, e) => { if (e) e.stopPropagation(); guard(c, () => handleDownloadResume(c)); }}
                downloadingId={downloadingId}
              />
            ))}
            {pendingOpen && (
              <TokenConfirm
                name={pendingOpen.candidate.full_name}
                balance={tokensLeft}
                onCancel={() => setPendingOpen(null)}
                onConfirm={() => { const run = pendingOpen.run; setPendingOpen(null); run(); }}
              />
            )}
          </div>

          {totalPages > 1 && (
            <div className="cs-pager">
              <button onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1}>
                ← Previous
              </button>
              <span>Page {currentPage} of {totalPages}</span>
              <button onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                Next →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
/* ===== CANDIDATE_SEARCH_END ===== */

function AdminLogin({ onLogin }) {
  // "key" = old single passkey; "2fa" = email + password + authenticator code (once set up on the server)
  const [mode, setMode] = useState(null);
  const [key, setKey] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/admin/auth/mode`)
      .then((r) => (r.ok ? r.json() : { two_factor: false }))
      .then((d) => setMode(d.two_factor ? "2fa" : "key"))
      .catch(() => setMode("key"));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "2fa") {
        const res = await fetch(`${API_BASE}/admin/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, code }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.detail || "Login failed");
        onLogin(data.token, data.expires_at);
        return;
      }

      const res = await fetch(`${API_BASE}/admin/dashboard`, { headers: { "X-Admin-Key": key } });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || "Invalid admin key");
      }

      onLogin(key, null);
    } catch (err) {
      setError(err.message);
      setCode("");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="acl-wrap">
      <form className="acl-card" onSubmit={handleSubmit}>
        <img src={logo} alt="" className="acl-logo" />
        <small>Restricted area</small>
        <h1>CoreTech Console</h1>
        <p>Super admin access only.</p>
        {mode === null && <p>Loading...</p>}
        {mode === "key" && (
          <>
            <label htmlFor="admin-passkey">Admin passkey</label>
            <input id="admin-passkey" type="password" autoComplete="current-password" value={key} onChange={(e) => setKey(e.target.value)} required autoFocus />
          </>
        )}
        {mode === "2fa" && (
          <>
            <label htmlFor="admin-email">Email</label>
            <input id="admin-email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
            <label htmlFor="admin-password">Password</label>
            <input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <label htmlFor="admin-code">6-digit code from your authenticator app</label>
            <input id="admin-code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} required />
          </>
        )}
        {error && <div className="ac-msg err">{error}</div>}
        <button type="submit" className="ac-btn acl-submit" disabled={loading || mode === null}>
          {loading ? "Verifying..." : "Log in"}
        </button>
        <span className="acl-note">
          {mode === "2fa" ? "Your session ends after 12 hours or when you close this browser." : "You'll be logged out when you close this browser."}
        </span>
      </form>
    </div>
  );
}

// Standalone Super Admin page at /admin — not linked from the public site.
function AdminPage() {
  const [adminKey, setAdminKey] = useState(() => {
    try {
      localStorage.removeItem("admin_key"); // old versions kept the key permanently
      return sessionStorage.getItem("admin_key");
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "CoreTech Console";
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => {
      document.title = prevTitle;
      meta.remove();
    };
  }, []);

  function login(key, expiresAt) {
    try {
      sessionStorage.setItem("admin_key", key);
      if (expiresAt) sessionStorage.setItem("admin_key_exp", String(expiresAt));
      else sessionStorage.removeItem("admin_key_exp");
    } catch {
      /* storage blocked: stays logged in for this tab only */
    }
    setAdminKey(key);
  }

  function logout() {
    try {
      sessionStorage.removeItem("admin_key");
      sessionStorage.removeItem("admin_key_exp");
    } catch {
      /* ignore */
    }
    setAdminKey(null);
  }

  // Two-step login sessions last 12 hours: go back to the login screen when one ends.
  useEffect(() => {
    if (!adminKey) return undefined;
    let exp = 0;
    try {
      exp = Number(sessionStorage.getItem("admin_key_exp") || 0);
    } catch {
      /* ignore */
    }
    if (!exp) return undefined;
    const ms = exp * 1000 - Date.now();
    if (ms <= 0) {
      logout();
      return undefined;
    }
    const t = setTimeout(logout, Math.min(ms, 2147483647));
    return () => clearTimeout(t);
  }, [adminKey]);

  if (!adminKey) return <AdminLogin onLogin={login} />;
  return (
    <div className="ac-page">
      <AdminDashboard adminKey={adminKey} onBack={logout} />
    </div>
  );
}

const COMPANY_INDUSTRIES = [
  "Manufacturing", "Automotive", "Engineering services", "Electronics", "IT and software",
  "ITES / BPO", "Healthcare", "Construction", "Logistics", "Retail", "Education", "Staffing and recruitment", "Other",
];
const COMPANY_SIZES = ["1-10 employees", "11-50 employees", "51-200 employees", "201-500 employees", "501-1000 employees", "1000+ employees"];
const COMPANY_ABOUT_MAX = 1000;

function websiteHref(url) {
  if (!url) return null;
  const u = url.trim();
  return /^https?:\/\//i.test(u) ? u : `https://${u}`;
}

function RecruiterProfile({ token }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editing, setEditing] = useState(false);
  const EMPTY = {
    full_name: "",
    company_name: "",
    designation: "",
    mobile_number: "",
    location: "",
    company_about: "",
    company_industry: "",
    company_size: "",
    company_website: "",
  };
  const [form, setForm] = useState(EMPTY);

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  function fillForm(data) {
    setForm({
      full_name: data.full_name || "",
      company_name: data.company_name || "",
      designation: data.designation || "",
      mobile_number: data.mobile_number || "",
      location: data.location || "",
      company_about: data.company_about || "",
      company_industry: data.company_industry || "",
      company_size: data.company_size || "",
      company_website: data.company_website || "",
    });
  }

  function loadProfile() {
    setLoading(true);
    fetch(`${API_BASE}/recruiters/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.detail || "Could not load your profile");
        return data;
      })
      .then((data) => {
        setProfile(data);
        fillForm(data);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  function handleFormChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function startEditing(focusAbout) {
    setSaveMessage("");
    setSaveError("");
    setEditing(true);
    if (focusAbout) setTimeout(() => document.getElementById("rp-about")?.focus(), 50);
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    setSaveError("");
    setSaveMessage("");
    setSaving(true);

    try {
      const res = await fetch(`${API_BASE}/recruiters/me`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...form, company_website: form.company_website.trim() }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Failed to update profile");

      setProfile(data);
      fillForm(data);
      const notStored = form.company_about.trim() && !(data.company_about || "").trim();
      setSaveMessage(notStored ? "Saved, but the company summary wasn't stored. Deploy the backend update and try again." : "Profile saved.");
      setEditing(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="hint">Loading profile...</p>;
  if (error) return <p className="msg-error">{error}</p>;
  if (!profile) return null;

  const companyName = profile.company_name || "Your company";
  const companyInitials = getInitials(companyName);
  const facts = [
    profile.company_industry && { label: "Industry", value: profile.company_industry },
    profile.company_size && { label: "Company size", value: profile.company_size },
    profile.location && { label: "Location", value: profile.location },
  ].filter(Boolean);
  const checklist = [
    [!!profile.company_about, "company summary"],
    [!!profile.company_industry, "industry"],
    [!!profile.company_size, "company size"],
    [!!profile.company_website, "website"],
    [!!profile.location, "location"],
    [!!profile.mobile_number, "mobile number"],
  ];
  const done = checklist.filter(([ok]) => ok).length;
  const completion = Math.round(((done + 2) / (checklist.length + 2)) * 100);
  const missing = checklist.filter(([ok]) => !ok).map(([, t]) => t);

  if (editing) {
    const aboutLeft = COMPANY_ABOUT_MAX - form.company_about.length;
    return (
      <div className="cp-page">
        <h2 className="page-title shell-dup-title">My Profile</h2>
        <form onSubmit={handleSaveProfile} className="cp-edit">
          <div className="cp-edit-head">
            <h2>Edit company profile</h2>
            <p className="cp-muted">Candidates see your company details on your job posts. Fields marked * are required.</p>
          </div>

          <section className="cp-section">
            <h3 className="cp-group-title">About the company</h3>
            <div className="cp-grid">
              <div className="field">
                <label htmlFor="rp-company">Company name *</label>
                <input id="rp-company" value={form.company_name} onChange={(e) => handleFormChange("company_name", e.target.value)} required />
              </div>
              <div className="field">
                <label htmlFor="rp-industry">Industry</label>
                <select id="rp-industry" value={form.company_industry} onChange={(e) => handleFormChange("company_industry", e.target.value)}>
                  <option value="">Select</option>
                  {COMPANY_INDUSTRIES.map((i) => <option key={i} value={i}>{i}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="rp-size">Company size</label>
                <select id="rp-size" value={form.company_size} onChange={(e) => handleFormChange("company_size", e.target.value)}>
                  <option value="">Select</option>
                  {COMPANY_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="rp-loc">Location</label>
                <input id="rp-loc" value={form.location} onChange={(e) => handleFormChange("location", e.target.value)} placeholder="e.g. Hosur, Tamil Nadu" />
              </div>
            </div>
            <div className="field">
              <label htmlFor="rp-web">Website</label>
              <input id="rp-web" value={form.company_website} onChange={(e) => handleFormChange("company_website", e.target.value)} placeholder="e.g. www.yourcompany.com" inputMode="url" />
            </div>
            <div className="field">
              <label htmlFor="rp-about">Company summary</label>
              <textarea
                id="rp-about"
                rows={6}
                maxLength={COMPANY_ABOUT_MAX}
                value={form.company_about}
                onChange={(e) => handleFormChange("company_about", e.target.value)}
                placeholder="What does your company make or do? Where are you based, who are your customers, and what is it like to work with you?"
              />
              <div className="rp-count" aria-live="polite">{aboutLeft} characters left</div>
            </div>
          </section>

          <section className="cp-section">
            <h3 className="cp-group-title">Your details</h3>
            <div className="cp-grid">
              <div className="field">
                <label htmlFor="rp-name">Your name *</label>
                <input id="rp-name" value={form.full_name} onChange={(e) => handleFormChange("full_name", e.target.value)} required />
              </div>
              <div className="field">
                <label htmlFor="rp-des">Your designation</label>
                <input id="rp-des" value={form.designation} onChange={(e) => handleFormChange("designation", e.target.value)} placeholder="e.g. HR Manager" />
              </div>
              <div className="field">
                <label htmlFor="rp-mobile">Mobile number</label>
                <input id="rp-mobile" inputMode="numeric" value={form.mobile_number} onChange={(e) => handleFormChange("mobile_number", e.target.value.replace(/\D/g, "").slice(0, 10))} pattern="[0-9]{10}" title="10-digit mobile number" />
              </div>
              <div className="field">
                <label htmlFor="rp-email">Email</label>
                <input id="rp-email" value={profile.email} disabled />
              </div>
            </div>
          </section>

          {saveError && <p className="msg-error">{saveError}</p>}

          <div className="cp-edit-bar">
            <button type="button" className="cp-btn" onClick={() => { setEditing(false); setSaveError(""); fillForm(profile); }} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="cp-btn cp-btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="cp-page">
      <h2 className="page-title shell-dup-title">My Profile</h2>
      {saveMessage && <p className="msg-success">{saveMessage}</p>}

      <section className="cp-card">
        <div className="cp-card-top">
          <div className="cp-avatar rp-logo"><span>{companyInitials}</span></div>
          <div className="cp-card-id">
            <h2>{companyName}</h2>
            <p className="cp-role">{[profile.company_industry, profile.location].filter(Boolean).join(" · ") || "Add your industry and location"}</p>
            {profile.company_website && (
              <p className="cp-loc">
                <a href={websiteHref(profile.company_website)} target="_blank" rel="noopener noreferrer">{profile.company_website}</a>
              </p>
            )}
          </div>
          <button type="button" className="cp-btn cp-btn-primary cp-edit-btn" onClick={() => startEditing(false)}>
            Edit profile
          </button>
        </div>

        {facts.length > 0 && (
          <div className="cp-quick">
            {facts.map((f) => (
              <div key={f.label}>
                <span>{f.label}</span>
                <strong>{f.value}</strong>
              </div>
            ))}
          </div>
        )}

        <div className="cp-progress">
          <div className="cp-progress-label">
            <span>Company profile {completion}% complete</span>
            {missing.length > 0 && <span className="cp-muted">Add {missing.slice(0, 3).join(", ")}</span>}
          </div>
          <div className="cp-bar" role="progressbar" aria-valuenow={completion} aria-valuemin={0} aria-valuemax={100} aria-label="Company profile completion">
            <div style={{ width: `${completion}%` }} />
          </div>
        </div>
      </section>

      <section className="cp-section">
        <div className="cp-section-head">
          <h2>About {profile.company_name || "the company"}</h2>
          {profile.company_about && (
            <button type="button" className="btn-link" onClick={() => startEditing(true)}>Edit</button>
          )}
        </div>
        {profile.company_about ? (
          <p className="cp-summary" style={{ whiteSpace: "pre-line" }}>{profile.company_about}</p>
        ) : (
          <div className="rp-empty">
            <p className="cp-muted">
              Tell candidates what your company does, where you work and why they should join. A good summary gets more applications.
            </p>
            <button type="button" className="cp-btn cp-btn-primary" onClick={() => startEditing(true)}>Write a company summary</button>
          </div>
        )}
      </section>

      <section className="cp-section">
        <div className="cp-section-head"><h2>Recruiter</h2></div>
        <div className="rp-person">
          <div className="cp-avatar cp-avatar-sm"><span>{getInitials(profile.full_name)}</span></div>
          <div>
            <strong>{profile.full_name}</strong>
            {profile.designation && <span className="cp-muted"> · {profile.designation}</span>}
          </div>
        </div>
        <dl className="cp-details" style={{ marginTop: 14 }}>
          <div><dt>Email</dt><dd>{profile.email}</dd></div>
          {profile.mobile_number && <div><dt>Mobile</dt><dd>{profile.mobile_number}</dd></div>}
        </dl>
      </section>

      <DeleteAccountFlow
        token={token}
        endpoint="/recruiters/me"
        description="This permanently removes your recruiter account, all your job posts and the applications on them."
      />
    </div>
  );
}

/* ===== RECRUITER_SHELL_START ===== */
const RECRUITER_UI_CSS = `
.rs-shell{ --rs-bg:#F5F5FA; --rs-surface:#FFFFFF; --rs-ink:#17153B; --rs-muted:#55536E; --rs-line:#E4E3EF;
  --rs-side:#17153B; --rs-side-active:#2E2A66; --rs-side-muted:#B4B1D6; --rs-accent:#5B4BDB; --rs-accent-hover:#3F31B5;
  --rs-soft:#ECEAFD; --rs-soft-ink:#3F31B5; --rs-chip:#EFEEF7; --rs-radius:10px;
  display:flex; min-height:100vh; background:var(--rs-bg); color:var(--rs-ink); text-align:left;
  font-family:'Inter',system-ui,sans-serif; }
.rs-shell *{ box-sizing:border-box; }
.rs-shell .shell-dup-title{ display:none; }
.rs-shell h1,.rs-shell h2,.rs-shell h3{ font-family:'Manrope','Inter',sans-serif; }
.rs-side{ width:232px; flex-shrink:0; background:var(--rs-side); padding:24px 14px; display:flex; flex-direction:column; gap:24px; }
.rs-brand{ display:flex; align-items:center; gap:10px; padding:0 8px; }
.rs-brand img{ width:34px; height:34px; border-radius:8px; background:#fff; }
.rs-brand span{ color:#fff; font-family:'Manrope',sans-serif; font-weight:800; font-size:16px; }
.rs-nav{ display:flex; flex-direction:column; gap:4px; }
.rs-nav-btn{ display:flex; align-items:center; gap:12px; width:100%; min-height:44px; padding:0 14px; border:0; border-radius:var(--rs-radius);
  background:transparent; color:var(--rs-side-muted); font:inherit; font-size:14px; font-weight:600; text-align:left; cursor:pointer; }
.rs-nav-btn:hover{ background:rgba(255,255,255,0.06); color:#fff; }
.rs-nav-btn.on{ background:var(--rs-side-active); color:#fff; font-weight:700; }
.rs-nav-btn svg{ flex-shrink:0; }
.rs-logout{ margin-top:auto; }
.rs-main{ flex:1; min-width:0; display:flex; flex-direction:column; }
.rs-top{ min-height:76px; padding:12px 32px; display:flex; align-items:center; justify-content:space-between; gap:16px; flex-wrap:wrap;
  background:var(--rs-surface); border-bottom:1px solid var(--rs-line); }
.rs-top h1{ margin:0; font-size:22px; font-weight:800; letter-spacing:-0.02em; color:var(--rs-ink); }
.rs-top p{ margin:2px 0 0; font-size:13px; color:var(--rs-muted); }
.rs-post-btn{ min-height:44px; padding:0 20px; border:0; border-radius:var(--rs-radius); background:var(--rs-accent); color:#fff;
  font:inherit; font-size:14px; font-weight:700; cursor:pointer; }
.rs-post-btn:hover{ background:var(--rs-accent-hover); }
.rs-content{ flex:1; padding:28px 32px; min-width:0; }

.rd-wrap{ display:flex; flex-direction:column; gap:24px; }
.rd-stats{ display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:16px; }
.rd-stat{ background:var(--rs-surface); border:1px solid var(--rs-line); border-radius:var(--rs-radius); padding:18px 20px; }
.rd-stat-label{ font-size:13px; font-weight:600; color:var(--rs-muted); }
.rd-stat-value{ font-family:'Manrope',sans-serif; font-size:32px; font-weight:800; letter-spacing:-0.03em; margin-top:4px; }
.rd-stat-note{ font-size:12px; color:var(--rs-muted); }
.rd-panel{ background:var(--rs-surface); border:1px solid var(--rs-line); border-radius:var(--rs-radius); overflow:hidden; }
.rd-panel-head{ display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; padding:16px 22px; border-bottom:1px solid var(--rs-line); }
.rd-panel-head h2{ margin:0; font-size:17px; font-weight:800; color:var(--rs-ink); }
.rd-tabs{ display:flex; gap:4px; padding:4px; background:var(--rs-chip); border-radius:var(--rs-radius); }
.rd-tabs button{ min-height:36px; padding:0 14px; border:0; border-radius:8px; background:transparent; color:var(--rs-muted);
  font:inherit; font-size:13px; font-weight:700; cursor:pointer; }
.rd-tabs button.on{ background:var(--rs-surface); color:var(--rs-ink); box-shadow:0 1px 2px rgba(23,21,59,0.1); }
.rd-empty{ padding:28px 22px; margin:0; color:var(--rs-muted); font-size:14px; }
.rd-table-head,.rd-row{ display:grid; grid-template-columns:minmax(0,2fr) minmax(0,1fr) minmax(0,3.2fr) 104px 112px; gap:14px; align-items:center; padding:12px 22px; }
.rd-table-head{ font-size:12px; font-weight:700; color:var(--rs-muted); text-transform:uppercase; letter-spacing:0.04em; background:var(--rs-bg); }
.rd-row{ border-top:1px solid var(--rs-line); cursor:pointer; }
.rd-row:hover{ background:#FAFAFE; }
.rd-row:focus-visible{ outline:2px solid var(--rs-accent); outline-offset:-2px; }
.rd-job-title{ font-weight:700; font-size:15px; }
.rd-job-sub,.rd-loc{ font-size:13px; color:var(--rs-muted); }
.rd-pipe{ display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:5px; }
.rd-stage{ text-align:center; padding:6px 2px; border-radius:8px; background:var(--rs-chip); color:var(--rs-muted); }
.rd-stage b{ display:block; font-size:15px; }
.rd-stage span{ display:block; font-size:11px; font-weight:600; }
.rd-stage.on{ background:var(--rs-accent); color:#fff; }
.rd-count{ font-weight:700; font-size:14px; }
.rd-actions{ display:flex; gap:6px; justify-content:flex-end; align-items:center; flex-wrap:wrap; }

.cs-wrap{ --cs-ink:#17153B; --cs-ink-soft:#55536E; --cs-line:#E4E3EF; --cs-blue:#5B4BDB; --cs-blue-hover:#3F31B5; --cs-soft:#ECEAFD; --cs-chip:#EFEEF7;
  display:flex; flex-direction:column; gap:20px; color:var(--cs-ink); }
.cs-searchbar{ display:flex; gap:10px; align-items:center; background:#fff; border:1px solid var(--cs-line); border-radius:12px; padding:6px 6px 6px 14px; }
.cs-icon-wrap{ color:var(--cs-ink-soft); display:flex; }
.cs-searchbar input[type="text"]{ flex:1; min-width:0; border:0; outline:0; background:transparent; font:inherit; font-size:15px; padding:10px 4px; color:var(--cs-ink); }
.cs-search-btn{ min-height:44px; padding:0 24px; border:0; border-radius:10px; background:var(--cs-blue); color:#fff; font:inherit; font-size:14px; font-weight:700; cursor:pointer; }
.cs-search-btn:hover{ background:var(--cs-blue-hover); }
.cs-search-btn:disabled{ opacity:0.6; cursor:default; }
.cs-filter-toggle{ display:none; width:44px; height:44px; padding:0 !important; border:1px solid var(--cs-line); border-radius:10px; background:#fff; color:var(--cs-ink); align-items:center; justify-content:center; cursor:pointer; }
.cs-layout{ display:grid; grid-template-columns:250px minmax(0,1fr); gap:22px; align-items:start; }
.cs-panel{ background:#fff; border:1px solid var(--cs-line); border-radius:12px; }
.cs-filters{ padding:18px; position:sticky; top:16px; }
.cs-filters h3{ font-size:16px; font-weight:800; margin:0 0 14px; display:flex; align-items:center; justify-content:space-between; }
.cs-clear{ font-size:13px; font-weight:600; color:var(--cs-blue); background:none; border:0; cursor:pointer; padding:0; }
.cs-filter-group{ margin-bottom:16px; }
.cs-group-label{ display:block; font-size:13px; font-weight:700; color:var(--cs-ink); margin-bottom:6px; }
.cs-filter-group select,.cs-filter-group input{ width:100%; min-height:40px; padding:0 10px; border:1px solid var(--cs-line); border-radius:8px; font:inherit; font-size:14px; color:var(--cs-ink); background:#F5F5FA; }
.cs-range-row{ display:flex; gap:8px; }
.cs-apply{ width:100%; }
.cs-results-bar{ display:flex; align-items:center; justify-content:space-between; margin:0 0 14px; flex-wrap:wrap; gap:10px; }
.cs-results-count{ font-size:14px; color:var(--cs-ink-soft); }
.cs-results-count b{ color:var(--cs-ink); font-weight:800; }
.cs-sort-wrap{ display:flex; align-items:center; gap:8px; font-size:13px; color:var(--cs-ink-soft); }
.cs-sort-wrap select{ min-height:36px; padding:0 8px; border:1px solid var(--cs-line); border-radius:8px; font:inherit; font-size:13px; background:#fff; color:var(--cs-ink); }
.cs-grid{ display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:14px; }
.cs-card{ background:#fff; border:1px solid var(--cs-line); border-radius:12px; padding:16px 18px; display:flex; flex-direction:column; gap:12px; cursor:pointer; transition:border-color .15s ease, box-shadow .15s ease; }
.cs-card:hover{ border-color:#C9C4EF; box-shadow:0 6px 20px rgba(23,21,59,0.07); }
.cs-card:focus-visible{ outline:2px solid var(--cs-blue); outline-offset:2px; }
.cs-card-top{ display:flex; align-items:flex-start; gap:12px; }
.cs-card-id{ flex:1; min-width:0; }
.cs-card-name{ font-family:'Manrope',sans-serif; font-weight:800; font-size:16px; margin:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.cs-card-title{ font-size:13px; color:var(--cs-ink-soft); margin:2px 0 0; }
.cs-card-loc{ font-size:12.5px; color:var(--cs-ink-soft); margin:2px 0 0; }
.cs-exp-badge{ flex-shrink:0; background:var(--cs-chip); color:var(--cs-ink); border-radius:999px; padding:4px 10px; font-weight:700; font-size:12px; white-space:nowrap; }
.cs-headline{ font-size:13px; color:var(--cs-ink-soft); margin:0; }
.cs-meta-row,.cs-skills-row{ display:flex; flex-wrap:wrap; gap:6px; }
.cs-meta-item{ font-size:12px; font-weight:600; padding:4px 10px; border-radius:999px; background:#F5F5FA; border:1px solid var(--cs-line); }
.cs-skill-tag{ font-size:12px; font-weight:600; padding:4px 10px; border-radius:999px; background:var(--cs-soft); color:#3F31B5; }
.cs-skill-tag.extra{ background:transparent; color:var(--cs-ink-soft); border:1px dashed var(--cs-line); }
.cs-incomplete{ display:flex; flex-direction:column; gap:2px; padding:10px 12px; border-radius:8px; background:#FFF8EB; border:1px solid #F5DDAE; }
.cs-incomplete span{ font-size:13px; font-weight:700; color:#7A4A06; }
.cs-incomplete small{ font-size:12px; color:#7A4A06; }
.cs-card-actions{ display:flex; gap:8px; margin-top:auto; }
.cs-btn{ flex:1; min-height:40px; padding:0 14px; border-radius:8px; font:inherit; font-size:13px; font-weight:700; cursor:pointer; text-align:center; border:1px solid transparent; }
.cs-btn-primary{ background:var(--cs-blue); color:#fff; }
.cs-btn-primary:hover{ background:var(--cs-blue-hover); }
.cs-btn-outline{ background:#fff; color:var(--cs-ink); border-color:var(--cs-line); }
.cs-btn-outline:hover{ background:#F5F5FA; }
.cs-btn:disabled{ opacity:0.6; cursor:default; }
.cs-empty-state{ grid-column:1/-1; text-align:center; padding:56px 20px; color:var(--cs-ink-soft); background:#fff; border:1px dashed var(--cs-line); border-radius:12px; }
.cs-empty-big{ font-family:'Manrope',sans-serif; font-size:17px; font-weight:800; color:var(--cs-ink); margin-bottom:6px; }
.cs-empty-state button{ margin-top:14px; background:var(--cs-blue); color:#fff; border:0; border-radius:8px; min-height:40px; padding:0 18px; font-weight:700; font-size:13px; cursor:pointer; }
.cs-pager{ display:flex; justify-content:center; align-items:center; gap:16px; margin-top:20px; font-size:13px; color:var(--cs-ink-soft); }

@media (max-width:1100px){
  .rd-stats{ grid-template-columns:repeat(2,minmax(0,1fr)); }
  .rd-table-head{ display:none; }
  .rd-row{ grid-template-columns:1fr auto; grid-template-areas:"job count" "loc loc" "pipe pipe" "actions actions"; row-gap:10px; padding:16px 18px; }
  .rd-job{ grid-area:job; } .rd-count{ grid-area:count; font-size:13px; color:var(--rs-muted); }
  .rd-loc{ grid-area:loc; margin-top:-6px; } .rd-pipe{ grid-area:pipe; } .rd-actions{ grid-area:actions; justify-content:flex-start; }
  .cs-grid{ grid-template-columns:1fr; }
}
@media (max-width:820px){
  .cs-layout{ grid-template-columns:1fr; }
  .cs-filters{ position:static; display:none; }
  .cs-filters.open{ display:block; }
  .cs-filter-toggle{ display:flex; }
  .cs-search-btn{ padding:0 16px; }
}
@media (max-width:768px){
  .rs-mobile .rd-stat{ padding:12px 14px; }
  .rs-mobile .rd-stat-value{ font-size:26px; }
  .rs-mobile .rd-stat-note{ display:none; }
  .rs-mobile .rd-panel-head{ padding:14px; }
  .rs-mobile .rd-tabs{ width:100%; }
  .rs-mobile .rd-tabs button{ flex:1; }
  .rs-mobile .rd-row{ padding:14px; }
}
`;

const RECRUITER_VIEW_TITLES = {
  packages: ["Packages & tokens", "Your CT token balance and package"],
  dashboard: ["Dashboard", "Your job posts, applicants and interviews in one place"],
  insights: ["Hiring insights", "Trends, hiring and rejection analysis for your jobs"],
  searchCandidates: ["Candidate search", "Find candidates by skill, role and experience"],
  postJob: ["Post a job", "Describe the role and start receiving applicants"],
  campusExploration: ["Campus", "Explore colleges and courses for campus hiring"],
  recruiterInterviews: ["Interviews", "Schedule and run interviews with shortlisted candidates"],
  profile: ["Company profile", "How candidates see your company"],
  privacy: ["Privacy & data", "Your consents, your data and your account"],
};

function RecruiterShell({ token, onLogout }) {
  const [view, setView] = useState("dashboard");
  const { data: planData, plan, refresh: refreshPlan } = useRecruiterPlan(API_BASE, token);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    function handleResize() {
      setIsMobile(window.innerWidth <= 768);
    }
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const tabs = [
    { key: "dashboard", label: "Dashboard", short: "Home", icon: "M4 4h7v7H4V4Zm9 0h7v4h-7V4Zm0 6h7v10h-7V10ZM4 13h7v7H4v-7Z" },
    { key: "insights", label: "Hiring insights", short: "Insights", icon: "M4 20V10m6 10V4m6 16v-7m4 7H2" },
    { key: "searchCandidates", label: "Candidate search", short: "Search", icon: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm10 17-5.6-5.6" },
    { key: "postJob", label: "Post a job", short: "Post", icon: "M12 5v14M5 12h14" },
    { key: "packages", label: "Packages & tokens", short: "Plan", icon: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 4v10M9 9.5c0-1.4 1.3-2.5 3-2.5s3 1.1 3 2.5-1.3 2-3 2.5-3 1.1-3 2.5 1.3 2.5 3 2.5 3-1.1 3-2.5" },
    { key: "profile", label: "Company profile", short: "Profile", icon: "M12 12c2.7 0 5-2.3 5-5s-2.3-5-5-5-5 2.3-5 5 2.3 5 5 5Zm0 2c-4 0-8 2-8 5v2h16v-2c0-3-4-5-8-5Z" },
    { key: "privacy", label: "Privacy & data", short: "Privacy", icon: "M12 3 4 6v6c0 5 3.4 8.3 8 9 4.6-.7 8-4 8-9V6l-8-3Zm-3 9 2 2 4-4" },
    { key: "campusExploration", label: "Campus", short: "Campus", icon: "M12 3 2 8l10 5 10-5-10-5Zm0 10L2 8v8l10 5 10-5V8l-10 5Z" },
  ];
  // Phone bottom bar: these four + "More" (the rest open from More, Campus last)
  const PHONE_BAR = ["dashboard", "searchCandidates", "postJob", "insights"];
  const barTabs = tabs.filter((t) => PHONE_BAR.includes(t.key));
  const moreTabs = tabs.filter((t) => !PHONE_BAR.includes(t.key));
  const [moreOpen, setMoreOpen] = useState(false);
  const [dashTab, setDashTab] = useState("jobs"); // Dashboard switch: "jobs" | "interviews"
  function go(key) {
    setView(key);
    setMoreOpen(false);
  }
  const isLocked = (key) => Boolean(plan && TAB_FEATURE[key] && !plan.features.includes(TAB_FEATURE[key]));
  const lockedPanel = (key) => (
    <LockedFeature
      label={(tabs.find((t) => t.key === key) || {}).label || (key === "recruiterInterviews" ? "Interviews" : "")}
      plan={plan}
      onOpenPackages={() => setView("packages")}
    />
  );

  const [title, subtitle] = RECRUITER_VIEW_TITLES[view] || ["", ""];

  const content = (
    <>
      {view === "profile" && <RecruiterProfile token={token} />}
      {view === "dashboard" && (
        <div role="tablist" aria-label="Dashboard" style={{ display: "flex", gap: 4, padding: 4, marginBottom: 16, background: "#EEEDF7", borderRadius: 12, maxWidth: 360 }}>
          {[["jobs", "Jobs & applicants"], ["interviews", "Interviews"]].map(([k, label]) => (
            <button
              key={k}
              role="tab"
              aria-selected={dashTab === k}
              onClick={() => setDashTab(k)}
              style={{
                flex: 1, minHeight: 40, border: "none", borderRadius: 9, cursor: "pointer", fontWeight: 700, fontSize: 14,
                background: dashTab === k ? "#fff" : "transparent", color: dashTab === k ? "#3B2FB0" : "#55536E",
                boxShadow: dashTab === k ? "0 1px 3px rgba(23,21,59,0.12)" : "none",
              }}
            >
              {label}
              {k === "interviews" && isLocked("recruiterInterviews") && <span aria-label="locked"> 🔒</span>}
            </button>
          ))}
        </div>
      )}
      {view === "dashboard" && dashTab === "jobs" && <LetterResponses apiBase={API_BASE} token={token} />}
      {view === "dashboard" && dashTab === "jobs" && <RecruiterDashboard token={token} onSessionExpired={onLogout} />}
      {view === "dashboard" && dashTab === "interviews" && (isLocked("recruiterInterviews") ? lockedPanel("recruiterInterviews") : <RecruiterInterviews token={token} apiBase={API_BASE} />)}
      {view === "insights" && <RecruiterInsights apiBase={API_BASE} token={token} />}
      {view === "searchCandidates" && (isLocked(view) ? lockedPanel(view) : <CandidateSearch token={token} tokensLeft={plan ? plan.tokens_balance : null} />)}
      {view === "postJob" && (isLocked(view) ? lockedPanel(view) : <PostJobPage token={token} tokensLeft={plan ? plan.tokens_balance : null} onTokensChanged={refreshPlan} />)}
      {view === "campusExploration" && (isLocked(view) ? lockedPanel(view) : <CampusExplorationPage />)}
      {view === "packages" && <RecruiterPackages apiBase={API_BASE} token={token} planData={planData} onChanged={refreshPlan} />}
      {view === "privacy" && <PrivacyCenter apiBase={API_BASE} token={token} role="recruiter" onLogout={onLogout} />}
      <TermsGate apiBase={API_BASE} token={token} onLogout={onLogout} onOpenPrivacy={() => setView("privacy")} />
    </>
  );

  if (isMobile) {
    return (
      <div className="rs-shell rs-mobile" style={{ flexDirection: "column" }}>
        <style>{RECRUITER_UI_CSS + CANDIDATE_PROFILE_CSS}</style>
        <div
          style={{
            display: "flex", alignItems: "center", gap: 10, padding: "0 12px 0 16px", minHeight: 60,
            background: "#17153B", position: "sticky", top: 0, zIndex: 50,
          }}
        >
          <img src={logo} alt="" style={{ width: 30, height: 30, borderRadius: 6, background: "#fff" }} />
          <span style={{ color: "#fff", fontFamily: "'Manrope',sans-serif", fontWeight: 800, fontSize: 16 }}>CoreTech Talents</span>
          <span style={{ marginLeft: "auto", display: "flex", gap: 8, alignItems: "center" }}>
            <TokenChip plan={plan} dark onClick={() => setView("packages")} />
            <LanguagePicker variant="dark" compact />
          </span>
          <button
            onClick={onLogout}
            style={{
              marginLeft: 8, background: "none", border: "1px solid rgba(255,255,255,0.3)",
              color: "#fff", borderRadius: 8, minHeight: 36, padding: "0 12px", fontSize: 13, cursor: "pointer",
            }}
          >
            Log out
          </button>
        </div>

        <div style={{ flex: 1, padding: "16px", paddingBottom: "6rem" }}>
          <h1 style={{ margin: "0 0 14px", fontSize: 22, fontWeight: 800 }}>{title}</h1>
          {content}
        </div>

        <nav
          aria-label="Recruiter menu"
          style={{
            position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 60,
            background: "#fff", borderTop: "1px solid #E4E3EF",
            display: "flex", flexWrap: "nowrap", paddingBottom: "env(safe-area-inset-bottom, 0px)",
          }}
        >
          {[...barTabs, { key: "__more", short: "More", icon: "M5 12h.01M12 12h.01M19 12h.01" }].map((tab) => {
            const isMore = tab.key === "__more";
            const active = isMore ? moreOpen || moreTabs.some((t) => t.key === view) : view === tab.key && !moreOpen;
            return (
              <button
                key={tab.key}
                onClick={() => (isMore ? setMoreOpen((o) => !o) : go(tab.key))}
                aria-current={!isMore && active ? "page" : undefined}
                aria-expanded={isMore ? moreOpen : undefined}
                style={{
                  flex: 1, minWidth: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
                  padding: "8px 0 7px", minHeight: 58, background: "none", border: "none", cursor: "pointer",
                  color: active ? "#5B4BDB" : "#55536E",
                }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={tab.icon} />
                </svg>
                <span style={{ fontSize: 11, fontWeight: active ? 800 : 600 }}>{tab.short}</span>
              </button>
            );
          })}
        </nav>

        {moreOpen && (
          <div
            onClick={() => setMoreOpen(false)}
            style={{ position: "fixed", inset: 0, zIndex: 59, background: "rgba(23,21,59,0.35)" }}
          >
            <div
              role="menu"
              aria-label="More"
              onClick={(e) => e.stopPropagation()}
              style={{
                position: "absolute", left: 0, right: 0, bottom: "calc(58px + env(safe-area-inset-bottom, 0px))",
                background: "#fff", borderRadius: "18px 18px 0 0", padding: "8px 8px 10px",
                boxShadow: "0 -8px 24px rgba(23,21,59,0.15)",
              }}
            >
              {moreTabs.map((tab) => (
                <button
                  key={tab.key}
                  role="menuitem"
                  onClick={() => go(tab.key)}
                  style={{
                    display: "flex", alignItems: "center", gap: 14, width: "100%", minHeight: 52, padding: "0 16px",
                    background: view === tab.key ? "#F1EFFD" : "none", border: "none", borderRadius: 12, cursor: "pointer",
                    color: view === tab.key ? "#3B2FB0" : "#1E1B4B", fontSize: 16, fontWeight: 600, textAlign: "left",
                  }}
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={tab.icon} />
                  </svg>
                  <span>{tab.label}</span>
                  {isLocked(tab.key) && <span aria-label="locked" style={{ marginLeft: "auto", fontSize: 13 }}>🔒</span>}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="rs-shell">
      <style>{RECRUITER_UI_CSS + CANDIDATE_PROFILE_CSS}</style>
      <div className="rs-side">
        <div className="rs-brand">
          <img src={logo} alt="" />
          <span>CoreTech Talents</span>
        </div>
        <nav className="rs-nav" aria-label="Recruiter menu">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              className={"rs-nav-btn" + (view === tab.key ? " on" : "")}
              aria-current={view === tab.key ? "page" : undefined}
              onClick={() => setView(tab.key)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={tab.icon} />
              </svg>
              <span>{tab.label}</span>
              {isLocked(tab.key) && <span aria-label="locked" style={{ marginLeft: "auto", fontSize: 12 }}>🔒</span>}
            </button>
          ))}
        </nav>
        <div style={{ padding: "0 12px 8px" }}><LanguagePicker variant="dark" up /></div>
        <button className="rs-nav-btn rs-logout" onClick={onLogout}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9" />
          </svg>
          <span>Log out</span>
        </button>
      </div>

      <div className="rs-main">
        <header className="rs-top">
          <div>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <TokenChip plan={plan} onClick={() => setView("packages")} />
            {view !== "postJob" && !isLocked("postJob") && (
              <button className="rs-post-btn" onClick={() => setView("postJob")}>+ Post a job</button>
            )}
          </div>
        </header>
        <div className="rs-content">{content}</div>
      </div>
    </div>
  );
}
/* ===== RECRUITER_SHELL_END ===== */

const CANDIDATE_VIEW_TITLES = {
  profile: ["My profile", "Keep your profile complete to get matched to more jobs"],
  browseJobs: ["Jobs", "Openings from verified companies"],
  myApplications: ["My applications", "Track where each application stands"],
  myInterviews: ["My interviews", "Upcoming and past interviews"],
  myResume: ["My resume", "Upload or update the resume recruiters see"],
  privacy: ["Privacy & data", "Who sees your profile, your data and your account"],
};

function CandidateShell({ token, onLogout }) {
  const [view, setView] = useState("profile");
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    function handleResize() {
      setIsMobile(window.innerWidth <= 768);
    }
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const tabs = [
    { key: "profile", label: "My profile", short: "Profile", icon: "M12 12c2.7 0 5-2.3 5-5s-2.3-5-5-5-5 2.3-5 5 2.3 5 5 5Zm0 2c-4 0-8 2-8 5v2h16v-2c0-3-4-5-8-5Z" },
    { key: "browseJobs", label: "Jobs", short: "Jobs", icon: "M4 8h16v11H4zM9 8V5h6v3M4 13h16" },
    { key: "myApplications", label: "Applications", short: "Applied", icon: "M9 12l2 2 4-4M7 3h10a2 2 0 0 1 2 2v14l-7-3-7 3V5a2 2 0 0 1 2-2Z" },
    { key: "myInterviews", label: "Interviews", short: "Interviews", icon: "M8 7V3m8 4V3M4 11h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z" },
    { key: "myResume", label: "Resume", short: "Resume", icon: "M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm8 8H8m8 4H8m4-8H8" },
    { key: "privacy", label: "Privacy & data", short: "Privacy", icon: "M12 3 4 6v6c0 5 3.4 8.3 8 9 4.6-.7 8-4 8-9V6l-8-3Zm-3 9 2 2 4-4" },
  ];

  const [title, subtitle] = CANDIDATE_VIEW_TITLES[view] || ["", ""];

  const content = (
    <>
      {view === "profile" && <CandidateProfile token={token} />}
      {view === "browseJobs" && <CandidateJobs token={token} apiBase={API_BASE} />}
      {view === "myApplications" && (
        <CandidateApplications
          token={token}
          apiBase={API_BASE}
          onBrowse={() => setView("browseJobs")}
          onInterviews={() => setView("myInterviews")}
        />
      )}
      {view === "myInterviews" && <MyInterviews token={token} apiBase={API_BASE} onBack={() => setView("profile")} />}
      {view === "myResume" && <MyResume token={token} onBack={() => setView("profile")} />}
      {view === "privacy" && <PrivacyCenter apiBase={API_BASE} token={token} role="candidate" onLogout={onLogout} />}
      <TermsGate apiBase={API_BASE} token={token} onLogout={onLogout} onOpenPrivacy={() => setView("privacy")} />
    </>
  );

  if (isMobile) {
    return (
      <div className="rs-shell rs-mobile" style={{ flexDirection: "column" }}>
        <style>{RECRUITER_UI_CSS + CANDIDATE_PROFILE_CSS}</style>
        <div
          style={{
            display: "flex", alignItems: "center", gap: 10, padding: "0 12px 0 16px", minHeight: 60,
            background: "#17153B", position: "sticky", top: 0, zIndex: 50,
          }}
        >
          <img src={logo} alt="" style={{ width: 30, height: 30, borderRadius: 6, background: "#fff" }} />
          <span style={{ color: "#fff", fontFamily: "'Manrope',sans-serif", fontWeight: 800, fontSize: 16 }}>CoreTech Talents</span>
          <span style={{ marginLeft: "auto" }}><LanguagePicker variant="dark" compact /></span>
          <button
            onClick={onLogout}
            style={{
              marginLeft: 8, background: "none", border: "1px solid rgba(255,255,255,0.3)",
              color: "#fff", borderRadius: 8, minHeight: 36, padding: "0 12px", fontSize: 13, cursor: "pointer",
            }}
          >
            Log out
          </button>
        </div>

        <div style={{ flex: 1, padding: "16px", paddingBottom: "6rem" }}>
          <h1 style={{ margin: "0 0 14px", fontSize: 22, fontWeight: 800 }}>{title}</h1>
          {content}
        </div>

        <nav
          aria-label="Candidate menu"
          style={{
            position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 60,
            background: "#fff", borderTop: "1px solid #E4E3EF",
            display: "flex", flexWrap: "nowrap", paddingBottom: "env(safe-area-inset-bottom, 0px)",
          }}
        >
          {tabs.map((tab) => {
            const active = view === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setView(tab.key)}
                aria-current={active ? "page" : undefined}
                style={{
                  flex: 1, minWidth: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
                  padding: "8px 0 7px", minHeight: 58, background: "none", border: "none", cursor: "pointer",
                  color: active ? "#5B4BDB" : "#55536E",
                }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={tab.icon} />
                </svg>
                <span style={{ fontSize: 11, fontWeight: active ? 800 : 600 }}>{tab.short}</span>
              </button>
            );
          })}
        </nav>
      </div>
    );
  }

  return (
    <div className="rs-shell">
      <style>{RECRUITER_UI_CSS + CANDIDATE_PROFILE_CSS}</style>
      <div className="rs-side">
        <div className="rs-brand">
          <img src={logo} alt="" />
          <span>CoreTech Talents</span>
        </div>
        <nav className="rs-nav" aria-label="Candidate menu">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              className={"rs-nav-btn" + (view === tab.key ? " on" : "")}
              aria-current={view === tab.key ? "page" : undefined}
              onClick={() => setView(tab.key)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={tab.icon} />
              </svg>
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
        <div style={{ padding: "0 12px 8px" }}><LanguagePicker variant="dark" up /></div>
        <button className="rs-nav-btn rs-logout" onClick={onLogout}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9" />
          </svg>
          <span>Log out</span>
        </button>
      </div>

      <div className="rs-main">
        <header className="rs-top">
          <div>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
          {view !== "browseJobs" && (
            <button className="rs-post-btn" onClick={() => setView("browseJobs")}>Browse jobs</button>
          )}
        </header>
        <div className="rs-content">{content}</div>
      </div>
    </div>
  );
}

function AdminAnalytics({ adminKey }) {
  const [series, setSeries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_BASE}/admin/analytics?days=30`, { headers: { "X-Admin-Key": adminKey } })
      .then((res) => res.json())
      .then((data) => setSeries(data.series || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [adminKey]);

  if (loading) return <p className="hint">Loading analytics...</p>;
  if (error) return <p className="msg-error">{error}</p>;
  if (series.length === 0) return null;

  const width = 700;
  const height = 220;
  const padding = 30;
  const maxVal = Math.max(1, ...series.flatMap((d) => [d.candidates, d.recruiters, d.applications]));

  function pointsFor(key) {
    return series
      .map((d, i) => {
        const x = padding + (i / (series.length - 1)) * (width - padding * 2);
        const y = height - padding - (d[key] / maxVal) * (height - padding * 2);
        return `${x},${y}`;
      })
      .join(" ");
  }

  const lines = [
    { key: "candidates", color: "#5B4BDB", label: "Candidates" },
    { key: "recruiters", color: "#1E8E5A", label: "Recruiters" },
    { key: "applications", color: "#D85A30", label: "Applications" },
  ];

  return (
    <div className="card" style={{ marginBottom: "1.5rem" }}>
      <h3 style={{ marginBottom: "0.25rem" }}>Portal activity — last 30 days</h3>
      <p className="hint" style={{ marginBottom: "1rem" }}>New candidates, recruiters, and applications per day</p>

      <div style={{ display: "flex", gap: "16px", marginBottom: "0.75rem", flexWrap: "wrap" }}>
        {lines.map((l) => (
          <div key={l.key} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ width: 10, height: 10, borderRadius: "50%", background: l.color, display: "inline-block" }}></span>
            <span className="hint">{l.label}</span>
          </div>
        ))}
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", height: "auto", display: "block" }}>
        <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="var(--line, #ddd)" strokeWidth="1" />
        <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="var(--line, #ddd)" strokeWidth="1" />

        {lines.map((l) => (
          <polyline key={l.key} points={pointsFor(l.key)} fill="none" stroke={l.color} strokeWidth="2" />
        ))}
      </svg>
    </div>
  );
}

const ADMIN_SECTIONS = [
  ["overview", "Overview", "📊"],
  ["candidates", "Candidates", "👥"],
  ["recruiters", "Recruiters", "🏢"],
  ["packages", "Packages", "🪙"],
  ["jobs", "Jobs", "💼"],
  ["jobreports", "Job reports", "🚩"],
  ["adrequests", "Ad requests", "📣"],
  ["privacy", "Privacy & DPDP", "🔐"],
  ["reports", "Maintenance", "🛡️"],
  ["contact", "Contact queries", "✉️"],
];

function AdminDashboard({ adminKey, onBack }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [section, setSection] = useState("overview");
  const [pendingCount, setPendingCount] = useState(0);
  const [importOnOpen, setImportOnOpen] = useState(false);
  const [reportCount, setReportCount] = useState(0);
  const [packageCount, setPackageCount] = useState(0);
  const [privacyCount, setPrivacyCount] = useState(0);
  const [adCount, setAdCount] = useState(0);

  useEffect(() => {
    fetch(`${API_BASE}/admin/dashboard`, { headers: { "X-Admin-Key": adminKey } })
      .then((res) => res.json())
      .then((data) => setStats(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
    fetch(`${API_BASE}/admin/recruiters/pending`, { headers: { "X-Admin-Key": adminKey } })
      .then((res) => (res.ok ? res.json() : []))
      .then((list) => setPendingCount(Array.isArray(list) ? list.length : 0))
      .catch(() => {});
    fetch(`${API_BASE}/admin/job-reports/summary`, { headers: { "X-Admin-Key": adminKey } })
      .then((res) => (res.ok ? res.json() : null))
      .then((sum) => setReportCount(sum ? sum.new : 0))
      .catch(() => {});
    fetch(`${API_BASE}/admin/packages/summary`, { headers: { "X-Admin-Key": adminKey } })
      .then((res) => (res.ok ? res.json() : null))
      .then((sum) => setPackageCount(sum ? sum.pending : 0))
      .catch(() => {});
    fetch(`${API_BASE}/admin/promotions/summary`, { headers: { "X-Admin-Key": adminKey } })
      .then((res) => (res.ok ? res.json() : null))
      .then((sum) => setAdCount(sum ? sum.pending : 0))
      .catch(() => {});
    fetch(`${API_BASE}/privacy/admin/overview`, { headers: { "X-Admin-Key": adminKey } })
      .then((res) => (res.ok ? res.json() : null))
      .then((o) => setPrivacyCount(o ? o.requests_open + o.incidents_open : 0))
      .catch(() => {});
  }, [adminKey]);

  function go(key, openImport = false) {
    setImportOnOpen(openImport);
    setSection(key);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const kpis = stats
    ? [
        ["Total candidates", stats.total_candidates, "candidates"],
        ["Total recruiters", stats.total_recruiters, "recruiters"],
        ["Active jobs", stats.active_jobs, "jobs"],
        ["Total jobs", stats.total_jobs, "jobs"],
        ["Applications", stats.total_applications, null],
        ["Job views", stats.total_views, null],
      ]
    : [];

  return (
    <div className="ac-shell">
      <aside className="ac-side">
        <div className="ac-brand">
          <small>Super admin</small>
          <strong>CoreTech Console</strong>
        </div>
        <nav className="ac-nav">
          {ADMIN_SECTIONS.map(([key, label, icon]) => (
            <button key={key} type="button" className={section === key ? "is-active" : ""} onClick={() => go(key)}>
              <span className="ac-ico" aria-hidden="true">{icon}</span>
              {label}
              {key === "recruiters" && pendingCount > 0 && <span className="ac-count">{pendingCount}</span>}
              {key === "jobreports" && reportCount > 0 && <span className="ac-count">{reportCount}</span>}
              {key === "packages" && packageCount > 0 && <span className="ac-count">{packageCount}</span>}
              {key === "privacy" && privacyCount > 0 && <span className="ac-count">{privacyCount}</span>}
              {key === "adrequests" && adCount > 0 && <span className="ac-count">{adCount}</span>}
            </button>
          ))}
        </nav>
        <div className="ac-side-foot">
          <LanguagePicker />
          <a className="ac-sitelink" href="/" target="_blank" rel="noopener noreferrer">View website ↗</a>
          <button type="button" className="ac-logout" onClick={onBack}>Log out</button>
        </div>
      </aside>

      <main className="ac-main">
        <div className="ac-mobile-nav">
          {ADMIN_SECTIONS.map(([key, label, icon]) => (
            <button key={key} type="button" className={section === key ? "is-active" : ""} onClick={() => go(key)}>
              {icon} {label}{key === "recruiters" && pendingCount > 0 ? ` (${pendingCount})` : ""}{key === "jobreports" && reportCount > 0 ? ` (${reportCount})` : ""}{key === "packages" && packageCount > 0 ? ` (${packageCount})` : ""}{key === "privacy" && privacyCount > 0 ? ` (${privacyCount})` : ""}{key === "adrequests" && adCount > 0 ? ` (${adCount})` : ""}
            </button>
          ))}
          <button type="button" onClick={onBack}>Log out</button>
        </div>

        {section === "overview" && (
          <>
            <div className="ac-pagehead">
              <div>
                <small>Super admin</small>
                <h1>Platform overview</h1>
                <p>How CoreTech Talents is doing today.</p>
              </div>
              <button type="button" className="ac-btn" onClick={() => go("candidates", true)}>⬆ Upload candidates</button>
            </div>
            {loading && <p className="hint">Loading dashboard...</p>}
            {error && <p className="msg-error">{error}</p>}
            {stats && (
              <div className="ac-kpis">
                {kpis.map(([label, value, target]) => (
                  <div className="ac-kpi" key={label}>
                    <p>{label}</p>
                    <strong>{value ?? "–"}</strong>
                    {target && <button type="button" onClick={() => go(target)}>Manage →</button>}
                  </div>
                ))}
              </div>
            )}
            {packageCount > 0 && (
              <div className="ac-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", borderColor: "#DDD6FE", background: "#F5F3FF" }}>
                <span>🪙 <b>{packageCount}</b> package request{packageCount === 1 ? "" : "s"} waiting for your approval.</span>
                <button type="button" className="ac-btn ac-btn-sm" onClick={() => go("packages")}>Review requests</button>
              </div>
            )}
            {adCount > 0 && (
              <div className="ac-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", borderColor: "#FDE68A", background: "#FFFBEB" }}>
                <span>📣 <b>{adCount}</b> YouTube/WhatsApp ad request{adCount === 1 ? "" : "s"} waiting for your approval.</span>
                <button type="button" className="ac-btn ac-btn-sm" onClick={() => go("adrequests")}>Review ad requests</button>
              </div>
            )}
            {reportCount > 0 && (
              <div className="ac-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", borderColor: "#FED7AA", background: "#FFF7ED" }}>
                <span>🚩 <b>{reportCount}</b> new job report{reportCount === 1 ? "" : "s"} from candidates.</span>
                <button type="button" className="ac-btn ac-btn-sm" onClick={() => go("jobreports")}>Review reports</button>
              </div>
            )}
            {privacyCount > 0 && (
              <div className="ac-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", borderColor: "#FECACA", background: "#FEF2F2" }}>
                <span>🔐 <b>{privacyCount}</b> open privacy request{privacyCount === 1 ? "" : "s"} or breach incident{privacyCount === 1 ? "" : "s"}. Requests must be answered within 15 days.</span>
                <button type="button" className="ac-btn ac-btn-sm" onClick={() => go("privacy")}>Open Privacy &amp; DPDP</button>
              </div>
            )}
            {pendingCount > 0 && (
              <div className="ac-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <span><b>{pendingCount}</b> recruiter{pendingCount === 1 ? " is" : "s are"} waiting for approval.</span>
                <button type="button" className="ac-btn ac-btn-sm" onClick={() => go("recruiters")}>Review now</button>
              </div>
            )}
            <AdminAnalytics adminKey={adminKey} />
            <SignupSources apiBase={API_BASE} adminKey={adminKey} />
          </>
        )}

        {section === "candidates" && <AdminCandidates apiBase={API_BASE} adminKey={adminKey} startWithImport={importOnOpen} />}

        {section === "recruiters" && (
          <>
            <div className="ac-pagehead"><div><small>Companies</small><h1>Recruiters</h1><p>Approve new recruiters and manage existing ones.</p></div></div>
            <PendingRecruiters adminKey={adminKey} />
            <AllRecruiters adminKey={adminKey} />
          </>
        )}

        {section === "jobs" && <AdminJobs apiBase={API_BASE} adminKey={adminKey} />}

        {section === "packages" && <AdminPackages apiBase={API_BASE} adminKey={adminKey} onCountChange={setPackageCount} />}

        {section === "jobreports" && <AdminJobReports apiBase={API_BASE} adminKey={adminKey} onCountChange={setReportCount} />}

        {section === "adrequests" && <AdminPromotions apiBase={API_BASE} adminKey={adminKey} onCountChange={setAdCount} />}

        {section === "privacy" && <AdminPrivacy apiBase={API_BASE} adminKey={adminKey} />}

        {section === "reports" && (
          <>
            <div className="ac-pagehead"><div><small>Health</small><h1>Maintenance</h1><p>Monthly checks for bugs, security and data privacy.</p></div></div>
            <MaintenanceReports apiBase={API_BASE} adminKey={adminKey} />
          </>
        )}

        {section === "contact" && (
          <>
            <div className="ac-pagehead"><div><small>Inbox</small><h1>Contact queries</h1><p>Messages sent through the website contact form.</p></div></div>
            <ContactQueries adminKey={adminKey} />
          </>
        )}
      </main>
    </div>
  );
}

function PendingRecruiters({ adminKey }) {
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [approvingId, setApprovingId] = useState(null);
  const [rejectingId, setRejectingId] = useState(null);

  function loadPending() {
    setLoading(true);
    fetch(`${API_BASE}/admin/recruiters/pending`, { headers: { "X-Admin-Key": adminKey } })
      .then((res) => res.json())
      .then((data) => setPending(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadPending();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminKey]);

  async function handleApprove(recruiterId) {
    setApprovingId(recruiterId);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/admin/recruiters/${recruiterId}/approve`, {
        method: "POST",
        headers: { "X-Admin-Key": adminKey },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Failed to approve recruiter");

      setPending((prev) => prev.filter((r) => r.id !== recruiterId));
    } catch (err) {
      setError(err.message);
    } finally {
      setApprovingId(null);
    }
  }

  async function handleReject(recruiterId) {
    if (!window.confirm("Reject this recruiter? This cannot be undone.")) return;

    setRejectingId(recruiterId);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/admin/recruiters/${recruiterId}/reject`, {
        method: "POST",
        headers: { "X-Admin-Key": adminKey },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Failed to reject recruiter");

      setPending((prev) => prev.filter((r) => r.id !== recruiterId));
    } catch (err) {
      setError(err.message);
    } finally {
      setRejectingId(null);
    }
  }

  return (
    <div className="card">
      <h3 style={{ marginBottom: "0.75rem" }}>Pending Recruiter Approvals</h3>

      {loading && <p className="hint">Loading pending recruiters...</p>}
      {error && <p className="msg-error">{error}</p>}
      {!loading && pending.length === 0 && <p className="empty-state">No recruiters awaiting approval.</p>}

      {pending.map((r) => (
        <div key={r.id} className="applicant-row">
          <p className="name">{r.full_name}</p>
          <p className="meta">
            {r.email} · {r.company_name} · {r.designation}
          </p>
          <div className="applicant-actions">
            <button
              className="btn-primary"
              onClick={() => handleApprove(r.id)}
              disabled={approvingId === r.id || rejectingId === r.id}
            >
              {approvingId === r.id ? "Approving..." : "Approve"}
            </button>
            <button
              onClick={() => handleReject(r.id)}
              disabled={approvingId === r.id || rejectingId === r.id}
            >
              {rejectingId === r.id ? "Rejecting..." : "Reject"}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

function IntroAnimation({ onFinish }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onFinish();
    }, 4000);
    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #130E38 0%, #1B1452 100%)",
        zIndex: 9999,
      }}
    >
      <img
        src={logo}
        alt="Coretech Talents"
        style={{
          width: 120,
          height: 120,
          animation: "introPop 1s ease-out forwards",
        }}
      />
      <h1
        style={{
          color: "#fff",
          fontSize: "1.8rem",
          marginTop: "1.25rem",
          opacity: 0,
          animation: "introFadeUp 0.8s ease-out 0.5s forwards",
        }}
      >
        Coretech Talents
      </h1>
      <p
        style={{
          color: "#C3BCFF",
          fontSize: "0.95rem",
          marginTop: "0.5rem",
          opacity: 0,
          animation: "introFadeUp 0.8s ease-out 0.9s forwards",
        }}
      >
        Connecting talent with opportunity
      </p>

      <style>{`
        @keyframes introPop {
          0% { transform: scale(0.6); opacity: 0; }
          60% { transform: scale(1.08); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes introFadeUp {
          0% { transform: translateY(10px); opacity: 0; }
          100% { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

function AllRecruiters({ adminKey }) {
  const [recruiters, setRecruiters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  function loadRecruiters() {
    setLoading(true);
    fetch(`${API_BASE}/admin/recruiters`, { headers: { "X-Admin-Key": adminKey } })
      .then((res) => res.json())
      .then((data) => setRecruiters(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadRecruiters();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminKey]);

  async function handleDelete(recruiterId) {
    setDeletingId(recruiterId);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/admin/recruiters/${recruiterId}`, {
        method: "DELETE",
        headers: { "X-Admin-Key": adminKey },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Failed to delete recruiter");

      setRecruiters((prev) => prev.filter((r) => r.id !== recruiterId));
      setConfirmId(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="card" style={{ marginTop: "1.5rem" }}>
      <h3 style={{ marginBottom: "0.75rem" }}>All Recruiters</h3>

      {loading && <p className="hint">Loading recruiters...</p>}
      {error && <p className="msg-error">{error}</p>}
      {!loading && recruiters.length === 0 && <p className="empty-state">No recruiters found.</p>}

      {recruiters.map((r) => (
        <div key={r.id} className="applicant-row">
          <p className="name">
            {r.full_name} {r.is_active === false && <span style={{ color: "#B3261E", fontSize: "0.8rem" }}>(inactive/pending)</span>}
          </p>
          <p className="meta">
            {r.email} · {r.company_name} · {r.designation}
          </p>

          {confirmId === r.id ? (
            <div className="applicant-actions">
              <span style={{ fontSize: 13, color: "#B3261E", marginRight: 8 }}>Delete this recruiter permanently?</span>
              <button
                onClick={() => handleDelete(r.id)}
                disabled={deletingId === r.id}
                style={{ background: "#A32D2D", color: "#fff", border: "none" }}
              >
                {deletingId === r.id ? "Deleting..." : "Confirm Delete"}
              </button>
              <button onClick={() => setConfirmId(null)} disabled={deletingId === r.id}>
                Cancel
              </button>
            </div>
          ) : (
            <div className="applicant-actions">
              <button onClick={() => setConfirmId(r.id)} style={{ color: "#B3261E" }}>
                Delete
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function ContactUsModal({ onClose }) {
  const [form, setForm] = useState({ name: "", email: "", mobile_number: "", query: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch(`${API_BASE}/contact/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Failed to submit query");

      setSubmitted(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div className="form-card" style={{ maxWidth: 420, width: "90%" }} onClick={(e) => e.stopPropagation()}>
        <button className="btn-link" style={{ float: "right" }} onClick={onClose}>✕</button>
        <h2>Contact Us</h2>

        {submitted ? (
          <>
            <p className="msg-success" style={{ marginTop: "1rem" }}>
              Thanks, {form.name.split(" ")[0]}! We've received your query and will get back to you soon.
            </p>
            <button className="btn-primary" style={{ marginTop: "1rem" }} onClick={onClose}>Close</button>
          </>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label>Name</label>
              <input type="text" name="name" value={form.name} onChange={handleChange} required />
            </div>
            <div className="field">
              <label>Email</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} required />
            </div>
            <div className="field">
              <label>Mobile Number</label>
              <input type="tel" name="mobile_number" value={form.mobile_number} onChange={handleChange} required />
            </div>
            <div className="field">
              <label>Your Query</label>
              <textarea name="query" rows={4} value={form.query} onChange={handleChange} required />
            </div>
            {error && <p className="msg-error">{error}</p>}
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function ContactQueries({ adminKey }) {
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  function loadQueries() {
    setLoading(true);
    fetch(`${API_BASE}/contact/`, { headers: { "X-Admin-Key": adminKey } })
      .then((res) => res.json())
      .then((data) => setQueries(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadQueries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminKey]);

  async function handleResolve(id) {
    try {
      await fetch(`${API_BASE}/contact/${id}/resolve`, {
        method: "PATCH",
        headers: { "X-Admin-Key": adminKey },
      });
      setQueries((prev) => prev.map((q) => (q.id === id ? { ...q, is_resolved: true } : q)));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="card" style={{ marginTop: "1.5rem" }}>
      <h3 style={{ marginBottom: "0.75rem" }}>Contact Queries</h3>

      {loading && <p className="hint">Loading queries...</p>}
      {error && <p className="msg-error">{error}</p>}
      {!loading && queries.length === 0 && <p className="empty-state">No queries yet.</p>}

      {queries.map((q) => (
        <div key={q.id} className="applicant-row">
          <p className="name">{q.name} {q.is_resolved && <span style={{ color: "#C3BCFF", fontSize: "0.8rem" }}>(Resolved)</span>}</p>
          <p className="meta">{q.email} · {q.mobile_number}</p>
          <p style={{ margin: "0.5rem 0" }}>{q.query}</p>
          {!q.is_resolved && (
            <div className="applicant-actions">
              <button className="btn-primary" onClick={() => handleResolve(q.id)}>Mark Resolved</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ================= JOB DETAIL PAGE (per-job URL, SEO meta + JSON-LD) =================
function JobDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [applyStatus, setApplyStatus] = useState("idle");
  const [applyMessage, setApplyMessage] = useState("");

  const candidateToken = localStorage.getItem("candidate_token");

  useEffect(() => {
    setLoading(true);
    fetch(`${API_BASE}/jobs/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Job not found");
        return res.json();
      })
      .then((data) => setJob(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!job) return;

    const previousTitle = document.title;
    document.title = `${job.title}${job.company_name ? ` at ${job.company_name}` : ""} | Coretech Talents`;

    let metaDesc = document.querySelector('meta[name="description"]');
    let createdMetaDesc = false;
    if (!metaDesc) {
      metaDesc = document.createElement("meta");
      metaDesc.setAttribute("name", "description");
      document.head.appendChild(metaDesc);
      createdMetaDesc = true;
    }
    const previousDesc = metaDesc.getAttribute("content");
    metaDesc.setAttribute(
      "content",
      job.description ? job.description.slice(0, 155) : `${job.title} - ${job.location} - Apply now on Coretech Talents.`
    );

    const scriptId = "job-jsonld";
    let script = document.getElementById(scriptId);
    let createdScript = false;
    if (!script) {
      script = document.createElement("script");
      script.id = scriptId;
      script.type = "application/ld+json";
      document.head.appendChild(script);
      createdScript = true;
    }
    script.textContent = JSON.stringify({
      "@context": "https://schema.org/",
      "@type": "JobPosting",
      title: job.title,
      description: job.description,
      datePosted: job.created_at,
      employmentType: job.employment_type,
      hiringOrganization: {
        "@type": "Organization",
        name: job.company_name || "Coretech Talents",
      },
      jobLocation: {
        "@type": "Place",
        address: { "@type": "PostalAddress", addressLocality: job.location, addressCountry: "IN" },
      },
    });

    return () => {
      document.title = previousTitle;
      if (createdMetaDesc) {
        metaDesc.remove();
      } else if (previousDesc !== null) {
        metaDesc.setAttribute("content", previousDesc);
      }
      if (createdScript) {
        script.remove();
      } else {
        script.textContent = "";
      }
    };
  }, [job]);

  async function handleApply() {
    if (!candidateToken) {
      navigate("/");
      return;
    }

    setApplyStatus("applying");
    setApplyMessage("");

    try {
      const res = await fetch(`${API_BASE}/candidates/jobs/${job.id}/apply`, {
        method: "POST",
        headers: { Authorization: `Bearer ${candidateToken}` },
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (res.status === 400 && data.detail?.toLowerCase().includes("already applied")) {
          setApplyStatus("applied");
          setApplyMessage("Already applied");
          return;
        }
        throw new Error(data.detail || "Failed to apply");
      }

      setApplyStatus("applied");
      setApplyMessage("Applied successfully");
    } catch (err) {
      setApplyStatus("error");
      setApplyMessage(err.message);
    }
  }

  if (loading) {
    return (
      <div className="container" style={{ paddingTop: "2.5rem" }}>
        <p className="empty-state">Loading job...</p>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="container" style={{ paddingTop: "2.5rem" }}>
        <p className="msg-error">{error || "Job not found"}</p>
        <Link to="/" className="btn-link">← Back to home</Link>
      </div>
    );
  }

  const skills = (job.skills_required || "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => Boolean(s) && s.toLowerCase() !== "none");
  const isApplied = applyStatus === "applied";

  return (
    <div className="container" style={{ paddingTop: "2.5rem", paddingBottom: "2rem" }}>
      <Link to="/" className="btn-link">← Back to home</Link>

      <div className="card" style={{ maxWidth: 700, margin: "1.5rem auto" }}>
        <h2>{job.title}</h2>
        <p className="card-meta">{job.company_name} · {job.location} · {job.employment_type}</p>

        {(job.experience_required || job.salary || job.domain) && (
          <p className="card-meta card-meta-secondary">
            {job.experience_required && <span>{job.experience_required}</span>}
            {job.experience_required && (job.salary || job.domain) && " · "}
            {job.salary && <span>{job.salary}</span>}
            {job.salary && job.domain && " · "}
            {job.domain && <span>{job.domain}</span>}
          </p>
        )}

        <p className="card-desc">{job.description}</p>
        <JobExtrasView job={job} />

        {skills.length > 0 && (
          <div className="tags">
            {skills.map((s) => (
              <span className="tag" key={s}>{s}</span>
            ))}
          </div>
        )}

        <button
          className={isApplied ? "btn-applied" : "btn-primary"}
          onClick={handleApply}
          disabled={applyStatus === "applying" || isApplied}
        >
          {applyStatus === "applying" ? "Applying..." : isApplied ? "Applied ✓" : "Apply"}
        </button>
        {applyMessage && (
          <span className={`status-line ${applyStatus === "error" ? "msg-error" : "msg-success"}`}>
            <span className={`status-dot ${applyStatus}`}></span>
            {applyMessage}
          </span>
        )}

        <ShareJobButton job={job} />
        <ReportJobButton job={job} apiBase={API_BASE} />
      </div>
    </div>
  );
}
const CITY_DISPLAY_NAMES = {
  chennai: "Chennai",
  coimbatore: "Coimbatore",
  madurai: "Madurai",
  hosur: "Hosur",
};

function CityJobsPage() {
  const { citySlug } = useParams();
  const cityName = CITY_DISPLAY_NAMES[citySlug?.toLowerCase()] || null;

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const candidateToken = localStorage.getItem("candidate_token");

  useEffect(() => {
    setLoading(true);
    fetch(`${API_BASE}/jobs/`)
      .then((res) => res.json())
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        const filtered = cityName
          ? list.filter((job) =>
              (job.location || "").toLowerCase().includes(cityName.toLowerCase())
            )
          : [];
        setJobs(filtered);
      })
      .catch(() => setJobs([]))
      .finally(() => setLoading(false));
  }, [cityName]);

  useEffect(() => {
    if (!cityName) return;

    const previousTitle = document.title;
    document.title = `Jobs in ${cityName} | Coretech Talents`;

    let metaDesc = document.querySelector('meta[name="description"]');
    let createdMetaDesc = false;
    if (!metaDesc) {
      metaDesc = document.createElement("meta");
      metaDesc.setAttribute("name", "description");
      document.head.appendChild(metaDesc);
      createdMetaDesc = true;
    }
    const previousDesc = metaDesc.getAttribute("content");
    metaDesc.setAttribute(
      "content",
      `Browse the latest IT and non-IT job openings in ${cityName}, Tamil Nadu. Apply directly on CoreTech Talents.`
    );

    return () => {
      document.title = previousTitle;
      if (createdMetaDesc) {
        metaDesc.remove();
      } else if (previousDesc !== null) {
        metaDesc.setAttribute("content", previousDesc);
      }
    };
  }, [cityName]);

  if (!cityName) {
    return (
      <div className="container" style={{ paddingTop: "2.5rem" }}>
        <p className="msg-error">City not found.</p>
        <Link to="/" className="btn-link">← Back to home</Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: "2.5rem", paddingBottom: "2rem" }}>
      <Link to="/" className="btn-link">← Back to home</Link>

      <div style={{ maxWidth: 700, margin: "1.5rem auto 0" }}>
        <h1 className="page-title">Jobs in {cityName}</h1>
        <p className="card-desc" style={{ marginBottom: "1.5rem" }}>
          {loading
            ? "Loading openings..."
            : `${jobs.length} opening${jobs.length === 1 ? "" : "s"} currently listed in ${cityName}.`}
        </p>

        {!loading && jobs.length === 0 && (
          <p className="empty-state">
            No openings in {cityName} right now — check back soon, or{" "}
            <Link to="/">browse all jobs</Link>.
          </p>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} token={candidateToken} onRequireLogin={() => {}} />
          ))}
        </div>
      </div>
    </div>
  );
}

function MainApp() {
  const [introDone, setIntroDone] = useState(false);
  const [error, setError] = useState(null);
  const [showSplash, setShowSplash] = useState(false);

  const [candidateToken, setCandidateToken] = useState(() => localStorage.getItem("candidate_token"));
  const [recruiterToken, setRecruiterToken] = useState(() => localStorage.getItem("recruiter_token"));

  const [portalOpen, setPortalOpen] = useState(false);
  const [portalInitialRole, setPortalInitialRole] = useState(null);
  const [portalInitialMode, setPortalInitialMode] = useState("login");
  const [view, setView] = useState("jobs");
  const [contactOpen, setContactOpen] = useState(false);

useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  if (params.get("login") === "candidate") {
    setPortalInitialRole("candidate");
    setPortalInitialMode(params.get("mode") === "signup" ? "signup" : "login");
    setPortalOpen(true);
    setView("jobs");
    window.history.replaceState({}, "", "/");
  }
}, []);
  function handleCandidateLogin(token) {
    localStorage.setItem("candidate_token", token);
    setCandidateToken(token);
    setPortalOpen(false);
    setShowSplash(true);
    setTimeout(() => setShowSplash(false), 3000);
  }

  function handleRecruiterLogin(token) {
    localStorage.setItem("recruiter_token", token);
    setRecruiterToken(token);
    setPortalOpen(false);
    setShowSplash(true);
    setTimeout(() => setShowSplash(false), 3000);
  }

  function handleCandidateLogout() {
    localStorage.removeItem("candidate_token");
    setCandidateToken(null);
    setView("jobs");
  }

  function handleRecruiterLogout() {
    localStorage.removeItem("recruiter_token");
    setRecruiterToken(null);
    setView("jobs");
  }

  function openRecruiterPortalForCampus() {
    setPortalInitialRole("recruiter");
    setPortalOpen(true);
    setView("jobs");
  }

  if (!introDone) {
    return <IntroAnimation onFinish={() => setIntroDone(true)} />;
}

  if (error) return <p style={{ padding: "2rem", color: "red" }}>{error}</p>;

  if (showSplash) {
    return <SplashScreen />;
  }

  if (recruiterToken) {
    return <RecruiterShell token={recruiterToken} onLogout={handleRecruiterLogout} />;
  }

  if (candidateToken) {
    return <CandidateShell token={candidateToken} onLogout={handleCandidateLogout} />;
  }

  return (
    <>
      <Hero
        onOpenPortal={() => { setPortalOpen(true); setView("jobs"); }}
        onAbout={() => { setView("about"); setPortalOpen(false); }}
        onServices={() => { setView("services"); setPortalOpen(false); }}
        onHome={() => { setView("jobs"); setPortalOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); }}
        onNewsletter={() => { setView("career"); setPortalOpen(false); window.scrollTo({ top: 0 }); }}
      />
      <CookieConsent />

      {!portalOpen && view === "jobs" && (
        <LandingIntro
          onCandidate={() => {
            setPortalInitialRole("candidate");
            setPortalInitialMode("signup");
            setPortalOpen(true);
          }}
          onRecruiter={() => {
            setPortalInitialRole("recruiter");
            setPortalInitialMode("login");
            setPortalOpen(true);
          }}
        />
      )}
      {(view === "jobs" || view === "home") && !portalOpen && (
        <HomeSection
          compact
          onLogin={() => {
            setPortalInitialRole("candidate");
            setPortalInitialMode("signup");
            setPortalOpen(true);
            setView("jobs");
            window.scrollTo({ top: 0 });
          }}
          onContact={() => setContactOpen(true)}
        />
      )}
      {!portalOpen && view === "about" && (
        <>
          <div className="back-bar"><div className="container">
            <button className="btn-link" onClick={() => setView("jobs")}>← Back to home</button>
          </div></div>
          <AboutSection />
        </>
      )}
      {!portalOpen && view === "services" && (
        <>
          <div className="back-bar"><div className="container">
            <button className="btn-link" onClick={() => setView("jobs")}>← Back to home</button>
          </div></div>
          <ServicesPage
            onCampusExploration={openRecruiterPortalForCampus}
            onHire={() => { setPortalInitialRole("recruiter"); setPortalInitialMode("login"); setPortalOpen(true); window.scrollTo({ top: 0 }); }}
          />
        </>
      )}
      {!portalOpen && view === "career" && (
        <div className="back-bar"><div className="container">
          <button className="btn-link" onClick={() => setView("jobs")}>← Back to home</button>
        </div></div>
      )}
      {!portalOpen && view === "career" && (
        <CareerAdvancementSection
          onJoin={() => {
            setPortalInitialRole("candidate");
            setPortalInitialMode("signup");
            setPortalOpen(true);
            window.scrollTo({ top: 0 });
          }}
        />
      )}

      <div className="container">
        {portalOpen && (
          <PortalAccess
            onCandidateLogin={handleCandidateLogin}
            onRecruiterLogin={handleRecruiterLogin}
            initialRole={portalInitialRole}
            initialMode={portalInitialMode}
            onClose={() => { setPortalOpen(false); setPortalInitialRole(null); }}
          />
        )}




      </div>

      {contactOpen && <ContactUsModal onClose={() => setContactOpen(false)} />}
      {!portalOpen && (view === "jobs" || view === "home" || view === "career" || view === "services" || view === "about") && <ChatbotWidget />}
    </>
  );
}

function InterviewCallPage() {
  const { roomToken } = useParams();
  const navigate = useNavigate();
  const q = new URLSearchParams(window.location.search);
  const role = q.get("role") === "recruiter" ? "recruiter" : "candidate";
  const token = localStorage.getItem(role === "recruiter" ? "recruiter_token" : "candidate_token");
  if (!token) {
    return (
      <div style={{ maxWidth: 600, margin: "3rem auto", padding: "1rem" }}>
        <p>Please log in as the {role} in this browser, then open the interview link again.</p>
        <Link to="/">Go to the home page</Link>
      </div>
    );
  }
  return (
    <InterviewCall
      roomToken={roomToken}
      role={role}
      token={token}
      interviewId={q.get("id")}
      apiBase={API_BASE}
      onExit={() => navigate("/")}
    />
  );
}

function DisclaimerPage() {
  const navigate = useNavigate();
  return <Disclaimer onBack={() => navigate("/")} />;
}

function App() {
  return (
    <Routes>
     <Route path="/" element={<MainApp />} />
     <Route path="/jobs/:id" element={<JobDetailPage />} />
     <Route path="/jobs-in/:citySlug" element={<CityJobsPage />} />
     <Route path="/services/resume-building" element={<ResumeServices />} />
     <Route path="/privacy-policy" element={<PrivacyPolicy />} />
     <Route path="/terms-of-service" element={<TermsOfService />} />
     <Route path="/disclaimer" element={<DisclaimerPage />} />
     <Route path="/interview/:roomToken" element={<InterviewCallPage />} />
     <Route path="/invite/:token" element={<InviteAccept apiBase={API_BASE} />} />
     <Route path="/data-request" element={<DataRequestPage apiBase={API_BASE} />} />
     <Route path="/offer/:token" element={<OfferPage apiBase={API_BASE} />} />
     <Route path="/verify" element={<VerifyLetterPage apiBase={API_BASE} />} />
     <Route path="/verify/:code" element={<VerifyLetterPage apiBase={API_BASE} />} />
     <Route path="/admin" element={<AdminPage />} />
    </Routes>
  );
}


export default App;
