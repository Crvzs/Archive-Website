import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://crvzs.xyz",
  output: "static",
  integrations: [sitemap()],
  build: {
    assets: "_assets",
  },
});
