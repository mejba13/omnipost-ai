import { useState } from "react";
import { SIGN_UP_URL } from "../consts";

/** Pricing model (PRD §15). Annual ≈ 17% off (monthly-equivalent shown). */
interface Plan {
  name: string;
  monthly: number;
  accounts: string;
  credits: string;
  notes: string;
  popular?: boolean;
}

const PLANS: Plan[] = [
  {
    name: "Starter",
    monthly: 29,
    accounts: "20",
    credits: "1,250",
    notes: "API included · core features",
  },
  {
    name: "Creator",
    monthly: 97,
    accounts: "40",
    credits: "5,000",
    notes: "Faster processing · unlimited inspiration DB",
    popular: true,
  },
  {
    name: "Agency",
    monthly: 499,
    accounts: "Unlimited*",
    credits: "28,000",
    notes: "Dedicated processing + support",
  },
];

export default function PricingTable() {
  const [annual, setAnnual] = useState(false);
  const price = (m: number) => (annual ? Math.round(m * 0.83) : m);

  return (
    <div className="flex flex-col items-center gap-8">
      <div
        role="group"
        aria-label="Billing period"
        className="inline-flex items-center gap-1 rounded-[var(--radius-pill)] border border-[var(--color-border)] bg-[var(--color-elevated)] p-1"
      >
        <button
          type="button"
          aria-pressed={!annual}
          onClick={() => setAnnual(false)}
          className={`rounded-[var(--radius-pill)] px-4 py-1.5 text-sm ${!annual ? "bg-[var(--color-subtle)] text-[var(--color-fg)]" : "text-[var(--color-fg-secondary)]"}`}
        >
          Monthly
        </button>
        <button
          type="button"
          aria-pressed={annual}
          onClick={() => setAnnual(true)}
          className={`rounded-[var(--radius-pill)] px-4 py-1.5 text-sm ${annual ? "bg-[var(--color-subtle)] text-[var(--color-fg)]" : "text-[var(--color-fg-secondary)]"}`}
        >
          Annual <span className="text-[var(--color-success)]">−17%</span>
        </button>
      </div>

      <div className="grid w-full gap-6 md:grid-cols-3">
        {PLANS.map((plan) => (
          <div
            key={plan.name}
            className={`relative flex flex-col gap-5 rounded-[var(--radius-lg)] border bg-[var(--color-elevated)] p-6 ${
              plan.popular
                ? "border-[var(--color-brand)] shadow-[var(--shadow-glow)]"
                : "border-[var(--color-border)]"
            }`}
          >
            {plan.popular && (
              <span className="absolute -top-3 left-6 rounded-[var(--radius-pill)] bg-brand-gradient px-3 py-0.5 text-[11px] font-medium uppercase tracking-wide text-white">
                Popular
              </span>
            )}
            <h3 className="font-display text-xl font-semibold text-[var(--color-fg)]">
              {plan.name}
            </h3>
            <div className="flex items-baseline gap-1">
              <span className="font-display text-4xl font-bold text-[var(--color-fg)]">
                ${price(plan.monthly)}
              </span>
              <span className="text-sm text-[var(--color-fg-muted)]">/mo</span>
            </div>
            <ul className="flex flex-col gap-2 text-sm text-[var(--color-fg-secondary)]">
              <li>{plan.accounts} connected accounts</li>
              <li>{plan.credits} AI credits / mo</li>
              <li>{plan.notes}</li>
            </ul>
            <a
              href={SIGN_UP_URL}
              className={`mt-auto inline-flex h-11 items-center justify-center rounded-[var(--radius-pill)] px-5 text-sm font-medium ${
                plan.popular
                  ? "bg-brand-gradient text-white shadow-[var(--shadow-glow)]"
                  : "border border-[var(--color-border)] text-[var(--color-fg)] hover:bg-[var(--color-subtle)]"
              }`}
            >
              Start free week
            </a>
          </div>
        ))}
      </div>
      <p className="text-xs text-[var(--color-fg-muted)]">
        7-day free trial on every plan (all features except API). 1 credit ≈ 1 image.
      </p>
    </div>
  );
}
