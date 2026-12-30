import { defineConfig } from "cf/config";

// This release intentionally has no server entrypoint, credentials or resource bindings.
export default defineConfig({
  worker: {
    name: "blossom-storefront",
    compatibilityDate: "2026-12-01",
    workersDev: true,
    previewUrls: false,
    assets: { htmlHandling: "drop-trailing-slash", notFoundHandling: "404-page" },
  },
});
