// @ts-check
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import base from "./base.js";

/**
 * ESLint config for React libraries (e.g. packages/ui).
 * @type {import("eslint").Linter.Config[]}
 */
export default [
  ...base,
  {
    files: ["**/*.{ts,tsx}"],
    plugins: { "react-hooks": reactHooks },
    languageOptions: {
      globals: { ...globals.browser },
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
    },
  },
];
