import { useState, useEffect, useRef } from "react";
import { LANGUAGES, getLanguage, setLanguage, onLanguageChange } from "./translator";
import "./LanguagePicker.css";

// Globe button + menu. variant: "light" (on white headers) or "dark" (on the navy sidebars).
export default function LanguagePicker({ variant = "light", compact = false, up = false }) {
  const [lang, setLang] = useState(getLanguage());
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef(null);

  useEffect(() => onLanguageChange(setLang), []);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, [open]);

  async function pick(code) {
    setOpen(false);
    if (code === lang) return;
    setBusy(true);
    try { await setLanguage(code); } finally { setBusy(false); }
  }

  const currentLang = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];

  return (
    <div className={`lp lp-${variant}${up ? " lp-up" : ""}`} ref={ref} translate="no">
      <button
        type="button"
        className="lp-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Language: ${currentLang.english}. Change language`}
        onClick={() => setOpen((v) => !v)}
      >
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
        </svg>
        {!compact && <span>{busy ? "…" : currentLang.native}</span>}
        {compact && <span className="lp-code">{lang.toUpperCase()}</span>}
      </button>
      {open && (
        <ul className="lp-menu" role="listbox" aria-label="Choose language">
          {LANGUAGES.map((l) => (
            <li key={l.code}>
              <button type="button" role="option" aria-selected={l.code === lang} className={l.code === lang ? "is-on" : ""} onClick={() => pick(l.code)}>
                <strong>{l.native}</strong>
                {l.code !== "en" && <span>{l.english}</span>}
                {l.code === lang && <i aria-hidden="true">✓</i>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
