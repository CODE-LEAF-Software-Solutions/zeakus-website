import { useId } from "react";

export default function InstagramIcon({ size = 18, className = "" }) {
  const gradId = useId();
  const topGradId = useId();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={className}
      style={{ flexShrink: 0, display: "inline-block" }}
    >
      <defs>
        <radialGradient
          id={gradId}
          cx="14"
          cy="44"
          r="48"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FD5" />
          <stop offset="25%" stopColor="#FF543E" />
          <stop offset="55%" stopColor="#C837AB" />
          <stop offset="100%" stopColor="#4F5BD5" />
        </radialGradient>
        <radialGradient
          id={topGradId}
          cx="8"
          cy="4"
          r="28"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#3771C8" />
          <stop offset="45%" stopColor="#6600FF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="3" y="3" width="42" height="42" rx="11" fill={`url(#${gradId})`} />
      <rect x="3" y="3" width="42" height="42" rx="11" fill={`url(#${topGradId})`} />
      <rect
        x="11.5"
        y="11.5"
        width="25"
        height="25"
        rx="6.8"
        stroke="#FFFFFF"
        strokeWidth="3.2"
      />
      <circle cx="24" cy="24" r="6.2" stroke="#FFFFFF" strokeWidth="3.2" />
      <circle cx="31.8" cy="16.2" r="1.9" fill="#FFFFFF" />
    </svg>
  );
}
