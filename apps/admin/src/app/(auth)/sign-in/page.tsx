"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input, Label } from "@omnipost/ui";
import { signIn } from "@/lib/auth-client";
import { Panel, ShieldIcon, ArrowRightIcon } from "@/components/ui";

export default function AdminSignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await signIn.email({ email, password });
    setLoading(false);
    if (res.error) setError(res.error.message ?? "Sign in failed.");
    else router.push("/");
  }

  return (
    <Panel>
      <form onSubmit={onSubmit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-2xl font-bold text-[var(--color-fg)]">Sign in</h1>
          <p className="text-sm text-[var(--color-fg-secondary)]">
            Restricted to accounts with the admin role.
          </p>
        </div>

        {error && (
          <p
            role="alert"
            className="flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-danger)]/40 bg-[var(--color-danger)]/10 px-3 py-2 text-sm text-[var(--color-danger)]"
          >
            <ShieldIcon className="size-4 shrink-0" />
            {error}
          </p>
        )}

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@omnipost.io"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <Button type="submit" className="mt-1 w-full justify-center gap-2" disabled={loading}>
          {loading ? "Signing in…" : "Sign in"}
          {!loading && <ArrowRightIcon className="size-4" />}
        </Button>
      </form>
    </Panel>
  );
}
