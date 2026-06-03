import type { ReactNode } from "react";
import Link from "next/link";
import "./auth.css";

function Logo() {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="auth-logo" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ff2d87" />
          <stop offset="1" stopColor="#c13cff" />
        </linearGradient>
      </defs>
      <g stroke="url(#auth-logo)" strokeWidth="1.3" opacity="0.4">
        <line x1="16" y1="16" x2="16" y2="5" />
        <line x1="16" y1="16" x2="6.5" y2="21.5" />
        <line x1="16" y1="16" x2="25.5" y2="21.5" />
      </g>
      <circle cx="16" cy="16" r="11" stroke="url(#auth-logo)" strokeWidth="2.4" />
      <circle cx="16" cy="5" r="2.5" fill="url(#auth-logo)" />
      <circle cx="6.5" cy="21.5" r="2.5" fill="url(#auth-logo)" />
      <circle cx="25.5" cy="21.5" r="2.5" fill="url(#auth-logo)" />
      <circle cx="16" cy="16" r="3.5" fill="url(#auth-logo)" />
    </svg>
  );
}

function Check() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="mt-0.5 shrink-0 text-[var(--color-brand)]"
      aria-hidden="true"
    >
      <path d="m20 6-11 11-5-5" />
    </svg>
  );
}

const VALUE_PROPS = [
  "Topic in → 7 platform-tailored posts out",
  "Schedule & publish to 9+ channels natively",
  "Drive it all from your own AI agent via API",
];

const PLATFORMS = ["LINKEDIN", "X", "INSTAGRAM", "THREADS"];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="auth-stage grid min-h-screen lg:grid-cols-2">
      {/* form column */}
      <div className="flex flex-col px-6 py-8 sm:px-10 lg:px-16">
        <Link href="/" className="flex w-fit items-center gap-2.5">
          <Logo />
          <span className="font-mono text-sm font-semibold tracking-[0.18em] text-[var(--color-fg)]">
            OMNIPOST
          </span>
        </Link>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[400px]">{children}</div>
        </div>

        <p className="text-center text-xs text-[var(--color-fg-muted)] lg:text-left">
          © 2026 OmniPost ·{" "}
          <a href="https://omnipost.io" className="hover:text-[var(--color-fg-secondary)]">
            Terms
          </a>{" "}
          ·{" "}
          <a href="https://omnipost.io" className="hover:text-[var(--color-fg-secondary)]">
            Privacy
          </a>
        </p>
      </div>

      {/* showcase */}
      <aside className="auth-aside relative hidden flex-col justify-between overflow-hidden border-l border-[var(--color-border)] p-12 lg:flex xl:p-16">
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--color-fg-muted)]">
          Write once. Publish everywhere.
        </span>

        <div className="flex flex-col gap-8">
          <h2 className="font-display text-5xl font-bold leading-[1.05]">
            <span className="text-[var(--color-fg)]">A week of content.</span>
            <br />
            <span className="text-brand-gradient">In 60 seconds.</span>
          </h2>

          <ul className="flex flex-col gap-3.5">
            {VALUE_PROPS.map((v) => (
              <li
                key={v}
                className="flex items-start gap-3 text-[15px] text-[var(--color-fg-secondary)]"
              >
                <Check />
                {v}
              </li>
            ))}
          </ul>

          {/* mini draft preview */}
          <div className="max-w-sm rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-elevated)]/70 p-4 backdrop-blur">
            <p className="mb-3 font-mono text-[10px] tracking-widest text-[var(--color-fg-muted)]">
              my.omnipost.io / agent
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {PLATFORMS.map((p, i) => (
                <div
                  key={p}
                  className={`rounded-[var(--radius-sm)] border bg-[var(--color-base)] p-2.5 ${
                    i === 0
                      ? "border-[var(--color-brand)]/60 shadow-[0_0_0_1px_rgba(255,61,139,0.25)]"
                      : "border-[var(--color-border)]"
                  }`}
                >
                  <p
                    className={`font-mono text-[9px] tracking-widest ${
                      i === 0 ? "text-[var(--color-brand)]" : "text-[var(--color-fg-secondary)]"
                    }`}
                  >
                    {p}
                  </p>
                  <div className="mt-2 space-y-1">
                    <span className="block h-1 w-full rounded bg-[var(--color-border)]" />
                    <span className="block h-1 w-3/5 rounded bg-[var(--color-border)]" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            {[11, 32, 45].map((n) => (
              <img
                key={n}
                src={`https://i.pravatar.cc/48?img=${n}`}
                alt=""
                width="28"
                height="28"
                className="size-7 rounded-full border-2 border-[#0a0712] object-cover"
              />
            ))}
          </div>
          <p className="text-sm text-[var(--color-fg-secondary)]">
            <span className="text-[var(--color-warning)]">★</span> 4.9/5 · loved by 10,000+
            operators
          </p>
        </div>
      </aside>
    </div>
  );
}
