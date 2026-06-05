/*
 * OmniPost "Orbit" mark — the exact marketing logo (apps/web Logo.astro),
 * ported to React so the admin shares one brand glyph. An O ring with a
 * central origin broadcasting along signal lines to channel nodes.
 */
export function LogoMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="op-admin-mark" x1="4" y1="3" x2="28" y2="29" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ff3d8b" />
          <stop offset="0.55" stopColor="#ff5e3a" />
          <stop offset="1" stopColor="#c13cff" />
        </linearGradient>
      </defs>
      <g stroke="url(#op-admin-mark)" strokeWidth="1.3" opacity="0.4">
        <line x1="16" y1="16" x2="16" y2="5" />
        <line x1="16" y1="16" x2="6.5" y2="21.5" />
        <line x1="16" y1="16" x2="25.5" y2="21.5" />
      </g>
      <circle cx="16" cy="16" r="11" stroke="url(#op-admin-mark)" strokeWidth="2.4" />
      <circle cx="16" cy="5" r="2.5" fill="url(#op-admin-mark)" />
      <circle cx="6.5" cy="21.5" r="2.5" fill="url(#op-admin-mark)" />
      <circle cx="25.5" cy="21.5" r="2.5" fill="url(#op-admin-mark)" />
      <circle cx="16" cy="16" r="3.5" fill="url(#op-admin-mark)" />
    </svg>
  );
}
