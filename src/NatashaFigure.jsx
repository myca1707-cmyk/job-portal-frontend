import { useId } from "react";

// Full-body Natasha (pure SVG). Every limb is its own group so CSS can animate it.
// The pose is set by the parent with a class on the <svg>: nf--idle / walk / pace / reach / read /
// talk / wave / hop / shrug / chin / stern / listen (see NatashaStage.css).
export default function NatashaFigure({ pose = "idle", talking = false, height = 120 }) {
  const u = useId().replace(/:/g, "");
  const g = (n) => `${n}${u}`;
  const skin = `url(#${g("skin")})`;
  const top = `url(#${g("top")})`;
  const pants = `url(#${g("pants")})`;
  const hair = `url(#${g("hair")})`;
  return (
    <svg viewBox="0 0 80 160" height={height} width={(height * 80) / 160} className={`nf nf--${pose}${talking ? " nf--talking" : ""}`} aria-hidden="true">
      <defs>
        <radialGradient id={g("skin")} cx="38%" cy="30%" r="80%">
          <stop offset="0" stopColor="#FAD2B4" />
          <stop offset="0.65" stopColor="#EDB48E" />
          <stop offset="1" stopColor="#C98763" />
        </radialGradient>
        <radialGradient id={g("hair")} cx="35%" cy="15%" r="90%">
          <stop offset="0" stopColor="#7A4A33" />
          <stop offset="0.5" stopColor="#4A2C20" />
          <stop offset="1" stopColor="#24130C" />
        </radialGradient>
        <linearGradient id={g("top")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F472B6" />
          <stop offset="0.55" stopColor="#DB2777" />
          <stop offset="1" stopColor="#9333EA" />
        </linearGradient>
        <linearGradient id={g("pants")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#312E81" />
          <stop offset="1" stopColor="#1E1B4B" />
        </linearGradient>
      </defs>

      {/* shadow on the floor */}
      <ellipse className="nf-shadow" cx="40" cy="156" rx="17" ry="3.2" fill="#3B0764" opacity="0.18" />

      <g className="nf-all">
        {/* ---- legs ---- */}
        <g className="nf-leg nf-leg-l">
          <path d="M30.5 94 h9 l-.6 52 h-7.6 z" fill={pants} />
          <path d="M30 145.5 h9.5 c1 0 1.6 .8 1.6 1.8v2.4c0 .8-.6 1.3-1.4 1.3H27.8c-1.6 0-2.4-1.5-1.6-2.8l1.4-2c.6-.5 1.4-.7 2.4-.7z" fill="#4C1D95" />
        </g>
        <g className="nf-leg nf-leg-r">
          <path d="M40.5 94 h9 l-1 52 h-7.6 z" fill={pants} />
          <path d="M40.6 145.5 h9.5 c1 0 1.8.2 2.4.7l1.4 2c.8 1.3 0 2.8-1.6 2.8H40.4c-.8 0-1.4-.5-1.4-1.3v-2.4c0-1 .6-1.8 1.6-1.8z" fill="#4C1D95" />
        </g>

        <g className="nf-body">
          {/* hair behind */}
          <path d="M25 30c0-14 7-22 15-22s15 8 15 22v20c0 4-2 6-5 6.5H30c-3-.5-5-2.5-5-6.5z" fill={hair} />

          {/* back arm (picture left) */}
          <g className="nf-arm nf-arm-l">
            <path d="M26 54c-2.6 0-4.2 2-4.4 4.6L21 76h7l1-17c.2-2.8-1-5-3-5z" fill={top} />
            <g className="nf-fore nf-fore-l">
              <path d="M21.2 75h6.6l-.6 15h-5.4z" fill={skin} />
              <ellipse cx="24.5" cy="92" rx="3.4" ry="3.8" fill={skin} />
            </g>
          </g>

          {/* torso */}
          <path d="M28 52c3-2 7-3 12-3s9 1 12 3l2 18c.6 6-.2 13-2 19l-1 7H29l-1-7c-1.8-6-2.6-13-2-19z" fill={top} />
          <path d="M33 60c3 2.5 11 2.5 14 0" stroke="#fff" strokeOpacity=".22" strokeWidth="2" fill="none" strokeLinecap="round" />
          <rect x="28.6" y="90" width="22.8" height="4.2" rx="1.6" fill="#4C1D95" />
          <rect x="38" y="90.4" width="4" height="3.4" rx=".8" fill="#FBBF24" />
          {/* collar + badge */}
          <path d="M35 49.5 40 56l5-6.5c-1.6-.4-3.2-.6-5-.6s-3.4.2-5 .6z" fill="#FDF2F8" />
          <rect x="44" y="62" width="7" height="5" rx="1" fill="#fff" opacity=".92" />
          <rect x="45.2" y="63.4" width="4.6" height="1" rx=".5" fill="#9333EA" />
          <rect x="45.2" y="65" width="3" height=".9" rx=".45" fill="#DB2777" />

          {/* neck */}
          <path d="M36.4 42h7.2v8.4c-1 1.1-2.2 1.6-3.6 1.6s-2.6-.5-3.6-1.6z" fill="#D99A74" />

          {/* head */}
          <g className="nf-head">
            <ellipse cx="40" cy="31" rx="10.5" ry="12" fill={skin} />
            <ellipse cx="29.8" cy="32" rx="1.9" ry="2.7" fill="#E3A47F" />
            <ellipse cx="50.2" cy="32" rx="1.9" ry="2.7" fill="#E3A47F" />
            <circle cx="29.8" cy="36" r="1.2" fill="#FBBF24" />
            <circle cx="50.2" cy="36" r="1.2" fill="#FBBF24" />
            <path d="M29.4 29.5c.6-9 5.3-14 10.8-14 6.4 0 10.8 4.8 11.2 12.8-4-1.1-8.3-4.2-10.7-7.8-2.4 4.5-6.5 7.7-11.3 9z" fill={hair} />
            <ellipse cx="36" cy="19.5" rx="4" ry="1.6" fill="#fff" opacity=".25" transform="rotate(-20 36 19.5)" />
            <path d="M33.6 27.6c1.3-.9 2.9-1 4.1-.3M42.3 27.3c1.2-.7 2.8-.6 4.1.3" stroke="#3A2218" strokeWidth="1" fill="none" strokeLinecap="round" />
            <g className="nf-eyes">
              <ellipse cx="36" cy="31.4" rx="1.5" ry="1.9" fill="#2B1710" />
              <ellipse cx="44.2" cy="31.4" rx="1.5" ry="1.9" fill="#2B1710" />
              <circle cx="36.5" cy="30.7" r=".5" fill="#fff" />
              <circle cx="44.7" cy="30.7" r=".5" fill="#fff" />
            </g>
            <ellipse cx="33" cy="35.4" rx="2.2" ry="1.2" fill="#F472B6" opacity=".38" />
            <ellipse cx="47.2" cy="35.4" rx="2.2" ry="1.2" fill="#F472B6" opacity=".38" />
            <path className="nf-smile" d="M37.2 37.2c1.6 1.9 4.4 1.9 6 0" stroke="#B4235A" strokeWidth="1.2" fill="none" strokeLinecap="round" />
            <path className="nf-frown" d="M37.6 38.6c1.5-1 3.8-1 5.2 0" stroke="#B4235A" strokeWidth="1.2" fill="none" strokeLinecap="round" />
            <ellipse className="nf-mouth" cx="40.2" cy="37.9" rx="2" ry="1.5" fill="#9D174D" />
            {/* headset */}
            <path d="M28.6 30c0-9 5-15.5 11.4-15.5S51.4 21 51.4 30" stroke="#312E81" strokeWidth="1.4" fill="none" strokeLinecap="round" />
            <rect x="26.4" y="28.4" width="3.8" height="6.4" rx="1.9" fill="#312E81" />
            <path d="M28.4 34.6c0 4 2.8 6.2 6.6 6.4" stroke="#312E81" strokeWidth="1" fill="none" strokeLinecap="round" />
            <circle cx="35.2" cy="41" r="1.1" fill="#312E81" />
          </g>

          {/* book she reads (held in front) */}
          <g className="nf-book">
            <path d="M31 70.5 40 72.5 49 70.5v11L40 83.5 31 81.5z" fill="#fff" stroke="#C4B5FD" strokeWidth=".6" />
            <path d="M40 72.5v11" stroke="#C4B5FD" strokeWidth=".6" />
            <path d="M30 70l10 2 10-2v1.4L40 73.4 30 71.4z" fill="#7C3AED" />
            <path className="nf-page" d="M33 74.3l5 1M33 76.6l5 1M42 75.3l5-1M42 77.6l5-1" stroke="#A78BFA" strokeWidth=".6" />
          </g>

          {/* front arm (picture right) */}
          <g className="nf-arm nf-arm-r">
            <path d="M54 54c2.6 0 4.2 2 4.4 4.6L59 76h-7l-1-17c-.2-2.8 1-5 3-5z" fill={top} />
            <g className="nf-fore nf-fore-r">
              <path d="M52.2 75h6.6l-.6 15h-5.4z" fill={skin} />
              <ellipse cx="55.5" cy="92" rx="3.4" ry="3.8" fill={skin} />
            </g>
          </g>
        </g>
      </g>

      {/* little reaction marks */}
      <g className="nf-fx nf-fx-spark">
        <path d="M66 22l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z" fill="#FBBF24" />
        <path d="M13 30l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1z" fill="#F9A8D4" />
      </g>
      <g className="nf-fx nf-fx-sweat">
        <path d="M54 18c0 0 3 4 3 6a3 3 0 0 1-6 0c0-2 3-6 3-6z" fill="#93C5FD" />
      </g>
      <g className="nf-fx nf-fx-q">
        <text x="56" y="16" fontSize="13" fontWeight="800" fill="#A855F7" fontFamily="Arial, sans-serif">?</text>
      </g>
      <g className="nf-fx nf-fx-bang">
        <text x="56" y="16" fontSize="13" fontWeight="800" fill="#DC2626" fontFamily="Arial, sans-serif">!</text>
      </g>
    </svg>
  );
}
