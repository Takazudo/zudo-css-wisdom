#!/usr/bin/env node
// scripts/check-wrangler-pin.mjs
//
// Drift guard for the wrangler pin.
//
// zfb 4.x–8.x gated `zfb preview` on an exact EXPECTED_WRANGLER_VERSION
// embedded in the platform binary (next.36 / 4.6.0 expected 4.85.0). zfb 9
// removed that gate and `ZFB_SKIP_WRANGLER_VERSION_CHECK`: adapter preview
// serves packaged Build Output and does not run `wrangler dev`. The source
// constant can still say 4.85.0 for internal fixtures without appearing in
// the published binary.
//
// Two checks, in order:
//   1. If the binary still embeds the old gate string, the installed wrangler
//      must equal it (the historical exact-match contract).
//   2. Otherwise, require the package.json pin to be an exact version and to
//      match the installed wrangler. CI deploys with
//      `npx wrangler@${devDependencies.wrangler}` and never asks zfb.
//
// Needs node_modules. If the platform binary cannot be located, warn and
// pass — an unsupported OS is not a pin drift.

import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = resolve(__dirname, "..");

// os-cpu key -> zfb platform package (mirrors @takazudo/zfb/bin/zfb.mjs).
const ZFB_PLATFORM_PACKAGES = {
  "darwin-arm64": "@takazudo/zfb-darwin-arm64",
  "darwin-x64": "@takazudo/zfb-darwin-x64",
  "linux-arm64": "@takazudo/zfb-linux-arm64-gnu",
  "linux-x64": "@takazudo/zfb-linux-x64-gnu",
  "win32-x64": "@takazudo/zfb-win32-x64-msvc",
};

function stripRange(version) {
  return version ? version.replace(/^[\^~]/, "") : version;
}

function warnSkip(message) {
  console.warn(`⚠ wrangler pin check skipped — ${message}`);
  console.warn("  (cannot determine zfb's expected wrangler version; not blocking)");
  return 0;
}

function fail(lines) {
  console.error("");
  console.error("wrangler pin check FAILED.");
  console.error("");
  for (const l of lines) console.error(l);
  console.error("");
  return 1;
}

// Locate the active zfb platform binary the same way zfb.mjs does.
// The platform binary is an OPTIONAL dependency of @takazudo/zfb, so under
// pnpm it lives in zfb's own dependency context (.pnpm), not the top-level
// node_modules. Resolve it through a require anchored at the zfb package —
// the same anchoring zfb.mjs gets from `createRequire(import.meta.url)`.
function resolveZfbBinary() {
  const key = `${process.platform}-${process.arch}`;
  const pkg = ZFB_PLATFORM_PACKAGES[key];
  if (!pkg) return { skip: `unsupported platform ${key}` };
  let binPath;
  try {
    const zfbPkgJsonPath = require.resolve("@takazudo/zfb/package.json", { paths: [ROOT_DIR] });
    const zfbRequire = createRequire(zfbPkgJsonPath);
    const pkgJsonPath = zfbRequire.resolve(`${pkg}/package.json`);
    const pkgDir = pkgJsonPath.replace(/[\\/]package\.json$/, "");
    const binName = process.platform === "win32" ? "zfb.exe" : "zfb";
    binPath = join(pkgDir, binName);
  } catch {
    return { skip: `zfb platform binary ${pkg} not installed` };
  }
  if (!existsSync(binPath)) return { skip: `zfb platform binary ${pkg} not installed` };
  return { binPath };
}

// zfb embeds EXPECTED_WRANGLER_VERSION as a literal in its binary. In the
// compiled rodata the version sits adjacent to the gate's error strings:
//   ...installed in this project<VERSION>invalid adapter in zfb.config.json
// Anchor on that to extract it. Best-effort: returns null if the layout shifts.
function extractExpectedWrangler(binPath) {
  const blob = readFileSync(binPath).toString("latin1");
  const anchored =
    blob.match(/installed in this project(\d+\.\d+\.\d+)invalid adapter/) ??
    blob.match(/(\d+\.\d+\.\d+)invalid adapter in zfb\.config\.json/);
  return anchored ? anchored[1] : null;
}

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, "utf-8"));
  } catch {
    return null;
  }
}

function installedWranglerVersion() {
  return readJson(resolve(ROOT_DIR, "node_modules/wrangler/package.json"))?.version;
}

function declaredWranglerPin(rootPkg) {
  return rootPkg.devDependencies?.wrangler ?? rootPkg.dependencies?.wrangler;
}

// CI reads the package.json pin and runs `npx wrangler@<pin>`. The pin has
// to be exact, and the install has to match it, whether or not zfb still
// gates preview.
function checkDeclaredPin(rootPkg, linesBefore) {
  const declaredPin = declaredWranglerPin(rootPkg);
  const installed = installedWranglerVersion();
  if (!declaredPin || !EXACT_VERSION_RE.test(declaredPin)) {
    return fail([
      ...linesBefore,
      `package.json wrangler pin is \`${declaredPin ?? "(none)"}\`.`,
      "CI deploys with `npx wrangler@<that pin>`, so the pin must be an exact version.",
      "",
      "Fix: set devDependencies.wrangler to an exact version and reinstall:",
      "  pnpm add -D --save-exact wrangler@<version>",
    ]);
  }
  if (!installed) {
    return fail([
      ...linesBefore,
      `package.json pins wrangler \`${declaredPin}\`, but it is not installed.`,
      "",
      "Fix: reinstall:",
      `  pnpm add -D --save-exact wrangler@${declaredPin}`,
    ]);
  }
  if (installed !== declaredPin) {
    return fail([
      ...linesBefore,
      `package.json pins wrangler \`${declaredPin}\`, but the installed version is \`${installed}\`.`,
      "",
      "Fix: reinstall the pinned version:",
      `  pnpm add -D --save-exact wrangler@${declaredPin}`,
    ]);
  }
  return { installed };
}

const EXACT_VERSION_RE = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?(\+[0-9A-Za-z.-]+)?$/;

function main() {
  const rootPkg = readJson(resolve(ROOT_DIR, "package.json")) ?? {};
  const declaredPin = declaredWranglerPin(rootPkg);

  const zfbVersion = readJson(
    require.resolve("@takazudo/zfb/package.json", { paths: [ROOT_DIR] }),
  )?.version;

  const { binPath, skip } = resolveZfbBinary();
  if (skip) return warnSkip(skip);

  const expected = extractExpectedWrangler(binPath);
  if (expected) {
    const installedWrangler = installedWranglerVersion();
    if (!installedWrangler) {
      return fail([
        `zfb ${zfbVersion ?? "(unknown)"} requires wrangler \`${expected}\` for \`zfb preview\`,`,
        "but no `wrangler` is installed in this project.",
        "",
        "Fix: add it as an exact devDependency and reinstall:",
        `  pnpm add -D --save-exact wrangler@${expected}`,
      ]);
    }
    if (installedWrangler !== expected || declaredPin !== expected) {
      return fail([
        `zfb ${zfbVersion ?? "(unknown)"} expects wrangler \`${expected}\`,`,
        `but the installed wrangler is \`${installedWrangler}\` (package.json pin: \`${declaredPin ?? "(none)"}\`).`,
        "",
        "zfb's preview gate is an exact-match check, so local preview is currently broken.",
        `Fix: pin the wrangler devDependency to \`${expected}\` (exact) and reinstall:`,
        `  pnpm add -D --save-exact wrangler@${expected}`,
      ]);
    }
    console.log(
      `OK — wrangler pin in lockstep: installed \`${installedWrangler}\` matches the version zfb ${zfbVersion ?? "(unknown)"} expects.`,
    );
    return 0;
  }

  const ciPin = checkDeclaredPin(rootPkg, [
    `zfb ${zfbVersion ?? "(unknown)"} does not embed a wrangler preview gate.`,
    "Adapter preview serves packaged Build Output (cloudflare.config.ts).",
    "The package.json pin is still the version CI deploys with.",
    "",
  ]);
  if (typeof ciPin === "number") return ciPin;
  console.log(
    `OK — zfb ${zfbVersion ?? "(unknown)"} has no wrangler preview gate. Installed wrangler \`${ciPin.installed}\` matches the CI deploy pin.`,
  );
  return 0;
}

process.exit(main());
