// Host chrome bindings, consumed by the package-injected + host doc routes via
// the `virtual:zudo-doc-chrome-bindings` module (wired by `chromeBindingsModule`
// in zfb.config.ts). Only the two site-custom demo components need registering;
// admonitions, CodeGroup, nav, math, etc. are all package defaults.
import { defineChromeBindings } from "@takazudo/zudo-doc/chrome-bindings";
import CssPreview from "./components/css-preview/css-preview";
import TailwindPreview from "./components/tailwind-preview/tailwind-preview";

export const chromeBindings = defineChromeBindings({
  // Keep the generated tree for each header section and stop Broaden at its root.
  sidebarsConfig: {
    "overview": { items: [], scopeRoot: "configured" },
    "flexbox-and-grid": { items: [], scopeRoot: "configured" },
    "positioning": { items: [], scopeRoot: "configured" },
    "sizing": { items: [], scopeRoot: "configured" },
    "media": { items: [], scopeRoot: "configured" },
    "document-layout": { items: [], scopeRoot: "configured" },
    "font-sizing": { items: [], scopeRoot: "configured" },
    "fonts": { items: [], scopeRoot: "configured" },
    "text-control": { items: [], scopeRoot: "configured" },
    "color": { items: [], scopeRoot: "configured" },
    "effects": { items: [], scopeRoot: "configured" },
    "shadows-and-borders": { items: [], scopeRoot: "configured" },
    "responsive": { items: [], scopeRoot: "configured" },
    "states-and-transitions": { items: [], scopeRoot: "configured" },
    "selectors": { items: [], scopeRoot: "configured" },
    "scroll": { items: [], scopeRoot: "configured" },
    "accessibility": { items: [], scopeRoot: "configured" },
    "architecture": { items: [], scopeRoot: "configured" },
    "design-tokens": { items: [], scopeRoot: "configured" },
    "custom-properties": { items: [], scopeRoot: "configured" },
    "design-principles": { items: [], scopeRoot: "configured" },
    "claude": { items: [], scopeRoot: "configured" },
  },
  mdxExtras: {
    CssPreview,
    TailwindPreview,
  },
});
