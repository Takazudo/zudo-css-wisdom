# ZUDO_DEPS_PINS

Provenance for artifacts vendored or generated from first-party (takazudo/zudolab) upstreams.
Updated by /dev-bump-zudo-deps on every sync — keep `pinned:` accurate.

## create-zudo-doc scaffold

- repo: zudolab/zudo-doc
- what: generated doc-site scaffold, selectively customized and drift-gated
- files: pages/docs/[[...slug]].tsx, pages/index.tsx, pages/[locale]/docs/[[...slug]].tsx, public/favicon-16x16.png, public/favicon-32x32.png, public/favicon.ico, public/favicon.svg, scripts/check-links.js, scripts/setup-doc-skill.sh, src/styles/global.css, tsconfig.json
- source: packages/create-zudo-doc/templates/base/ -> repo root; packages/create-zudo-doc/templates/features/i18n/files/ -> repo root
- track: releases
- pinned: b0f0fb050e16a83dac27368819f80029cb735ed2 (v19.1.1; published create-zudo-doc@19.1.1 gitHead)
- updated: 2026-12-21
- notes: Published create-zudo-doc host templates are byte-identical between 17.0.1 and 19.1.1, so this sync only advanced the pin after confirming the tracked files still match or remain allowlisted. pages/index.tsx, src/styles/global.css, and scripts/check-links.js still match the published templates. Doc route stubs keep the 17 content-view shape (async paths, createChromeLoader, getDocPageStaticProps) and the generator DocHistoryBoundary binding, so they stay allowlisted. tsconfig stays allowlisted (package base, host declaration seam, relative history alias, project exclusions). setup-doc-skill.sh stays the specialized css-wisdom wirer: porcelain worktree lookup (#4705) was already applied, and the docs-ja symlink now follows the main worktree (#4702). The template's AUTHORING.md skill-text rewrite is not applied because this script does not emit that skill body. Preserve orange C favicons, custom logo, grouped bilingual labels, preview bindings, the Workers adapter, and omitted themePack (Graphite). All intentional template divergences are listed in .template-drift-allowlist. check:template-drift fetches the published tarball for the installed zudo-doc version.
