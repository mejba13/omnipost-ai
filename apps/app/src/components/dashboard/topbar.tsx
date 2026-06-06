import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Plus, Sparkles } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { signOut } from "@/lib/auth-client";
import { NAV } from "./nav";

/** Resolve the topbar context (kicker + title) from the current route. */
function useContextLabel() {
  const pathname = usePathname();
  const match =
    NAV.find((n) => n.href !== "/" && pathname.startsWith(n.href)) ??
    NAV.find((n) => n.href === pathname);
  return match ?? { href: "/", label: "Agent", kicker: "Compose", icon: Sparkles };
}

export function Topbar({
  user,
  onMenu,
}: {
  user: { name?: string | null; email: string; image?: string | null };
  onMenu: () => void;
}) {
  const ctx = useContextLabel();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const credits = trpc.credits.balance.useQuery();
  const initials = (user.name?.trim()?.[0] ?? user.email[0] ?? "U").toUpperCase();

  async function doSignOut() {
    setMenuOpen(false);
    await signOut();
    router.push("/sign-in");
  }

  return (
    <header className="ds-topbar">
      <button type="button" className="ds-iconbtn lg:hidden" aria-label="Open menu" onClick={onMenu}>
        <Menu className="size-[18px]" aria-hidden="true" />
      </button>

      <div className="ds-topbar-context">
        <span className="kick">{ctx.kicker}</span>
        <span className="title">{ctx.label}</span>
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <Link
          href="/"
          className="hidden h-9 items-center gap-1.5 rounded-[var(--radius-pill)] bg-brand-gradient px-4 text-sm font-medium text-white shadow-[var(--shadow-glow)] transition-opacity hover:opacity-90 sm:inline-flex"
        >
          <Plus className="size-4" aria-hidden="true" />
          New post
        </Link>

        <Link href="/billing" className="app-credits" aria-label="Credit balance">
          <Sparkles className="size-3.5 text-[var(--color-brand)]" aria-hidden="true" />
          <span className="font-medium text-[var(--color-fg)]">{credits.data?.balance ?? "—"}</span>
          <span className="hidden text-[var(--color-fg-muted)] sm:inline">credits</span>
        </Link>

        <div className="relative">
          <button
            type="button"
            className="app-avatar"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label="Account menu"
            onClick={() => setMenuOpen((o) => !o)}
          >
            {user.image ? (
              <img src={user.image} alt="" className="h-full w-full object-cover" />
            ) : (
              initials
            )}
          </button>
          {menuOpen && (
            <>
              <button
                type="button"
                aria-hidden="true"
                tabIndex={-1}
                className="fixed inset-0 z-40 cursor-default"
                onClick={() => setMenuOpen(false)}
              />
              <div
                role="menu"
                className="app-pop absolute right-0 top-[calc(100%+10px)] z-50 w-60 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-elevated)] p-1.5 shadow-[var(--shadow-card)]"
              >
                <div className="px-3 py-2">
                  <p className="truncate text-sm font-medium text-[var(--color-fg)]">
                    {user.name ?? "Your account"}
                  </p>
                  <p className="truncate text-xs text-[var(--color-fg-muted)]">{user.email}</p>
                </div>
                <div className="my-1 h-px bg-[var(--color-border)]" />
                <Link
                  href="/settings"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center rounded-[var(--radius-sm)] px-3 py-2 text-sm text-[var(--color-fg-secondary)] transition-colors hover:bg-[var(--color-subtle)] hover:text-[var(--color-fg)]"
                >
                  Settings
                </Link>
                <button
                  type="button"
                  role="menuitem"
                  onClick={doSignOut}
                  className="flex w-full items-center rounded-[var(--radius-sm)] px-3 py-2 text-sm text-[var(--color-fg-secondary)] transition-colors hover:bg-[var(--color-subtle)] hover:text-[var(--color-danger)]"
                >
                  Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
