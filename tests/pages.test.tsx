import { createMemoryHistory, createRouter, RouterProvider } from "@tanstack/react-router";
import { QueryClient } from "@tanstack/react-query";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { routeTree } from "../src/routeTree.gen";
import { Route as sitemapRoute } from "../src/routes/sitemap[.]xml";

const SITE = "https://getaiintegrations.com";
const PAGES = ["/", "/projects", "/about", "/contact", "/privacy", "/terms"];

async function open(path: string) {
  const router = createRouter({
    routeTree,
    context: { queryClient: new QueryClient() },
    history: createMemoryHistory({ initialEntries: [path] }),
    isServer: true,
  });
  await router.load();
  return router;
}

describe.each(PAGES)("page %s", (path) => {
  it("renders on the server with one main heading", async () => {
    const html = renderToString(<RouterProvider router={await open(path)} />);
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
  });

  it("has its own title, a description and the right canonical address", async () => {
    const match = (await open(path)).state.matches.at(-1)!;
    const meta = (match.meta ?? []) as Array<Record<string, string>>;
    expect(meta.find((m) => m?.title)?.title).toMatch(/Joseph Bisaccia|Intelligent Integrations/);
    expect(meta.find((m) => m?.name === "description")?.content.length).toBeGreaterThan(40);
    const links = (match.links ?? []) as Array<{ rel: string; href: string }>;
    expect(links.find((l) => l.rel === "canonical")?.href).toBe(SITE + path);
  });
});

describe("site-wide", () => {
  it("lists every public page in the sitemap, and nothing else", async () => {
    // `server.handlers` is added by TanStack Start and isn't in the router's own types.
    const options = sitemapRoute.options as unknown as {
      server: { handlers: { GET: () => Promise<Response> } };
    };
    const res = await options.server.handlers.GET();
    const listed = [...(await res.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
    expect(res.headers.get("content-type")).toBe("application/xml");
    expect(listed.sort()).toEqual(PAGES.map((p) => SITE + p).sort());
  });

  it("never reuses a page title", async () => {
    const titles = await Promise.all(
      PAGES.map(async (path) => {
        const meta = ((await open(path)).state.matches.at(-1)!.meta ?? []) as Array<{
          title?: string;
        }>;
        return meta.find((m) => m?.title)?.title;
      }),
    );
    expect(new Set(titles).size).toBe(PAGES.length);
  });

  it("opens external links safely", async () => {
    const html = renderToString(<RouterProvider router={await open("/projects")} />);
    const newTab = html.match(/<a [^>]*target="_blank"[^>]*>/g) ?? [];
    expect(newTab.length).toBeGreaterThan(0);
    for (const link of newTab) expect(link).toMatch(/rel="[^"]*(noopener|noreferrer)/);
  });
});
