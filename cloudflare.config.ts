import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./dist/_worker.js" with { type: "cf-worker" };

// zfb 9 adapter preview and deploy read this file instead of wrangler.toml.
// Converted from the previous Wrangler config (name, compatibility date,
// nodejs_compat, ASSETS binding, 404-page, workers.dev, preview URLs, and the
// production custom domain).
//
// workersDev enables the public *.workers.dev subdomain. Preview-alias URLs
// only route when it is on; with it off, Cloudflare still prints the alias at
// upload time and the edge then rejects it with error 1042. previewUrls is
// the matching flag for version-preview hostnames (`cf workers versions
// create --preview-alias`). Production is also served on the custom domain
// below. Enabling workers.dev exposes the public docs on workers.dev as well.
export default defineConfig(({ mode }) => ({
  worker: {
    name: "zudo-css-wisdom",
    entrypoint,
    compatibilityDate: "2024-12-01",
    compatibilityFlags: ["nodejs_compat"],
    workersDev: true,
    previewUrls: true,
    env: { ASSETS: bindings.assets() },
    assets: { notFoundHandling: "404-page", runWorkerFirst: false },
    domains: mode === "production" ? ["zudo-css-wisdom.takazudomodular.com"] : [],
  },
}));
