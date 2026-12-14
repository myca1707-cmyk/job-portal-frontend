import { useId } from "react";

// Natasha — CoreTech Talents' friendly assistant. Original illustrated avatar (pure SVG, no image files).
export default function NatashaAvatar({ size = 40, ring = false, className = "" }) {
  const uid = useId().replace(/:/g, "");
  const bg = `nbg${uid}`;
  const hair = `nhr${uid}`;
  const top = `ntp${uid}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={className}
      style={{ width: size, height: size, minWidth: size, display: "block", borderRadius: "50%" }}
    >
      <defs>
        <linearGradient id={bg} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FBCFE8" />
          <stop offset="1" stopColor="#C4B5FD" />
        </linearGradient>
        <linearGradient id={hair} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4A2C20" />
          <stop offset="1" stopColor="#2B1710" />
        </linearGradient>
        <linearGradient id={top} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#EC4899" />
          <stop offset="1" stopColor="#A855F7" />
        </linearGradient>
        <clipPath id={`nclip${uid}`}>
          <circle cx="32" cy="32" r="32" />
        </clipPath>
      </defs>

      <g clipPath={`url(#nclip${uid})`}>
        <circle cx="32" cy="32" r="32" fill={`url(#${bg})`} />
        <g transform="translate(32 35) scale(1.16) translate(-32 -32)">
        {/* hair (back, shoulder length) */}
        <path d="M15 30c0-12 7.5-19 17-19s17 7 17 19v14c0 4-2 7-5 8H20c-3-1-5-4-5-8z" fill={`url(#${hair})`} />
        {/* shoulders / top */}
        <path d="M10 64c1-9 9-14 22-14s21 5 22 14z" fill={`url(#${top})`} />
        <path d="M26 50.5 32 57l6-6.5c-1.6-.4-3.6-.6-6-.6s-4.4.2-6 .6z" fill="#FDF2F8" />
        {/* neck */}
        <path d="M28 42h8v8.5c-1 1.2-2.4 1.9-4 1.9s-3-.7-4-1.9z" fill="#D99A74" />
        {/* face */}
        <ellipse cx="32" cy="32" rx="11" ry="12.5" fill="#EDB48E" />
        <ellipse cx="21.3" cy="33" rx="2" ry="2.8" fill="#E3A47F" />
        <ellipse cx="42.7" cy="33" rx="2" ry="2.8" fill="#E3A47F" />
        {/* earrings */}
        <circle cx="21.2" cy="37.2" r="1.3" fill="#FBBF24" />
        <circle cx="42.8" cy="37.2" r="1.3" fill="#FBBF24" />
        {/* hair (front, soft side-swept fringe) */}
        <path d="M20.5 30c.5-9 5.5-14.5 12-14.5 6.8 0 11.6 5 12 13.5-4.2-1.2-8.8-4.4-11.4-8.2C30.6 25.4 25.8 28.8 20.5 30z" fill={`url(#${hair})`} />
        {/* brows */}
        <path d="M25.6 28.6c1.4-1 3.1-1.1 4.4-.4" stroke="#3A2218" strokeWidth="1.1" fill="none" strokeLinecap="round" />
        <path d="M34 28.2c1.3-.7 3-.6 4.4.4" stroke="#3A2218" strokeWidth="1.1" fill="none" strokeLinecap="round" />
        {/* eyes (happy) */}
        <path d="M26 32.4c1-1.2 2.8-1.2 3.8 0" stroke="#2B1710" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <path d="M34.2 32.4c1-1.2 2.8-1.2 3.8 0" stroke="#2B1710" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        {/* cheeks */}
        <ellipse cx="25.4" cy="36.4" rx="2.3" ry="1.4" fill="#F472B6" opacity="0.35" />
        <ellipse cx="38.6" cy="36.4" rx="2.3" ry="1.4" fill="#F472B6" opacity="0.35" />
        {/* smile */}
        <path d="M28.6 38.2c1.9 2.1 4.9 2.1 6.8 0" stroke="#B4235A" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        {/* headset */}
        <path d="M19.6 31c0-9 5.5-15.6 12.4-15.6S44.4 22 44.4 31" stroke="#312E81" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity="0.9" />
        <rect x="17.6" y="29.5" width="4" height="6.5" rx="2" fill="#312E81" />
        <path d="M19.6 36c0 4 3 6.4 7 6.6" stroke="#312E81" strokeWidth="1.3" fill="none" strokeLinecap="round" />
        <circle cx="27.4" cy="42.6" r="1.3" fill="#312E81" />
        </g>
      </g>
      {ring && <circle cx="32" cy="32" r="31" fill="none" stroke="#fff" strokeWidth="2" />}
    </svg>
  );
}
