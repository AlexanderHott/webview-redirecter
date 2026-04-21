// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  vite: {
    plugins: [tailwindcss()]
  },
  fonts: [{
    provider: fontProviders.fontsource(),
    name: "Inter",
    cssVariable: "--font-inter",
  }],
  i18n: {
    locales: ["en", "fr", "de", "nl"],
    defaultLocale: "en",
    routing: {
        prefixDefaultLocale: false
    }
  }
});