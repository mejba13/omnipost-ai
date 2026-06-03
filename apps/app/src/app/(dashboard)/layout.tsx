import type { ReactNode } from "react";
import { getSession } from "@/lib/session";
import { AppHeader } from "@/components/app-header";
import { AppFooter } from "@/components/app-footer";
import "./app-shell.css";

// Session-dependent shell — never statically prerendered.
export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  const user = {
    name: session?.user.name ?? null,
    email: session?.user.email ?? "",
    image: session?.user.image ?? null,
  };

  return (
    <div className="app-shell">
      <AppHeader user={user} />
      <main className="flex-1">{children}</main>
      <AppFooter />
    </div>
  );
}
