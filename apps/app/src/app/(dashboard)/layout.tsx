import type { ReactNode } from "react";
import { getSession } from "@/lib/session";
import { AppShell } from "@/components/dashboard/app-shell";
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

  return <AppShell user={user}>{children}</AppShell>;
}
