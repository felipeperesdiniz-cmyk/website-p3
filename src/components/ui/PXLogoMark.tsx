interface PXLogoMarkProps {
  size?: number;
  gradientId?: string;
}

export default function PXLogoMark({ size = 48, gradientId = 'px-logo-grad' }: PXLogoMarkProps) {
  const sw = size * 0.082; // stroke width scales with size

  return (
    <svg
      width={size}
      height={size * 0.72}
      viewBox="0 0 110 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="110" y2="80" gradientUnits="userSpaceOnUse">
          <stop stopColor="#00E5A0" />
          <stop offset="0.45" stopColor="#2BB8FF" />
          <stop offset="1" stopColor="#4D7EFF" />
        </linearGradient>
      </defs>

      {/* ── P shape ── */}
      {/* Vertical stem */}
      <line x1="9" y1="8" x2="9" y2="72" stroke={`url(#${gradientId})`} strokeWidth={sw} strokeLinecap="round" />
      {/* Top horizontal */}
      <line x1="9" y1="8" x2="36" y2="8" stroke={`url(#${gradientId})`} strokeWidth={sw} strokeLinecap="round" />
      {/* Bowl right arc */}
      <path
        d="M 36 8 Q 54 8 54 24 Q 54 40 36 40"
        stroke={`url(#${gradientId})`}
        strokeWidth={sw}
        strokeLinecap="round"
        fill="none"
      />
      {/* Middle arm */}
      <line x1="9" y1="40" x2="36" y2="40" stroke={`url(#${gradientId})`} strokeWidth={sw} strokeLinecap="round" />

      {/* ── Arrow inside P bowl ── */}
      {/* Diagonal shaft: bottom-left to top-right of bowl interior */}
      <line x1="19" y1="35" x2="43" y2="13" stroke={`url(#${gradientId})`} strokeWidth={sw * 0.85} strokeLinecap="round" />
      {/* Arrowhead left arm */}
      <line x1="43" y1="13" x2="31" y2="11" stroke={`url(#${gradientId})`} strokeWidth={sw * 0.85} strokeLinecap="round" />
      {/* Arrowhead bottom arm */}
      <line x1="43" y1="13" x2="45" y2="25" stroke={`url(#${gradientId})`} strokeWidth={sw * 0.85} strokeLinecap="round" />

      {/* ── X shape ── */}
      {/* Top-left → Bottom-right */}
      <line x1="65" y1="8" x2="101" y2="72" stroke={`url(#${gradientId})`} strokeWidth={sw} strokeLinecap="round" />
      {/* Top-right → Bottom-left */}
      <line x1="101" y1="8" x2="65" y2="72" stroke={`url(#${gradientId})`} strokeWidth={sw} strokeLinecap="round" />
    </svg>
  );
}
