import { defineConfig, fontProviders } from "astro/config";

import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://www.vulcanis.com.ar",
  build: {
    inlineStylesheets: "always",
  },
  redirects: {
    "/about": "/#sobre-mi",
  },
  fonts: [
    {
      provider: fontProviders.google(),
      name: "Familjen Grotesk",
      cssVariable: "--font-body",
      weights: ["400 600"],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["sans-serif"],
    },
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
