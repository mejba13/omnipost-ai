const LINKS = [
  { label: "API Docs", href: "https://omnipost.io/api-docs" },
  { label: "Pricing", href: "https://omnipost.io/pricing" },
  { label: "Support", href: "https://omnipost.io" },
  { label: "Status", href: "https://omnipost.io" },
];

function Logo() {
  return (
    <svg width="22" height="22" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="ftr-logo" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ff2d87" />
          <stop offset="1" stopColor="#c13cff" />
        </linearGradient>
      </defs>
      <g stroke="url(#ftr-logo)" strokeWidth="1.3" opacity="0.4">
        <line x1="16" y1="16" x2="16" y2="5" />
        <line x1="16" y1="16" x2="6.5" y2="21.5" />
        <line x1="16" y1="16" x2="25.5" y2="21.5" />
      </g>
      <circle cx="16" cy="16" r="11" stroke="url(#ftr-logo)" strokeWidth="2.4" />
      <circle cx="16" cy="5" r="2.5" fill="url(#ftr-logo)" />
      <circle cx="6.5" cy="21.5" r="2.5" fill="url(#ftr-logo)" />
      <circle cx="25.5" cy="21.5" r="2.5" fill="url(#ftr-logo)" />
      <circle cx="16" cy="16" r="3.5" fill="url(#ftr-logo)" />
    </svg>
  );
}

export function AppFooter() {
  return (
    <footer className="mt-auto border-t border-[var(--color-border)]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 sm:flex-row sm:px-6">
        <div className="flex items-center gap-2.5">
          <Logo />
          <span className="font-mono text-xs font-semibold tracking-[0.18em] text-[var(--color-fg)]">
            OMNIPOST
          </span>
          <span className="text-xs text-[var(--color-fg-muted)]">· my.omnipost.io</span>
        </div>

        <nav
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2"
          aria-label="Footer"
        >
          {LINKS.map((l) => (
            <a
              key={l.label}
              href={l.href}
              className="text-sm text-[var(--color-fg-secondary)] transition-colors hover:text-[var(--color-fg)]"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-fg-muted)]">
          © 2026 · Built for serious operators
        </p>
      </div>
    </footer>
  );
}
