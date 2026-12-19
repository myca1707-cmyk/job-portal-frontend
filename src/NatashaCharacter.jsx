import { useId } from "react";
import "./NatashaCharacter.css";


// Natasha as a little animated character (pure SVG + CSS, no image or 3D files, works on every phone).
// mood: "idle" | "wave" | "bye" | "talk" | "think" | "happy"
//   wave/bye: waves her hand · talk: mouth moves · think: head tilt, hand to chin · happy: little bounce
export default function NatashaCharacter({ size = 96, mood = "idle", talking = false, className = "" }) {
  const u = useId().replace(/:/g, "");
  const id = (n) => `${n}${u}`;
  const waving = mood === "wave" || mood === "bye";
  return (
    <svg
      viewBox="0 0 120 130"
      width={size}
      height={(size * 130) / 120}
      aria-hidden="true"
      className={`nc nc--${mood}${talking ? " nc--talking" : ""} ${className}`}
    >
      <defs>
        <radialGradient id={id("skin")} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#FAD2B4" />
          <stop offset="0.6" stopColor="#EDB48E" />
          <stop offset="1" stopColor="#C98763" />
        </radialGradient>
        <radialGradient id={id("hair")} cx="35%" cy="20%" r="85%">
          <stop offset="0" stopColor="#7A4A33" />
          <stop offset="0.45" stopColor="#4A2C20" />
          <stop offset="1" stopColor="#24130C" />
        </radialGradient>
        <linearGradient id={id("top")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F472B6" />
          <stop offset="0.5" stopColor="#DB2777" />
          <stop offset="1" stopColor="#7E22CE" />
        </linearGradient>
        <radialGradient id={id("shine")} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id("shadow")} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#3B0764" stopOpacity="0.35" />
          <stop offset="1" stopColor="#3B0764" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* floor shadow */}
      <ellipse className="nc-floor" cx="60" cy="124" rx="34" ry="5" fill={`url(#${id("shadow")})`} />

      <g className="nc-body">
        {/* hair behind */}
        <path d="M33 52c0-22 12-34 27-34s27 12 27 34v26c0 7-4 11-9 12H42c-5-1-9-5-9-12z" fill={`url(#${id("hair")})`} />
        {/* torso */}
        <path d="M22 126c1-20 15-30 38-30s37 10 38 30z" fill={`url(#${id("top")})`} />
        <path d="M30 112c6-9 16-13 30-13" stroke="#fff" strokeOpacity="0.25" strokeWidth="3" fill="none" strokeLinecap="round" />
        {/* collar */}
        <path d="M50 97 60 108l10-11c-3-.8-6.4-1.2-10-1.2s-7 .4-10 1.2z" fill="#FDF2F8" />
        {/* ID badge */}
        <rect x="70" y="106" width="13" height="9" rx="2" fill="#fff" opacity="0.92" />
        <rect x="72.5" y="108.5" width="8" height="1.6" rx=".8" fill="#7E22CE" />
        <rect x="72.5" y="111.3" width="5" height="1.4" rx=".7" fill="#DB2777" />
        {/* resting arm (left side of picture), hidden while waving */}
        <path className="nc-arm-rest" d="M88 104c6 4 8 12 8 22H84c0-8-1-14-4-18z" fill={`url(#${id("top")})`} />
        {/* neck */}
        <path d="M53 80h14v15c-2 2.2-4.4 3.3-7 3.3s-5-1.1-7-3.3z" fill="#D99A74" />

        <g className="nc-head">
          {/* face */}
          <ellipse cx="60" cy="58" rx="19" ry="21.5" fill={`url(#${id("skin")})`} />
          <ellipse cx="41.5" cy="60" rx="3.4" ry="4.8" fill="#E3A47F" />
          <ellipse cx="78.5" cy="60" rx="3.4" ry="4.8" fill="#E3A47F" />
          <circle cx="41.5" cy="67" r="2.1" fill="#FBBF24" />
          <circle cx="78.5" cy="67" r="2.1" fill="#FBBF24" />
          {/* fringe */}
          <path d="M40.5 55c1-16 9.5-25 19.5-25 11.5 0 19.6 8.6 20.3 23-7.2-2-15-7.5-19.4-14C57 46.5 49.5 52.3 40.5 55z" fill={`url(#${id("hair")})`} />
          <ellipse cx="52" cy="36" rx="7" ry="3" fill={`url(#${id("shine")})`} transform="rotate(-20 52 36)" />
          {/* brows */}
          <path className="nc-brow" d="M48.5 52.5c2.3-1.6 5.2-1.8 7.4-.6" stroke="#3A2218" strokeWidth="1.7" fill="none" strokeLinecap="round" />
          <path className="nc-brow" d="M63.6 51.9c2.2-1.2 5.1-1 7.4.6" stroke="#3A2218" strokeWidth="1.7" fill="none" strokeLinecap="round" />
          {/* eyes (blink) */}
          <g className="nc-eyes">
            <ellipse cx="52.5" cy="59" rx="2.6" ry="3.2" fill="#2B1710" />
            <ellipse cx="67.5" cy="59" rx="2.6" ry="3.2" fill="#2B1710" />
            <circle cx="53.4" cy="57.8" r="0.9" fill="#fff" />
            <circle cx="68.4" cy="57.8" r="0.9" fill="#fff" />
          </g>
          {/* cheeks */}
          <ellipse cx="47" cy="66" rx="4" ry="2.3" fill="#F472B6" opacity="0.38" />
          <ellipse cx="73" cy="66" rx="4" ry="2.3" fill="#F472B6" opacity="0.38" />
          {/* mouth: smile + talking shape */}
          <path className="nc-smile" d="M54.5 69c3 3.4 8 3.4 11 0" stroke="#B4235A" strokeWidth="2" fill="none" strokeLinecap="round" />
          <ellipse className="nc-talk" cx="60" cy="70.3" rx="3.6" ry="2.6" fill="#9D174D" />
          {/* headset */}
          <path d="M39.5 56c0-16 9-28 20.5-28S80.5 40 80.5 56" stroke="#312E81" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <rect x="35.5" y="53" width="7" height="11" rx="3.5" fill="#312E81" />
          <path d="M39 64c0 7 5 11 12 11.4" stroke="#312E81" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <circle cx="52" cy="75.5" r="2" fill="#312E81" />
          {/* thinking hand (chin) */}
          <g className="nc-chin-hand">
            <path d="M70 92c2-6 4-10 3-14" stroke={`url(#${id("top")})`} strokeWidth="7" strokeLinecap="round" fill="none" />
            <ellipse cx="72" cy="76" rx="4.2" ry="3.6" fill={`url(#${id("skin")})`} />
          </g>
        </g>

        {/* waving arm (right side of picture) */}
        <g className="nc-arm-wave" style={{ opacity: waving ? 1 : 0 }}>
          <path d="M30 104c-6-6-9-16-10-28" stroke={`url(#${id("top")})`} strokeWidth="9" strokeLinecap="round" fill="none" />
          <g className="nc-hand">
            <ellipse cx="19.5" cy="71" rx="5.4" ry="6.2" fill={`url(#${id("skin")})`} />
            <path d="M15.5 67.5v-5M18.5 66v-6M21.5 66.2v-5.6M24 68l2.6-3.6" stroke="#E7A47E" strokeWidth="2.6" strokeLinecap="round" />
          </g>
        </g>
        {!waving && <path className="nc-arm-rest2" d="M32 104c-6 4-8 12-8 22h12c0-8 1-14 4-18z" fill={`url(#${id("top")})`} />}
      </g>

      {/* sparkle when happy */}
      <g className="nc-spark">
        <path d="M98 28l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#FBBF24" />
        <path d="M16 36l1.4 3.4 3.4 1.4-3.4 1.4L16 45.6l-1.4-3.4-3.4-1.4 3.4-1.4z" fill="#F9A8D4" />
      </g>
      {/* thought dots */}
      <g className="nc-dots">
        <circle cx="90" cy="34" r="2.4" fill="#C4B5FD" />
        <circle cx="97" cy="25" r="3.4" fill="#C4B5FD" />
        <circle cx="106" cy="14" r="4.6" fill="#C4B5FD" />
      </g>
    </svg>
  );
}
