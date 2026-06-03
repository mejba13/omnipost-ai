"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signUp } from "@/lib/auth-client";
import { SocialButtons } from "@/components/auth/social-buttons";
import { PasswordInput } from "@/components/auth/password-input";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await signUp.email({ name, email, password });
    setLoading(false);
    if (res.error) setError(res.error.message ?? "Sign up failed.");
    else router.push("/");
  }

  return (
    <div className="auth-rise flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--color-fg)]">
          Create your account
        </h1>
        <p className="text-sm text-[var(--color-fg-secondary)]">
          Start your free week — a topic is all you need.
        </p>
      </div>

      <SocialButtons redirect="/" />

      <div className="auth-divider">or sign up with email</div>

      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        {error && (
          <p
            role="alert"
            className="rounded-[var(--radius-md)] border border-[var(--color-danger)]/40 bg-[var(--color-danger)]/10 px-3.5 py-2.5 text-sm text-[var(--color-danger)]"
          >
            {error}
          </p>
        )}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="name" className="auth-label">
            Name
          </label>
          <input
            id="name"
            className="auth-input"
            autoComplete="name"
            placeholder="Maya Rodriguez"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className="auth-label">
            Email
          </label>
          <input
            id="email"
            type="email"
            className="auth-input"
            autoComplete="email"
            placeholder="you@company.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="password" className="auth-label">
            Password
          </label>
          <PasswordInput
            id="password"
            value={password}
            onChange={setPassword}
            autoComplete="new-password"
            minLength={8}
            required
          />
          <p className="text-xs text-[var(--color-fg-muted)]">At least 8 characters.</p>
        </div>
        <button type="submit" className="auth-btn mt-1" disabled={loading}>
          {loading ? "Creating…" : "Create account"}
        </button>
      </form>

      <p className="text-center text-sm text-[var(--color-fg-secondary)]">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-medium text-[var(--color-brand)] hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
