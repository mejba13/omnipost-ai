import type { ReactNode } from "react";
import { requireAdmin } from "@/lib/session";
import { AdminShell } from "@/components/admin-shell";

// Admin-gated shell — redirects non-admins; never statically prerendered.
export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({ children }: { children: ReactNode }) {
  const session = await requireAdmin();
  return <AdminShell email={session.user.email}>{children}</AdminShell>;
}
