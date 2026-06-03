import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Primary CTA with a gradient sheen on hover (PRD §13.6). Pill radius + brand
 * glow per §13.5. Reduced-motion users get a static button.
 */
export default function CtaButton({ href, children }: { href: string; children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.a
      href={href}
      whileHover={reduce ? undefined : { scale: 1.03 }}
      whileTap={reduce ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.12, ease: [0.22, 1, 0.36, 1] }}
      className="group relative inline-flex h-12 items-center overflow-hidden rounded-[var(--radius-pill)] bg-brand-gradient px-6 font-medium text-white shadow-[var(--shadow-glow)]"
    >
      <span className="relative z-10">{children}</span>
      {!reduce && (
        <motion.span
          aria-hidden="true"
          className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent"
          initial={false}
          whileHover={{ translateX: "100%" }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
        />
      )}
    </motion.a>
  );
}
