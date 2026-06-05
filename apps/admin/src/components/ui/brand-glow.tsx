/*
 * Decorative centered brand glow behind auth / status cards. Uses the shared
 * `--glow-pink` channel so it tracks the body wash instead of a literal rgba.
 */
export function BrandGlow({ opacity = 0.5 }: { opacity?: number }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute left-1/2 top-1/3 -z-10 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[120px]"
      style={{
        background: `radial-gradient(circle, rgba(var(--glow-pink), ${opacity}), transparent 70%)`,
      }}
    />
  );
}
