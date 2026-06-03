// @ts-check
import react from "./react.js";

/**
 * ESLint config for Next.js apps. Next's own plugin is layered on top of the
 * shared React config via each app's flat config (eslint.config.js).
 * @type {import("eslint").Linter.Config[]}
 */
export default [
  ...react,
  {
    rules: {
      // Next pages may export non-component values (metadata, generateStaticParams...).
      "@typescript-eslint/no-empty-object-type": "off",
    },
  },
];
