import {
  Sparkles,
  CalendarDays,
  Repeat2,
  LayoutTemplate,
  Plug,
  CreditCard,
  KeyRound,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  /** Short eyebrow shown in the topbar context block. */
  kicker: string;
  icon: LucideIcon;
}

/** Primary dashboard navigation — shared by the sidebar and the topbar context. */
export const NAV: NavItem[] = [
  { href: "/", label: "Agent", kicker: "Compose", icon: Sparkles },
  { href: "/calendar", label: "Calendar", kicker: "Schedule", icon: CalendarDays },
  { href: "/repurpose", label: "Repurpose", kicker: "Recycle", icon: Repeat2 },
  { href: "/templates", label: "Templates", kicker: "Library", icon: LayoutTemplate },
  { href: "/accounts", label: "Accounts", kicker: "Channels", icon: Plug },
  { href: "/billing", label: "Billing", kicker: "Credits", icon: CreditCard },
  { href: "/api-keys", label: "API Keys", kicker: "Developers", icon: KeyRound },
  { href: "/settings", label: "Settings", kicker: "Profile", icon: Settings },
];
