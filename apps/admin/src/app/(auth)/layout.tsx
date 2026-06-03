import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-16">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <span className="font-display text-2xl font-bold text-[var(--color-fg)]">
            OmniPost Admin
          </span>
          <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--color-fg-muted)]">
            internal
          </p>
        </div>
        {children}
      </div>
    </main>
  );
}
