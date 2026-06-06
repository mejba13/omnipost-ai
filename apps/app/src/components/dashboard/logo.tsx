/** OmniPost mark — radiating-signal glyph in the warm brand gradient. */
export function Logo({ size = 28, id = "ds-logo" }: { size?: number; id?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ff2d87" />
          <stop offset="1" stopColor="#c13cff" />
        </linearGradient>
      </defs>
      <g stroke={`url(#${id})`} strokeWidth="1.3" opacity="0.4">
        <line x1="16" y1="16" x2="16" y2="5" />
        <line x1="16" y1="16" x2="6.5" y2="21.5" />
        <line x1="16" y1="16" x2="25.5" y2="21.5" />
      </g>
      <circle cx="16" cy="16" r="11" stroke={`url(#${id})`} strokeWidth="2.4" />
      <circle cx="16" cy="5" r="2.5" fill={`url(#${id})`} />
      <circle cx="6.5" cy="21.5" r="2.5" fill={`url(#${id})`} />
      <circle cx="25.5" cy="21.5" r="2.5" fill={`url(#${id})`} />
      <circle cx="16" cy="16" r="3.5" fill={`url(#${id})`} />
    </svg>
  );
}
