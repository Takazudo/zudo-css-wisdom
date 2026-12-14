// Locked manifest (#2653 Decision 4): a SELF-CONTAINED doc-route stub retained
// for explicit host route ownership. zfb also serves package-injected dynamic
// routes in dev. This stub reconstructs the doc route from scratch using ONLY the
// sanctioned package entrypoints — no `pages/lib`, no `@/config`:
//   1. the `virtual:zudo-doc-route-context` virtual module (serializable
//      settings/translations/tagVocabulary/colorSchemes payload),
//   2. `@takazudo/zudo-doc/route-context` (`getDocPageStaticProps`),
//   3. `@takazudo/zudo-doc/chrome` (`createChromeLoader`, which builds the
//      route context and chrome for each content revision of `ctx.content`), and
//   4. `virtual:zudo-doc-chrome-bindings` (the host-callables channel).
// The bindings import is unconditional: the routes plugin supplies an empty
// object when `chromeBindingsModule` is unset, while configured projects get
// their MDX/chrome bindings without editing this stub.
// Makes `/docs/getting-started/` return 200 in BOTH `zfb dev` and `zfb build`.
// The route-injection build test covers the corresponding package-owned route;
// this kept file remains the explicit host-owned seam.
//
// docHistory note: when the docHistory feature is selected, the generator
// patches this file to statically import DocHistoryBoundary as DocHistory from
// "@takazudo/zudo-doc/doc-history-area" and merge it over chromeBindings in
// createChromeLoader's hostBindings (second) argument —
// DocHistory's chrome-derive default is a no-op stub (unlike
// DesignTokenPanelBootstrap server boundary, which the package auto-defaults), so without
// that patch the doc-history button never hydrates on this route.

import type { PageContext, PathsContext, StaticPropsContext } from "@takazudo/zfb/content";
import type { JSX } from "@takazudo/zfb/zudo-react/jsx-runtime";
import { routeContext } from "virtual:zudo-doc-route-context";
import {
  getDocPageStaticProps,
  type RouteContextPayload,
} from "@takazudo/zudo-doc/route-context";
import { createChromeLoader } from "@takazudo/zudo-doc/chrome";
import { DocHistoryBoundary as DocHistory } from "@takazudo/zudo-doc/doc-history-area";
import { defineChromeBindings } from "@takazudo/zudo-doc/chrome-bindings";
import { chromeBindings } from "virtual:zudo-doc-chrome-bindings";
import type { DocPageBaseProps, DocRouteProps } from "@takazudo/zudo-doc/doc-page-props";

const payload = routeContext as unknown as RouteContextPayload;
const { settings } = payload;
const loadPage = createChromeLoader(payload, {
  ...chromeBindings,
  ...defineChromeBindings({ DocHistory }),
});

export const frontmatter = { title: "Docs" };

export async function paths({
  content,
}: PathsContext): Promise<Array<{ params: { slug: string[] }; props: DocRouteProps }>> {
  const { routeCtx } = await loadPage(content);
  const locale = routeCtx.defaultLocale;
  const source = routeCtx.resolveNavSource(locale, undefined);
  return routeCtx.buildDocRouteEntries({
    source,
    locale,
    routeSig: `docs;${locale}`,
  }).map((item) => ({
    params: { slug: item.slugParams },
    props: item.props as DocRouteProps,
  }));
}

export const getStaticProps = (ctx: StaticPropsContext) => getDocPageStaticProps(ctx, settings);

type PageArgs = DocPageBaseProps & { params: { slug: string[] } };

export default async function DocsPage(
  props: PageArgs,
  { content }: PageContext,
): Promise<JSX.Element> {
  const { routeCtx, chrome } = await loadPage(content);
  return chrome.renderDocPage(props, {
    locale: routeCtx.defaultLocale,
    docHistoryContentDir: routeCtx.settings.docsDir,
  });
}
