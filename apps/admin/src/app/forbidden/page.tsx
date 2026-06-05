import { SignOutButton } from "@/components/sign-out-button";
import { Panel, LogoMark, ShieldIcon, BrandGlow } from "@/components/ui";

export default function ForbiddenPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center px-6 py-16">
      <BrandGlow opacity={0.45} />
      <Panel className="reveal w-full max-w-md text-center">
        <div className="mb-5 flex flex-col items-center gap-4">
          <LogoMark className="h-10 w-10" />
          <span className="grid size-12 place-items-center rounded-full border border-[var(--color-warning)]/40 bg-[var(--color-warning)]/10 text-[var(--color-warning)]">
            <ShieldIcon className="size-6" />
          </span>
        </div>
        <h1 className="font-display text-2xl font-bold text-[var(--color-fg)]">
          Admin access required
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[var(--color-fg-secondary)]">
          Your account doesn’t have the{" "}
          <code className="rounded bg-[var(--color-subtle)] px-1.5 py-0.5 font-mono text-xs text-[var(--color-fg)]">
            admin
          </code>{" "}
          role. Ask an administrator to grant access, then sign in again.
        </p>
        <div className="mt-6 flex justify-center">
          <div className="w-full max-w-[200px]">
            <SignOutButton />
          </div>
        </div>
      </Panel>
    </main>
  );
}
