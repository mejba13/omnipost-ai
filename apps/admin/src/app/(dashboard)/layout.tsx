import type { ReactNode } from "react";
import { requireAdmin } from "@/lib/session";
import { AdminNav } from "@/components/admin-nav";
import { SignOutButton } from "@/components/sign-out-button";

// Admin-gated shell — redirects non-admins; never statically prerendered.
export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({ children }: { children: ReactNode }) {
  const session = await requireAdmin();

  return (
    <div className="flex min-h-screen">
      <aside className="flex w-60 shrink-0 flex-col gap-6 border-r border-[var(--color-border)] bg-[var(--color-elevated)] p-5">
        <div>
          <span className="font-display text-lg font-bold text-[var(--color-fg)]">OmniPost</span>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--color-fg-muted)]">
            admin
          </p>
        </div>
        <AdminNav />
        <div className="mt-auto flex flex-col gap-3">
          <p className="truncate text-xs text-[var(--color-fg-muted)]">{session.user.email}</p>
          <SignOutButton />
        </div>
      </aside>
      <div className="flex-1 overflow-y-auto">{children}</div>
    </div>
  );
}
