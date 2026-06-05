"use client";
import { trpc } from "@/lib/trpc";
import {
  PageHeader,
  Reveal,
  StatCard,
  Panel,
  PanelHeader,
  UsersIcon,
  LayersIcon,
  ActivityIcon,
  ShieldIcon,
  SparkIcon,
  GaugeIcon,
} from "@/components/ui";

const KPIS = [
  { key: "users", label: "Total users", icon: UsersIcon, hint: "Registered accounts" },
  { key: "posts", label: "Posts created", icon: LayersIcon, hint: "Across all workspaces" },
  { key: "published", label: "Published targets", icon: ActivityIcon, hint: "Successful deliveries" },
  { key: "failed", label: "Failed targets", icon: ShieldIcon, hint: "Need attention" },
  { key: "activeSubscriptions", label: "Active subs", icon: SparkIcon, hint: "Paying customers" },
] as const;

export default function OverviewPage() {
  const q = trpc.admin.overview.useQuery();

  const published = q.data?.published ?? 0;
  const failed = q.data?.failed ?? 0;
  const total = published + failed;
  const successRate = q.data ? (total === 0 ? 100 : Math.round((published / total) * 100)) : null;

  return (
    <div className="flex flex-col gap-9">
      <PageHeader
        kicker="FR-13 · Platform"
        title="Overview"
        description="A live read on platform health — accounts, content throughput, and publish reliability across every connected channel."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {KPIS.map((k, i) => (
          <Reveal key={k.key} index={i + 1}>
            <StatCard
              index={String(i + 1).padStart(2, "0")}
              label={k.label}
              hint={k.hint}
              icon={<k.icon className="size-5" />}
              value={q.data ? q.data[k.key] : undefined}
            />
          </Reveal>
        ))}

        <Reveal index={6}>
          <Panel index="06" interactive className="flex h-full flex-col justify-between gap-5">
            <div className="flex items-center justify-between">
              <span className="grid size-10 place-items-center rounded-[var(--radius-md)] border border-[var(--hairline)] bg-[color-mix(in_srgb,var(--color-brand)_12%,transparent)] text-[var(--color-brand)]">
                <GaugeIcon className="size-5" />
              </span>
            </div>
            <div className="flex flex-col gap-3">
              <div className="flex items-end justify-between">
                <span className="font-display text-[2.6rem] font-bold leading-none tracking-tight text-brand-gradient">
                  {successRate === null ? "—" : `${successRate}%`}
                </span>
                <span className="font-mono text-[11px] text-[var(--color-fg-muted)]">
                  {total.toLocaleString()} targets
                </span>
              </div>
              <div
                className="h-2 overflow-hidden rounded-full bg-[var(--color-subtle)]"
                role="progressbar"
                aria-valuenow={successRate ?? 0}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Publish success rate"
              >
                <div
                  className="h-full rounded-full bg-brand-gradient transition-[width] duration-700 ease-[var(--ease-entrance)]"
                  style={{ width: `${successRate ?? 0}%` }}
                />
              </div>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-fg-secondary)]">
                Publish success rate
              </span>
            </div>
          </Panel>
        </Reveal>
      </div>

      <Reveal index={7}>
        <Panel>
          <PanelHeader
            icon={<SparkIcon className="size-[18px]" />}
            title="Operating target"
            description="Reliability is the moat — the publisher is engineered for ≥ 99% delivery (PRD §10.4)."
          />
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { label: "Reliability target", value: "≥ 99%" },
              { label: "Retry policy", value: "5× backoff" },
              { label: "Token storage", value: "Encrypted" },
            ].map((s) => (
              <div key={s.label} className="inset-panel flex flex-col gap-1 p-4">
                <span className="font-display text-xl font-semibold text-[var(--color-fg)]">
                  {s.value}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-fg-muted)]">
                  {s.label}
                </span>
              </div>
            ))}
          </div>
        </Panel>
      </Reveal>
    </div>
  );
}
