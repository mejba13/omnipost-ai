"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { PasswordInput } from "@/components/auth/password-input";

/** Request a reset link (no token) or set a new password (token in query). */
function ResetPasswordFlow() {
  const router = useRouter();
  const token = useSearchParams().get("token");
  const [value, setValue] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    if (token) {
      const res = await authClient.resetPassword({ newPassword: value, token });
      setLoading(false);
      if (res.error) setError(res.error.message ?? "Reset failed.");
      else router.push("/sign-in");
    } else {
      const res = await authClient.requestPasswordReset({
        email: value,
        redirectTo: "/reset-password",
      });
      setLoading(false);
      if (res.error) setError(res.error.message ?? "Request failed.");
      else setMessage("If that email exists, a reset link is on its way.");
    }
  }

  return (
    <div className="auth-rise flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--color-fg)]">
          {token ? "Set a new password" : "Reset your password"}
        </h1>
        <p className="text-sm text-[var(--color-fg-secondary)]">
          {token
            ? "Choose a new password for your account."
            : "We'll email you a secure link to reset it."}
        </p>
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        {error && (
          <p
            role="alert"
            className="rounded-[var(--radius-md)] border border-[var(--color-danger)]/40 bg-[var(--color-danger)]/10 px-3.5 py-2.5 text-sm text-[var(--color-danger)]"
          >
            {error}
          </p>
        )}
        {message && (
          <p className="rounded-[var(--radius-md)] border border-[var(--color-success)]/40 bg-[var(--color-success)]/10 px-3.5 py-2.5 text-sm text-[var(--color-success)]">
            {message}
          </p>
        )}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="reset" className="auth-label">
            {token ? "New password" : "Email"}
          </label>
          {token ? (
            <PasswordInput
              id="reset"
              value={value}
              onChange={setValue}
              autoComplete="new-password"
              minLength={8}
              required
            />
          ) : (
            <input
              id="reset"
              type="email"
              className="auth-input"
              autoComplete="email"
              placeholder="you@company.com"
              required
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          )}
        </div>
        <button type="submit" className="auth-btn mt-1" disabled={loading}>
          {loading ? "Working…" : token ? "Update password" : "Send reset link"}
        </button>
      </form>

      <p className="text-center text-sm text-[var(--color-fg-secondary)]">
        <Link href="/sign-in" className="font-medium text-[var(--color-brand)] hover:underline">
          ← Back to sign in
        </Link>
      </p>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordFlow />
    </Suspense>
  );
}
