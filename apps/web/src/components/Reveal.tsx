import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Staggered entrance reveal (PRD §13.6): hero easing + duration, triggered on
 * scroll-into-view. Honors prefers-reduced-motion (renders statically).
 */
export default function Reveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const reduce = useReducedMotion();
  if (reduce) return <div>{children}</div>;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </motion.div>
  );
}
