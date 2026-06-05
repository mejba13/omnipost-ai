import type { ReactNode } from "react";
import { LogoMark, BrandGlow } from "@/components/ui";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center px-6 py-16">
      <BrandGlow opacity={0.5} />
      <div className="reveal w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <LogoMark className="h-11 w-11" />
          <span className="mt-4 font-mono text-base font-semibold tracking-[0.2em] text-[var(--color-fg)]">
            OMNIPOST
          </span>
          <span className="mt-1 font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--accent)]">
            admin console
          </span>
        </div>
        {children}
      </div>
    </main>
  );
}
