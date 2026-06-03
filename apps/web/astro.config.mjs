import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

// https://astro.build/config — static marketing site (PRD §10.2, CWV-first).
// React islands power the Framer Motion patterns (PRD §13.6).
export default defineConfig({
  site: "https://omnipost.io",
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
});
