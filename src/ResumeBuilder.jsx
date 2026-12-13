// ResumeBuilder.jsx
// CoreTech Talents resume builder - with role suggestions for every department.
// Needs two other files in src/:
//   MachiningSuggestions.jsx  (job titles, skills, work points) + IndustryRoles.js (roles for every industry)
//   EducationSuggestions.jsx  (qualification list by category)
// The 4 resume designs (Modern, Classic, Minimal, Executive) are built into this file.
// Styles are built in too (class prefixes "rbm-" and "rt-"), so no separate CSS file is needed.

import { useEffect, useMemo, useState } from "react";
import { MachiningTitleInput, MachiningSuggestionPanel } from "./MachiningSuggestions";
import { EducationInput } from "./EducationSuggestions";

const STEPS = ["Personal", "Experience", "Education", "Skills", "Preview & Download"];
const DRAFT_KEY = "ctt_resume_draft_v2";

const EMPTY = {
  fullName: "",
  headline: "",
  email: "",
  phone: "",
  location: "",
  photo: "",
  summary: "",
  experience: [{ title: "", company: "", duration: "", description: "" }],
  education: [{ degree: "", institution: "", year: "", score: "" }],
  skills: [],
  certifications: "",
  languages: "",
};

const CSS = `
.rbm {
  --rb-navy: #17133F; --rb-navy-2: #241D5C; --rb-violet: #5B4BDB; --rb-violet-dark: #3F31B5;
  --rb-tint: #F1EFFD; --rb-ink: #1C1456; --rb-text: #2B2745; --rb-muted: #6A6590; --rb-line: #DFDCF5;
  max-width: 1180px; margin: 0 auto; padding: 24px 16px 64px;
  font-family: Inter, system-ui, sans-serif; color: var(--rb-text); text-align: left;
}
.rbm * { box-sizing: border-box; }
.rbm h1, .rbm h2, .rbm h3 { font-family: "Manrope", Inter, sans-serif; text-align: left; min-height: 0; }
.rbm p { text-align: left; }
.rbm button { min-height: 0; margin: 0; font-family: inherit; box-shadow: none; }

/* hero */
.rbm-hero {
  position: relative; overflow: hidden; border-radius: 22px; padding: 32px 34px 26px; color: #fff;
  background:
    radial-gradient(620px 280px at 100% 0%, rgba(124,99,255,0.38), transparent 60%),
    radial-gradient(440px 240px at 0% 100%, rgba(91,75,219,0.30), transparent 60%),
    linear-gradient(135deg, var(--rb-navy) 0%, var(--rb-navy-2) 100%);
  border: 1px solid rgba(255,255,255,0.06); margin-bottom: 22px;
}
.rbm .rbm-hero { padding: 32px 34px 26px; }
.rbm-hero-top { display: flex; justify-content: space-between; gap: 24px; align-items: flex-end; flex-wrap: wrap; }
.rbm p.rbm-eyebrow { margin: 0 0 8px; font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #B9B2F2; }
.rbm .rbm-hero h1 { margin: 0; padding: 0; color: #fff; font-weight: 800; font-size: clamp(26px, 3.4vw, 38px); letter-spacing: -0.02em; line-height: 1.1; }
.rbm p.rbm-lead { margin: 10px 0 0; color: #CFCAF2; font-size: 15px; line-height: 1.55; max-width: 560px; }
.rbm-pills { display: flex; flex-wrap: wrap; gap: 8px; }
.rbm-pill { display: inline-flex; align-items: center; gap: 6px; padding: 7px 12px; border-radius: 999px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.14); font-size: 12.5px; font-weight: 600; color: #E9E6FF; white-space: nowrap; }
.rbm-pill i { width: 6px; height: 6px; border-radius: 50%; background: #8FE3C1; display: inline-block; }

/* step tracker */
.rbm-steps { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; margin-top: 26px; }
.rbm .rbm-step {
  display: flex; flex-direction: column; align-items: flex-start; gap: 8px; padding: 0; border: 0; background: none;
  color: #B9B2F2; font-size: 13px; font-weight: 600; cursor: pointer; text-align: left;
}
.rbm-step-bar { display: block; width: 100%; height: 4px; border-radius: 4px; background: rgba(255,255,255,0.14); overflow: hidden; }
.rbm-step-bar::after { content: ""; display: block; height: 100%; width: 0; background: #fff; border-radius: 4px; transition: width 0.3s; }
.rbm-step.done .rbm-step-bar::after { width: 100%; background: #8FE3C1; }
.rbm-step.active .rbm-step-bar::after { width: 100%; }
.rbm-step-text { display: flex; align-items: center; gap: 8px; }
.rbm-dot { width: 22px; height: 22px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 800; background: rgba(255,255,255,0.12); color: #fff; flex: 0 0 auto; }
.rbm-step.done .rbm-dot { background: #8FE3C1; color: #0B3B2C; }
.rbm .rbm-step.active, .rbm .rbm-step.active .rbm-label { color: #fff; }
.rbm .rbm-hero-top, .rbm .rbm-hero h1, .rbm .rbm-hero p { padding: 0 !important; text-align: left; }
.rbm-step.active .rbm-dot { background: #fff; color: var(--rb-ink); }
.rbm .rbm-step:focus-visible { outline: 2px solid #B9B2F2; outline-offset: 4px; border-radius: 6px; }

/* layout */
.rbm-layout { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 20px; align-items: start; }
.rbm-layout.is-wide { grid-template-columns: minmax(0, 1fr); }
.rbm-main { min-width: 0; }

/* cards + fields */
.rbm-card { background: #fff; border: 1px solid var(--rb-line); border-radius: 18px; padding: 26px; box-shadow: 0 1px 2px rgba(23,19,63,0.04); }
.rbm-card-head { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
.rbm-card-num { width: 36px; height: 36px; border-radius: 10px; background: var(--rb-tint); color: var(--rb-violet); display: inline-flex; align-items: center; justify-content: center; font-family: "Manrope", Inter, sans-serif; font-weight: 800; font-size: 15px; flex: 0 0 auto; }
.rbm .rbm-card h2 { font-size: 20px; font-weight: 800; color: var(--rb-ink); margin: 0; }
.rbm p.rbm-card-sub { margin: 2px 0 0; font-size: 13.5px; color: var(--rb-muted); }
.rbm-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.rbm-full { grid-column: 1 / -1; }
.rbm-section { margin-top: 20px; }
.rbm label { display: block; font-size: 13px; font-weight: 600; color: var(--rb-ink); margin-bottom: 6px; text-align: left; }
.rbm input, .rbm textarea, .rbm select {
  width: 100%; margin: 0; min-height: 0; padding: 11px 13px; border: 1px solid var(--rb-line); border-radius: 10px;
  font-size: 14.5px; font-family: inherit; background: #fff; color: var(--rb-text); transition: border-color 0.15s, box-shadow 0.15s;
}
.rbm input:focus, .rbm textarea:focus, .rbm select:focus { outline: none; border-color: var(--rb-violet); box-shadow: 0 0 0 3px rgba(91,75,219,0.15); }
.rbm input[type="file"] { padding: 8px; font-size: 13px; background: #FAFAFE; border-style: dashed; }
.rbm textarea { min-height: 100px; resize: vertical; line-height: 1.55; }
.rbm-help { font-size: 12.5px; color: var(--rb-muted); margin-top: 5px; line-height: 1.5; text-align: left; }
.rbm-block { border: 1px solid #ECEAF8; border-radius: 14px; padding: 18px; margin-bottom: 14px; background: #FBFAFF; }
.rbm-block-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.rbm-block-head strong { color: var(--rb-ink); font-size: 14px; font-family: "Manrope", Inter, sans-serif; font-weight: 800; display: inline-flex; align-items: center; gap: 8px; }
.rbm-block-head strong::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--rb-violet); }

/* buttons */
.rbm .rbm-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; border: 1px solid transparent; border-radius: 10px; padding: 11px 20px; font-size: 14px; font-weight: 700; cursor: pointer; transition: background 0.15s, border-color 0.15s, color 0.15s; white-space: nowrap; }
.rbm .rbm-btn.primary { background: var(--rb-violet); color: #fff; }
.rbm .rbm-btn.primary:hover { background: var(--rb-violet-dark); }
.rbm .rbm-btn.ghost { background: #fff; color: var(--rb-violet-dark); border-color: var(--rb-line); }
.rbm .rbm-btn.ghost:hover { border-color: var(--rb-violet); background: var(--rb-tint); }
.rbm .rbm-btn.dashed { width: 100%; background: #fff; color: var(--rb-violet); border: 1px dashed #C9C3F2; }
.rbm .rbm-btn.dashed:hover { background: var(--rb-tint); border-color: var(--rb-violet); }
.rbm .rbm-btn.link { background: none; color: #B42318; padding: 4px 8px; font-weight: 600; }
.rbm .rbm-btn.link:hover { background: #FEF1F1; }
.rbm .rbm-btn.lg { padding: 13px 26px; font-size: 15px; }
.rbm .rbm-btn:focus-visible { outline: 2px solid var(--rb-violet); outline-offset: 2px; }
.rbm-nav { display: flex; justify-content: space-between; align-items: center; margin-top: 18px; gap: 10px; }
.rbm-nav-right { display: flex; gap: 10px; align-items: center; }

/* photo */
.rbm-photo { display: flex; align-items: center; gap: 16px; padding: 14px; border-radius: 14px; background: #FBFAFF; border: 1px solid #ECEAF8; }
.rbm-photo img { width: 76px; height: 76px; border-radius: 50%; object-fit: cover; border: 3px solid #fff; box-shadow: 0 0 0 1px var(--rb-line); flex: 0 0 auto; }
.rbm-photo-empty { width: 76px; height: 76px; border-radius: 50%; background: var(--rb-tint); display: flex; align-items: center; justify-content: center; color: var(--rb-violet); font-size: 12px; font-weight: 700; flex: 0 0 auto; }
.rbm-photo > div:last-child { flex: 1; min-width: 0; }

/* skills */
.rbm-skillrow { display: flex; gap: 8px; }
.rbm-skillrow input { flex: 1; }
.rbm-chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
.rbm-chip { background: var(--rb-tint); color: var(--rb-violet-dark); border: 1px solid #DCD7FA; border-radius: 999px; padding: 5px 6px 5px 13px; font-size: 13px; font-weight: 600; display: inline-flex; align-items: center; gap: 6px; }
.rbm .rbm-chip button { min-width: 0 !important; min-height: 0 !important; flex: 0 0 20px; background: #fff; border: 0; color: var(--rb-violet-dark); width: 20px; height: 20px; padding: 0; border-radius: 50%; cursor: pointer; font-size: 13px; line-height: 1; display: inline-flex; align-items: center; justify-content: center; }
.rbm .rbm-chip button:hover { background: var(--rb-violet); color: #fff; }

.rbm-error { margin-top: 12px; padding: 10px 14px; border-radius: 10px; background: #FEF1F1; color: #B42318; font-size: 13.5px; font-weight: 500; }

/* live preview side panel */
.rbm-side { position: sticky; top: 20px; display: flex; flex-direction: column; gap: 14px; }
.rbm-side-card { background: #fff; border: 1px solid var(--rb-line); border-radius: 18px; padding: 16px; }
.rbm-side-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.rbm-side-head strong { font-family: "Manrope", Inter, sans-serif; font-size: 14px; color: var(--rb-ink); }
.rbm-side-head span { font-size: 12px; color: var(--rb-muted); display: inline-flex; align-items: center; gap: 6px; }
.rbm-side-head span i { width: 7px; height: 7px; border-radius: 50%; background: #22A06B; display: inline-block; }
.rbm-mini { width: 302px; height: 403px; overflow: hidden; border-radius: 10px; border: 1px solid #ECEAF8; background: #F6F5FC; margin: 0 auto; }
.rbm-mini-inner { width: 794px; transform: scale(0.38); transform-origin: top left; pointer-events: none; }
.rbm-mini-inner .rt-page { box-shadow: none; }
.rbm-meter { margin-top: 2px; }
.rbm-meter-top { display: flex; justify-content: space-between; font-size: 13px; font-weight: 600; color: var(--rb-ink); margin-bottom: 8px; }
.rbm-meter-top b { color: var(--rb-violet); }
.rbm-meter-bar { height: 8px; border-radius: 8px; background: var(--rb-tint); overflow: hidden; }
.rbm-meter-bar span { display: block; height: 100%; background: linear-gradient(90deg, var(--rb-violet), #8C7DF5); border-radius: 8px; transition: width 0.3s; }
.rbm-tips { list-style: none; margin: 12px 0 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.rbm-tips li { font-size: 12.5px; color: var(--rb-muted); display: flex; gap: 8px; align-items: flex-start; }
.rbm-tips li::before { content: "+"; flex: 0 0 16px; height: 16px; border-radius: 50%; background: var(--rb-tint); color: var(--rb-violet); font-weight: 800; font-size: 11px; display: inline-flex; align-items: center; justify-content: center; }
.rbm-side .rbm-btn { width: 100%; margin-top: 14px; }

/* preview step */
.rbm-preview-wrap { overflow-x: auto; border: 1px solid #ECEAF8; border-radius: 14px; padding: 20px; background: #F3F2FA; margin-top: 18px; }
.rbm-download { display: flex; justify-content: space-between; align-items: center; gap: 14px; flex-wrap: wrap; margin-top: 18px; padding: 16px 18px; border-radius: 14px; background: var(--rb-tint); }
.rbm-download p { margin: 0; font-size: 13.5px; color: var(--rb-muted); }
.rbm-download p strong { display: block; color: var(--rb-ink); font-size: 14.5px; margin-bottom: 2px; }

/* signup modal */
.rbm-modal-bg { position: fixed; inset: 0; background: rgba(23,19,63,0.55); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 16px; }
.rbm-modal { background: #fff; border-radius: 20px; padding: 0; max-width: 440px; width: 100%; overflow: hidden; box-shadow: 0 30px 60px rgba(10,6,40,0.35); }
.rbm-modal-top { padding: 24px 24px 18px; color: #fff; background: radial-gradient(400px 180px at 100% 0%, rgba(124,99,255,0.4), transparent 60%), linear-gradient(135deg, var(--rb-navy), var(--rb-navy-2)); }
.rbm .rbm-modal h3 { margin: 0; color: #fff; font-size: 20px; font-weight: 800; }
.rbm-modal-body { padding: 18px 24px 22px; }
.rbm .rbm-modal p { color: var(--rb-muted); font-size: 14px; margin: 0 0 18px; line-height: 1.55; }
.rbm-modal-actions { display: flex; gap: 10px; justify-content: flex-end; flex-wrap: wrap; }

@media (max-width: 1020px) {
  .rbm-layout { grid-template-columns: minmax(0, 1fr); }
  .rbm-side { display: none; }
}
@media (max-width: 640px) {
  .rbm { padding: 14px 12px 48px; }
  .rbm .rbm-hero { padding: 22px 18px 18px !important; border-radius: 16px; }
  .rbm p.rbm-lead { font-size: 14px; }
  .rbm-pills { display: none; }
  .rbm-steps { margin-top: 18px; gap: 5px; }
  .rbm-step-text .rbm-label { display: none; }
  .rbm-step.active .rbm-step-text .rbm-label { display: inline; }
  .rbm-steps { grid-template-columns: repeat(5, auto); }
  .rbm-step.active { grid-column: span 1; }
  .rbm-card { padding: 18px 16px; border-radius: 16px; }
  .rbm-grid { grid-template-columns: 1fr; }
  .rbm-block { padding: 14px; }
  .rbm-photo { align-items: flex-start; }
  .rbm-preview-wrap { padding: 10px; }
  .rbm-nav .rbm-btn.primary, .rbm-nav .rbm-btn.ghost { padding: 11px 18px; }
  .rbm-download .rbm-btn { width: 100%; }
  .rbm-nav { flex-wrap: wrap; }
  .rbm-nav-right { display: contents; }
  .rbm-nav > div:first-child { order: 1; }
  .rbm .rbm-nav .rbm-btn.primary { order: 2; margin-left: auto; }
  .rbm .rbm-nav .rbm-btn.link { order: 3; flex-basis: 100%; }
}
@media print {
  body * { visibility: hidden !important; }
  .rbm-print-area, .rbm-print-area * { visibility: visible !important; }
  .rbm-print-area { position: absolute; left: 0; top: 0; width: 100%; }
  .rbm-preview-wrap { border: none !important; padding: 0 !important; background: #fff !important; overflow: visible !important; margin: 0 !important; }
}
`;

// ---------- Resume designs ----------
const TEMPLATE_OPTIONS = [
  { id: "modern", name: "Modern", note: "Blue sidebar, photo" },
  { id: "classic", name: "Classic", note: "Simple, ATS-safe" },
  { id: "minimal", name: "Minimal", note: "Clean and light" },
  { id: "executive", name: "Executive", note: "Bold header" },
];

const RT_CSS = `
.rt-picker { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 6px; }
.rbm .rt-pick { position: relative; border: 2px solid #ECEAF8; border-radius: 14px; padding: 10px 10px 12px; background: #fff; cursor: pointer; text-align: left; font-family: inherit; transition: border-color 0.15s, box-shadow 0.15s; }
.rbm .rt-pick:hover { border-color: #C9C3F2; }
.rbm .rt-pick.active { border-color: #5B4BDB; box-shadow: 0 6px 18px rgba(91,75,219,0.16); }
.rbm .rt-pick.active::after { content: "✓"; position: absolute; top: 8px; right: 8px; width: 20px; height: 20px; border-radius: 50%; background: #5B4BDB; color: #fff; font-size: 11px; font-weight: 800; display: flex; align-items: center; justify-content: center; }
.rt-pick strong { display: block; font-size: 13.5px; color: #1C1456; font-family: "Manrope", Inter, sans-serif; }
.rt-pick span { font-size: 11.5px; color: #6A6590; }
.rt-thumb { height: 64px; border-radius: 8px; margin-bottom: 8px; border: 1px solid #ECEAF8; }
.rt-thumb.modern { background: linear-gradient(90deg, #1A1353 0 32%, #fff 32%); }
.rt-thumb.classic { background: repeating-linear-gradient(#fff 0 8px, #E6E5EB 8px 9px); }
.rt-thumb.minimal { background: linear-gradient(#fff 0 12px, #0f766e 12px 14px, #fff 14px); }
.rt-thumb.executive { background: linear-gradient(#221F37 0 30%, #fff 30%); }
@media (max-width: 640px) { .rt-picker { grid-template-columns: 1fr 1fr; } }

.rt-page { width: 794px; min-height: 1060px; margin: 0 auto; background: #fff; color: #221F37; box-shadow: 0 2px 10px rgba(11,42,91,0.10); font-size: 13px; line-height: 1.5; box-sizing: border-box; }
.rt-page h3 { font-size: 13px; letter-spacing: 0.04em; margin: 16px 0 6px; }
.rt-desc { white-space: pre-line; margin: 3px 0 0; }
.rt-item { margin-bottom: 10px; }
.rt-item-top { display: flex; justify-content: space-between; gap: 10px; font-weight: 600; }
.rt-item-sub { color: #4E4B63; }
.rt-list { margin: 0; padding-left: 18px; }

.rt-modern { display: grid; grid-template-columns: 250px 1fr; }
.rt-modern .rt-side { background: #1A1353; color: #fff; padding: 28px 20px; }
.rt-modern .rt-side img { width: 110px; height: 110px; border-radius: 50%; object-fit: cover; display: block; margin: 0 auto 14px; border: 3px solid #fff; }
.rt-modern .rt-side h3 { color: #B3AAF1; border-bottom: 1px solid rgba(255,255,255,0.25); padding-bottom: 4px; }
.rt-modern .rt-side p { margin: 3px 0; word-break: break-word; }
.rt-modern .rt-side ul { margin: 0; padding-left: 16px; }
.rt-modern .rt-main { padding: 28px 26px; }
.rt-modern .rt-name { font-size: 26px; font-weight: 800; color: #1A1353; margin: 0; }
.rt-modern .rt-role { color: #4C3CCB; font-weight: 600; font-size: 15px; margin: 2px 0 0; }
.rt-modern .rt-main h3 { color: #1A1353; border-bottom: 2px solid #4C3CCB; padding-bottom: 3px; }

.rt-classic { padding: 40px 48px; font-family: Georgia, "Times New Roman", serif; }
.rt-classic .rt-name { font-size: 26px; text-align: center; margin: 0; }
.rt-classic .rt-role { text-align: center; margin: 2px 0; font-style: italic; }
.rt-classic .rt-contact { text-align: center; color: #3A3751; margin-bottom: 8px; }
.rt-classic h3 { border-bottom: 1px solid #141127; padding-bottom: 2px; }

.rt-minimal { padding: 40px 48px; font-family: Inter, system-ui, sans-serif; }
.rt-minimal .rt-name { font-size: 28px; font-weight: 300; margin: 0; }
.rt-minimal .rt-bar { width: 60px; height: 3px; background: #0f766e; margin: 8px 0; }
.rt-minimal .rt-role { color: #0f766e; margin: 0; font-weight: 600; }
.rt-minimal .rt-contact { color: #6D6B80; margin: 4px 0 6px; }
.rt-minimal h3 { color: #0f766e; font-weight: 600; }

.rt-executive .rt-head { background: #221F37; color: #fff; padding: 28px 40px; }
.rt-executive .rt-name { font-size: 28px; font-weight: 800; margin: 0; }
.rt-executive .rt-role { color: #fbbf24; margin: 2px 0 6px; font-weight: 600; }
.rt-executive .rt-contact { color: #D2D1DB; }
.rt-executive .rt-body { padding: 18px 40px 36px; }
.rt-executive h3 { color: #221F37; border-left: 4px solid #fbbf24; padding-left: 8px; }

.rt-skills-inline { margin: 0; }
@media print {
  .rt-page { box-shadow: none; width: 100%; }
  .rt-modern .rt-side, .rt-executive .rt-head { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}
`;

function CardHead({ n, title, sub }) {
  return (
    <div className="rbm-card-head">
      <span className="rbm-card-num">{n}</span>
      <div>
        <h2>{title}</h2>
        {sub && <p className="rbm-card-sub">{sub}</p>}
      </div>
    </div>
  );
}

function TemplatePicker({ selected, onSelect }) {
  return (
    <div className="rt-picker">
      {TEMPLATE_OPTIONS.map((t) => (
        <button type="button" key={t.id} className={`rt-pick ${selected === t.id ? "active" : ""}`} onClick={() => onSelect(t.id)} aria-pressed={selected === t.id}>
          <div className={`rt-thumb ${t.id}`} />
          <strong>{t.name}</strong>
          <span>{t.note}</span>
        </button>
      ))}
    </div>
  );
}

const contactLine = (d) => [d.phone, d.email, d.location].filter(Boolean).join("  |  ");
const lines = (text) => String(text || "").split("\n").map((x) => x.trim()).filter(Boolean);

function ExperienceList({ items }) {
  return items.map((e, i) => (
    <div className="rt-item" key={i}>
      <div className="rt-item-top"><span>{e.title}</span><span>{e.duration}</span></div>
      {e.company && <div className="rt-item-sub">{e.company}</div>}
      {e.description && <p className="rt-desc">{e.description}</p>}
    </div>
  ));
}

function EducationList({ items }) {
  return items.map((e, i) => (
    <div className="rt-item" key={i}>
      <div className="rt-item-top"><span>{e.degree}</span><span>{e.year}</span></div>
      {(e.institution || e.score) && (
        <div className="rt-item-sub">{[e.institution, e.score ? `Score: ${e.score}` : ""].filter(Boolean).join("  |  ")}</div>
      )}
    </div>
  ));
}

function MainSections({ d, skillsInline }) {
  const certs = lines(d.certifications);
  return (
    <>
      {d.summary && (<><h3>PROFILE</h3><p className="rt-desc">{d.summary}</p></>)}
      {d.experience.length > 0 && (<><h3>WORK EXPERIENCE</h3><ExperienceList items={d.experience} /></>)}
      {d.education.length > 0 && (<><h3>EDUCATION</h3><EducationList items={d.education} /></>)}
      {certs.length > 0 && (<><h3>CERTIFICATIONS &amp; TRAINING</h3><ul className="rt-list">{certs.map((c) => <li key={c}>{c}</li>)}</ul></>)}
      {skillsInline && d.skills.length > 0 && (<><h3>SKILLS</h3><p className="rt-skills-inline">{d.skills.join(", ")}</p></>)}
      {skillsInline && d.languages && (<><h3>LANGUAGES KNOWN</h3><p className="rt-skills-inline">{d.languages}</p></>)}
    </>
  );
}

function ResumePreview({ templateId, data: d }) {
  if (templateId === "modern") {
    return (
      <div className="rt-page rt-modern">
        <aside className="rt-side">
          {d.photo && <img src={d.photo} alt="" />}
          <h3>CONTACT</h3>
          {d.phone && <p>{d.phone}</p>}
          {d.email && <p>{d.email}</p>}
          {d.location && <p>{d.location}</p>}
          {d.skills.length > 0 && (<><h3>SKILLS</h3><ul>{d.skills.map((s) => <li key={s}>{s}</li>)}</ul></>)}
          {d.languages && (<><h3>LANGUAGES</h3><p>{d.languages}</p></>)}
        </aside>
        <main className="rt-main">
          <p className="rt-name">{d.fullName || "Your Name"}</p>
          {d.headline && <p className="rt-role">{d.headline}</p>}
          <MainSections d={d} />
        </main>
      </div>
    );
  }
  if (templateId === "executive") {
    return (
      <div className="rt-page rt-executive">
        <div className="rt-head">
          <p className="rt-name">{d.fullName || "Your Name"}</p>
          {d.headline && <p className="rt-role">{d.headline}</p>}
          <div className="rt-contact">{contactLine(d)}</div>
        </div>
        <div className="rt-body"><MainSections d={d} skillsInline /></div>
      </div>
    );
  }
  if (templateId === "minimal") {
    return (
      <div className="rt-page rt-minimal">
        <p className="rt-name">{d.fullName || "Your Name"}</p>
        <div className="rt-bar" />
        {d.headline && <p className="rt-role">{d.headline}</p>}
        <div className="rt-contact">{contactLine(d)}</div>
        <MainSections d={d} skillsInline />
      </div>
    );
  }
  return (
    <div className="rt-page rt-classic">
      <p className="rt-name">{d.fullName || "Your Name"}</p>
      {d.headline && <p className="rt-role">{d.headline}</p>}
      <div className="rt-contact">{contactLine(d)}</div>
      <MainSections d={d} skillsInline />
    </div>
  );
}

function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return EMPTY;
    const d = JSON.parse(raw);
    return {
      ...EMPTY,
      ...d,
      experience: d.experience?.length ? d.experience : EMPTY.experience,
      education: d.education?.length ? d.education : EMPTY.education,
      skills: Array.isArray(d.skills) ? d.skills : [],
    };
  } catch {
    return EMPTY;
  }
}

// Lets the template gallery open the builder with a design already chosen (?template=classic)
function initialTemplate() {
  try {
    const t = new URLSearchParams(window.location.search).get("template");
    if (TEMPLATE_OPTIONS.some((x) => x.id === t)) return t;
  } catch { /* ignore */ }
  return "modern";
}

export default function ResumeBuilder() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState(loadDraft);
  const [template, setTemplate] = useState(initialTemplate);
  const [skillInput, setSkillInput] = useState("");
  const [error, setError] = useState("");
  const [showSignup, setShowSignup] = useState(false);

  // Save draft on this device so candidates don't lose work if the page closes
  useEffect(() => {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(data)); } catch { /* storage full or blocked */ }
  }, [data]);

  // ---------- update helpers ----------
  const setField = (key, value) => setData((d) => ({ ...d, [key]: value }));

  const updateList = (listKey, index, key, value) =>
    setData((d) => ({ ...d, [listKey]: d[listKey].map((item, i) => (i === index ? { ...item, [key]: value } : item)) }));

  const addListItem = (listKey, blank) => setData((d) => ({ ...d, [listKey]: [...d[listKey], blank] }));

  const removeListItem = (listKey, index) =>
    setData((d) => ({ ...d, [listKey]: d[listKey].length > 1 ? d[listKey].filter((_, i) => i !== index) : d[listKey] }));

  const addSkill = (raw) => {
    const s = String(raw || "").trim();
    if (!s) return;
    setData((d) =>
      d.skills.some((x) => x.toLowerCase() === s.toLowerCase()) ? d : { ...d, skills: [...d.skills, s] }
    );
  };

  const removeSkill = (s) => setData((d) => ({ ...d, skills: d.skills.filter((x) => x !== s) }));

  const addBulletToExperience = (index, bullet) =>
    setData((d) => ({
      ...d,
      experience: d.experience.map((e, i) => {
        if (i !== index) return e;
        const line = "• " + bullet;
        if ((e.description || "").includes(bullet)) return e;
        return { ...e, description: e.description ? e.description.trimEnd() + "\n" + line : line };
      }),
    }));

  const onPhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { setError("Photo must be under 2 MB."); return; }
    const reader = new FileReader();
    reader.onload = () => { setField("photo", reader.result); setError(""); };
    reader.readAsDataURL(file);
  };

  // Role used for suggestions on the Skills step
  const mainRole = data.headline || data.experience.find((x) => x.title)?.title || "";

  // Data passed to the resume templates
  const resumeData = useMemo(() => ({
    ...data,
    title: data.headline,
    designation: data.headline,
    experience: data.experience.filter((x) => x.title || x.company),
    education: data.education.filter((x) => x.degree || x.institution),
  }), [data]);

  // How complete the resume is, with the next things to add
  const completion = useMemo(() => {
    const checks = [
      [data.fullName.trim(), "Add your full name"],
      [data.phone.trim(), "Add your mobile number"],
      [data.headline.trim(), "Add your job title"],
      [data.email.trim(), "Add your email"],
      [data.location.trim(), "Add your location"],
      [data.summary.trim().length >= 40, "Write a 2–3 line profile summary"],
      [data.experience.some((x) => x.title && (x.description || "").trim()), "Describe what you did in a job"],
      [data.education.some((x) => x.degree), "Add your qualification"],
      [data.skills.length >= 4, "Add at least 4 skills"],
      [String(data.languages || "").trim(), "Add languages you know"],
    ];
    const done = checks.filter(([ok]) => ok).length;
    return { percent: Math.round((done / checks.length) * 100), tips: checks.filter(([ok]) => !ok).map(([, tip]) => tip) };
  }, [data]);

  // ---------- navigation ----------
  const validate = (s) => {
    if (s === 0) {
      if (!data.fullName.trim()) return "Enter your full name.";
      if (!data.phone.trim()) return "Enter your mobile number.";
      if (data.phone.replace(/\D/g, "").length < 10) return "Mobile number should have 10 digits.";
    }
    return "";
  };

  const goTo = (target) => {
    if (target > step) {
      const msg = validate(step);
      if (msg) { setError(msg); return; }
    }
    setError("");
    setStep(target);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDownload = () => {
    window.print();
    setTimeout(() => setShowSignup(true), 600);
  };

  const handleGoToLogin = () => {
    window.location.href = "/?login=candidate&mode=signup";
  };

  const startOver = () => {
    if (!window.confirm("Clear everything and start a new resume?")) return;
    setData(EMPTY);
    setStep(0);
  };

  // ---------- steps ----------
  const renderPersonal = () => (
    <div className="rbm-card">
      <CardHead n={1} title="Personal details" sub="How recruiters will reach you. Fields with * are required." />
      <div className="rbm-grid">
        <div className="rbm-full rbm-photo">
          {data.photo ? <img src={data.photo} alt="Your photo" /> : <div className="rbm-photo-empty">Photo</div>}
          <div>
            <label htmlFor="rbm-photo">Profile photo (optional)</label>
            <input id="rbm-photo" type="file" accept="image/*" onChange={onPhoto} />
            <div className="rbm-help">Shows on the Modern template only.</div>
            {data.photo && (
              <button type="button" className="rbm-btn link" onClick={() => setField("photo", "")}>Remove photo</button>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="rbm-name">Full name *</label>
          <input id="rbm-name" value={data.fullName} onChange={(e) => setField("fullName", e.target.value)} placeholder="e.g. Karthik R" />
        </div>
        <div>
          <label htmlFor="rbm-headline">Your job title</label>
          <MachiningTitleInput id="rbm-headline" value={data.headline} onChange={(e) => setField("headline", e.target.value)} />
          <div className="rbm-help">Type your role, e.g. VMC setter, software engineer, QC chemist, staff nurse, driver.</div>
        </div>
        <div>
          <label htmlFor="rbm-phone">Mobile number *</label>
          <input id="rbm-phone" type="tel" inputMode="numeric" value={data.phone} onChange={(e) => setField("phone", e.target.value)} placeholder="10-digit mobile number" />
        </div>
        <div>
          <label htmlFor="rbm-email">Email</label>
          <input id="rbm-email" type="email" value={data.email} onChange={(e) => setField("email", e.target.value)} placeholder="you@example.com" />
        </div>
        <div className="rbm-full">
          <label htmlFor="rbm-location">Location</label>
          <input id="rbm-location" value={data.location} onChange={(e) => setField("location", e.target.value)} placeholder="e.g. Hosur, Tamil Nadu" />
        </div>
        <div className="rbm-full">
          <label htmlFor="rbm-summary">Profile summary</label>
          <textarea id="rbm-summary" value={data.summary} onChange={(e) => setField("summary", e.target.value)} placeholder="2–3 lines about your experience, tools and strengths." />
          <MachiningSuggestionPanel role={data.headline} onUseSummary={(t) => setField("summary", t)} />
        </div>
      </div>
    </div>
  );

  const renderExperience = () => (
    <div className="rbm-card">
      <CardHead n={2} title="Work experience" sub="Freshers can skip this step, or add apprenticeship / in-plant training here." />
      {data.experience.map((exp, i) => (
        <div className="rbm-block" key={i}>
          <div className="rbm-block-head">
            <strong>Job {i + 1}</strong>
            {data.experience.length > 1 && (
              <button type="button" className="rbm-btn link" onClick={() => removeListItem("experience", i)}>Remove</button>
            )}
          </div>
          <div className="rbm-grid">
            <div>
              <label htmlFor={`rbm-exp-title-${i}`}>Job title</label>
              <MachiningTitleInput id={`rbm-exp-title-${i}`} value={exp.title} onChange={(e) => updateList("experience", i, "title", e.target.value)} />
            </div>
            <div>
              <label htmlFor={`rbm-exp-company-${i}`}>Company</label>
              <input id={`rbm-exp-company-${i}`} value={exp.company} onChange={(e) => updateList("experience", i, "company", e.target.value)} placeholder="Company name" />
            </div>
            <div className="rbm-full">
              <label htmlFor={`rbm-exp-dur-${i}`}>Duration</label>
              <input id={`rbm-exp-dur-${i}`} value={exp.duration} onChange={(e) => updateList("experience", i, "duration", e.target.value)} placeholder="e.g. Jun 2021 – Present" />
            </div>
            <div className="rbm-full">
              <label htmlFor={`rbm-exp-desc-${i}`}>What you did in this job</label>
              <textarea id={`rbm-exp-desc-${i}`} value={exp.description} onChange={(e) => updateList("experience", i, "description", e.target.value)} placeholder="Machines, tools, software, targets you met..." />
              <MachiningSuggestionPanel
                role={exp.title}
                existingSkills={data.skills}
                onAddBullet={(b) => addBulletToExperience(i, b)}
                onAddSkill={addSkill}
              />
            </div>
          </div>
        </div>
      ))}
      <button type="button" className="rbm-btn dashed" onClick={() => addListItem("experience", { title: "", company: "", duration: "", description: "" })}>
        + Add another job
      </button>
    </div>
  );

  const renderEducation = () => (
    <div className="rbm-card">
      <CardHead n={3} title="Education" sub="Start with your highest qualification. Click the course box to browse by category, or type e.g. ITI, diploma, B.E., B.Sc, MBA, nursing." />
      {data.education.map((ed, i) => (
        <div className="rbm-block" key={i}>
          <div className="rbm-block-head">
            <strong>Qualification {i + 1}</strong>
            {data.education.length > 1 && (
              <button type="button" className="rbm-btn link" onClick={() => removeListItem("education", i)}>Remove</button>
            )}
          </div>
          <div className="rbm-grid">
            <div className="rbm-full">
              <label htmlFor={`rbm-ed-deg-${i}`}>Course / trade</label>
              <EducationInput id={`rbm-ed-deg-${i}`} value={ed.degree} onChange={(e) => updateList("education", i, "degree", e.target.value)} />
            </div>
            <div className="rbm-full">
              <label htmlFor={`rbm-ed-inst-${i}`}>School / college / institute</label>
              <input id={`rbm-ed-inst-${i}`} value={ed.institution} onChange={(e) => updateList("education", i, "institution", e.target.value)} placeholder="Institute name and city" />
            </div>
            <div>
              <label htmlFor={`rbm-ed-year-${i}`}>Year of passing</label>
              <input id={`rbm-ed-year-${i}`} value={ed.year} onChange={(e) => updateList("education", i, "year", e.target.value)} placeholder="e.g. 2020 or Pursuing" />
            </div>
            <div>
              <label htmlFor={`rbm-ed-score-${i}`}>Percentage / CGPA</label>
              <input id={`rbm-ed-score-${i}`} value={ed.score || ""} onChange={(e) => updateList("education", i, "score", e.target.value)} placeholder="e.g. 78% or 7.8 CGPA" />
            </div>
          </div>
        </div>
      ))}
      <button type="button" className="rbm-btn dashed" onClick={() => addListItem("education", { degree: "", institution: "", year: "", score: "" })}>
        + Add another qualification
      </button>
      <div className="rbm-section">
        <label htmlFor="rbm-certs">Certifications & training (one per line)</label>
        <textarea id="rbm-certs" value={data.certifications} onChange={(e) => setField("certifications", e.target.value)} placeholder={"e.g. CNC Programming Certificate – NTTF\nSix Sigma Green Belt"} />
      </div>
    </div>
  );

  const renderSkills = () => (
    <div className="rbm-card">
      <CardHead n={4} title="Skills, tools and software" sub="Add the machines, tools and software you know. Press Enter after each one." />
      <label htmlFor="rbm-skill">Add a skill</label>
      <div className="rbm-skillrow">
        <input
          id="rbm-skill"
          value={skillInput}
          onChange={(e) => setSkillInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSkill(skillInput); setSkillInput(""); } }}
          placeholder="e.g. Fanuc 0i-MF, SAP MM, GST filing, payroll"
        />
        <button type="button" className="rbm-btn primary" onClick={() => { addSkill(skillInput); setSkillInput(""); }}>Add</button>
      </div>

      {data.skills.length > 0 ? (
        <div className="rbm-chips">
          {data.skills.map((s) => (
            <span className="rbm-chip" key={s}>
              {s}
              <button type="button" aria-label={`Remove ${s}`} onClick={() => removeSkill(s)}>×</button>
            </span>
          ))}
        </div>
      ) : (
        <p className="rbm-help">No skills added yet. Tap suggestions below or type your own.</p>
      )}

      {mainRole ? (
        <MachiningSuggestionPanel role={mainRole} existingSkills={data.skills} onAddSkill={addSkill} />
      ) : (
        <p className="rbm-help" style={{ marginTop: 14 }}>Add your job title on the Personal step to see skill suggestions for your role.</p>
      )}

      <div className="rbm-section">
        <label htmlFor="rbm-lang">Languages known</label>
        <input id="rbm-lang" value={data.languages} onChange={(e) => setField("languages", e.target.value)} placeholder="e.g. Tamil, English, Hindi" />
      </div>
    </div>
  );

  const renderPreview = () => (
    <div className="rbm-card">
      <CardHead n={5} title="Choose a design and download" sub="Pick a design. You can switch any time; your details stay the same." />
      <TemplatePicker selected={template} onSelect={setTemplate} />
      <div className="rbm-preview-wrap rbm-print-area" translate="no">
        <ResumePreview templateId={template} data={resumeData} />
      </div>
      <div className="rbm-download">
        <p><strong>Your resume is ready</strong>In the print window, choose “Save as PDF”.</p>
        <button type="button" className="rbm-btn primary lg" onClick={handleDownload}>Download PDF</button>
      </div>
    </div>
  );

  const views = [renderPersonal, renderExperience, renderEducation, renderSkills, renderPreview];
  const isPreview = step === STEPS.length - 1;
  const templateName = TEMPLATE_OPTIONS.find((t) => t.id === template)?.name || "";

  return (
    <div className="rbm">
      <style>{CSS + RT_CSS}</style>

      <section className="rbm-hero">
        <div className="rbm-hero-top">
          <div>
            <p className="rbm-eyebrow">Free resume builder</p>
            <h1>Build a resume recruiters read</h1>
            <p className="rbm-lead">For every job, from the shop floor to IT, pharma, healthcare, office and service roles. Your details save on this device as you type.</p>
          </div>
          <div className="rbm-pills">
            <span className="rbm-pill"><i />4 designs</span>
            <span className="rbm-pill"><i />Free PDF download</span>
            <span className="rbm-pill"><i />No sign-up needed</span>
          </div>
        </div>

        <div className="rbm-steps">
          {STEPS.map((label, i) => (
            <button
              type="button"
              key={label}
              className={`rbm-step ${i === step ? "active" : ""} ${i < step ? "done" : ""}`}
              onClick={() => goTo(i)}
              aria-current={i === step ? "step" : undefined}
            >
              <span className="rbm-step-bar" />
              <span className="rbm-step-text">
                <span className="rbm-dot">{i < step ? "✓" : i + 1}</span>
                <span className="rbm-label">{label}</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <div className={`rbm-layout ${isPreview ? "is-wide" : ""}`}>
        <div className="rbm-main">
          {views[step]()}

          {error && <div className="rbm-error" role="alert">{error}</div>}

          <div className="rbm-nav">
            <div>
              {step > 0 && <button type="button" className="rbm-btn ghost" onClick={() => goTo(step - 1)}>← Back</button>}
            </div>
            <div className="rbm-nav-right">
              <button type="button" className="rbm-btn link" onClick={startOver}>Start over</button>
              {step < STEPS.length - 1 && (
                <button type="button" className="rbm-btn primary" onClick={() => goTo(step + 1)}>
                  {step === STEPS.length - 2 ? "Preview resume" : "Next"} →
                </button>
              )}
            </div>
          </div>
        </div>

        {!isPreview && (
          <aside className="rbm-side" aria-label="Live preview">
            <div className="rbm-side-card">
              <div className="rbm-side-head">
                <strong>Live preview</strong>
                <span><i />{templateName}</span>
              </div>
              <div className="rbm-mini" translate="no">
                <div className="rbm-mini-inner">
                  <ResumePreview templateId={template} data={resumeData} />
                </div>
              </div>
            </div>
            <div className="rbm-side-card">
              <div className="rbm-meter">
                <div className="rbm-meter-top"><span>Resume strength</span><b>{completion.percent}%</b></div>
                <div className="rbm-meter-bar"><span style={{ width: `${completion.percent}%` }} /></div>
              </div>
              {completion.tips.length > 0 && (
                <ul className="rbm-tips">
                  {completion.tips.slice(0, 3).map((t) => <li key={t}>{t}</li>)}
                </ul>
              )}
              <button type="button" className="rbm-btn primary" onClick={() => goTo(STEPS.length - 1)}>Preview &amp; download</button>
            </div>
          </aside>
        )}
      </div>

      {showSignup && (
        <div className="rbm-modal-bg" role="dialog" aria-modal="true" aria-labelledby="rbm-signup-title">
          <div className="rbm-modal">
            <div className="rbm-modal-top">
              <p className="rbm-eyebrow">Next step</p>
              <h3 id="rbm-signup-title">Resume ready. Get noticed by recruiters.</h3>
            </div>
            <div className="rbm-modal-body">
              <p>Create a free CoreTech Talents account to apply for jobs and let recruiters find your profile.</p>
              <div className="rbm-modal-actions">
                <button type="button" className="rbm-btn ghost" onClick={() => setShowSignup(false)}>Not now</button>
                <button type="button" className="rbm-btn primary" onClick={handleGoToLogin}>Create account</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export { ResumeBuilder };