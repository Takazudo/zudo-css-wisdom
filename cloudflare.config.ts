// zfb 9 adapter preview reads this file and serves packaged Build Output
// from .cloudflare/output/v1/. It does not read wrangler.toml and it does
// not run `wrangler dev`.
//
// CI still deploys with wrangler.toml (`wrangler deploy` / `versions upload`).
// Keep the worker name, compatibility date, assets, custom domain,
// workers_dev, and preview_urls aligned in both files. siteUrl in
// zfb.config.ts must use the same host.
import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./dist/_worker.js" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "zudo-css-wisdom",
    entrypoint,
    compatibilityDate: "2024-12-01",
    compatibilityFlags: ["nodejs_compat"],
    env: { ASSETS: bindings.assets() },
    assets: { notFoundHandling: "404-page", runWorkerFirst: false },
    workersDev: true,
    previewUrls: true,
    domains: ["zudo-css-wisdom.takazudomodular.com"],
  },
});
