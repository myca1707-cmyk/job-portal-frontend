import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import "./ShareSheet.css";

// Reusable share sheet: bottom sheet on phones, centred card on desktop.
// Props:
//   open, onClose
//   title, subtitle       – header text
//   url                   – link to share (UTM tags are added per channel)
//   messages              – [{ key, label, text }] message options; {url} in text is replaced
//   preview               – { eyebrow, title, meta[] } card showing what's being shared
//   campaign              – utm_campaign value, e.g. "refer_friend" or "job_share"

function withUtm(url, source, campaign) {
  try {
    const u = new URL(url);
    u.searchParams.set("utm_source", source);
    u.searchParams.set("utm_medium", "share");
    u.searchParams.set("utm_campaign", campaign);
    return u.toString();
  } catch {
    return url;
  }
}

const Icon = {
  chat: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Z" /><path d="M8.5 9.5c.3 2.2 2.6 4.6 5 5l1.4-1.2 2 1-.4 1.6c-4.2.6-8.8-4-8.2-8.2l1.6-.4 1 2-1.4 1.2Z" /></svg>
  ),
  briefcase: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" /></svg>
  ),
  send: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 3 3 10.5l7 2.5 2.5 7L21 3Z" /><path d="m10 13 4-4" /></svg>
  ),
  mail: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
  ),
  sms: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H8l-4 4V5Z" /><path d="M8 10h8M8 13h5" /></svg>
  ),
  more: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="19" r="2.5" /><path d="m8.2 10.8 7.6-4.6M8.2 13.2l7.6 4.6" /></svg>
  ),
  copy: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></svg>
  ),
  check: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>
  ),
  close: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
  ),
};

export default function ShareSheet({ open, onClose, title, subtitle, url, messages = [], preview, campaign = "share" }) {
  const [msgKey, setMsgKey] = useState(messages[0]?.key);
  const [copied, setCopied] = useState("");
  const canNativeShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  const current = messages.find((m) => m.key === msgKey) || messages[0];
  const textFor = (source) => (current ? current.text.replace("{url}", withUtm(url, source, campaign)) : withUtm(url, source, campaign));
  const displayText = current ? current.text.replace("{url}", url) : url;

  async function copy(what) {
    const value = what === "message" ? textFor("copy") : withUtm(url, "copy", campaign);
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = value;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(what);
    setTimeout(() => setCopied(""), 2200);
  }

  async function nativeShare() {
    try {
      const text = current ? current.text.replace("{url}", "").trim() : "";
      await navigator.share({ title: preview?.title || "CoreTech Talents", text, url: withUtm(url, "native", campaign) });
    } catch {
      /* user cancelled */
    }
  }

  const channels = [
    { key: "wa", label: "WhatsApp", cls: "ss-wa", icon: Icon.chat, href: `https://wa.me/?text=${encodeURIComponent(textFor("whatsapp"))}` },
    { key: "li", label: "LinkedIn", cls: "ss-li", icon: Icon.briefcase, href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(withUtm(url, "linkedin", campaign))}` },
    { key: "tg", label: "Telegram", cls: "ss-tg", icon: Icon.send, href: `https://t.me/share/url?url=${encodeURIComponent(withUtm(url, "telegram", campaign))}&text=${encodeURIComponent(current ? current.text.replace("{url}", "").trim() : "")}` },
    { key: "em", label: "Email", cls: "ss-em", icon: Icon.mail, href: `mailto:?subject=${encodeURIComponent(preview?.title || "CoreTech Talents")}&body=${encodeURIComponent(textFor("email"))}` },
    { key: "sms", label: "SMS", cls: "ss-sms", icon: Icon.sms, href: `sms:?body=${encodeURIComponent(textFor("sms"))}` },
  ];

  return createPortal(
    <div className="ss-overlay" onClick={onClose} role="presentation">
      <div className="ss-sheet" role="dialog" aria-modal="true" aria-labelledby="ss-title" onClick={(e) => e.stopPropagation()}>
        <div className="ss-grab" aria-hidden="true" />
        <div className="ss-head">
          <div className="ss-head-glow" aria-hidden="true" />
          <button type="button" className="ss-close" onClick={onClose} aria-label="Close">{Icon.close}</button>
          <h2 id="ss-title">{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>

        <div className="ss-body">
          {preview && (
            <div className="ss-preview">
              <div className="ss-preview-logo" aria-hidden="true">CT</div>
              <div className="ss-preview-text">
                {preview.eyebrow && <span className="ss-preview-eyebrow">{preview.eyebrow}</span>}
                <strong>{preview.title}</strong>
                {preview.meta && preview.meta.filter(Boolean).length > 0 && (
                  <span className="ss-preview-meta">{preview.meta.filter(Boolean).join(" · ")}</span>
                )}
                <span className="ss-preview-url">{url.replace(/^https?:\/\//, "")}</span>
              </div>
            </div>
          )}

          {messages.length > 1 && (
            <div className="ss-tabs" role="tablist" aria-label="Who are you sharing with?">
              {messages.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  role="tab"
                  aria-selected={m.key === current?.key}
                  className={"ss-tab" + (m.key === current?.key ? " is-active" : "")}
                  onClick={() => setMsgKey(m.key)}
                >
                  {m.label}
                </button>
              ))}
            </div>
          )}

          {current && (
            <div className="ss-message">
              <p>{displayText}</p>
              <button type="button" className="ss-copy-msg" onClick={() => copy("message")}>
                {copied === "message" ? <>{Icon.check} Copied</> : <>{Icon.copy} Copy message</>}
              </button>
            </div>
          )}

          <div className="ss-grid">
            {channels.map((c) => (
              <a key={c.key} className="ss-channel" href={c.href} target={c.key === "em" || c.key === "sms" ? undefined : "_blank"} rel="noopener noreferrer">
                <span className={"ss-ico " + c.cls}>{c.icon}</span>
                <span>{c.label}</span>
              </a>
            ))}
            {canNativeShare && (
              <button type="button" className="ss-channel" onClick={nativeShare}>
                <span className="ss-ico ss-more">{Icon.more}</span>
                <span>More apps</span>
              </button>
            )}
          </div>

          <div className="ss-link">
            <span className="ss-link-text">{url.replace(/^https?:\/\//, "")}</span>
            <button type="button" className={"ss-link-btn" + (copied === "link" ? " is-done" : "")} onClick={() => copy("link")}>
              {copied === "link" ? <>{Icon.check} Copied</> : <>{Icon.copy} Copy link</>}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
