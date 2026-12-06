import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://crvzs.xyz",
  output: "static",
  integrations: [sitemap()],
  security: {
    csp: {
      // Astro hashes <style> blocks and bundled scripts. The site legitimately
      // uses inline style attributes for per-item accents and pointer positions;
      // allow only those, not unhashed <style> or <script> elements.
      styleDirective: {
        resources: [{ resource: "'unsafe-inline'", kind: "attribute" }],
      },
      directives: [
        "base-uri 'none'",
        "form-action 'none'",
        "object-src 'none'",
        "img-src 'self'",
        "font-src 'self'",
        "media-src 'self'",
        "connect-src 'self'",
      ],
    },
  },
  build: {
    assets: "_assets",
  },
});
