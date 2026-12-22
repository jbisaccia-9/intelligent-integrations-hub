import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Stand-in for the real TanStack server entry, so each test controls its response.
const upstream = vi.hoisted(() => ({ fetch: vi.fn() }));
vi.mock("@tanstack/react-start/server-entry", () => ({ default: upstream }));

import server from "../src/server";

const get = () => server.fetch(new Request("https://example.test/"), {}, {});
const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

describe("server error wrapper", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
    upstream.fetch.mockReset();
  });

  it("passes a healthy response through untouched", async () => {
    const ok = new Response("hello");
    upstream.fetch.mockResolvedValue(ok);
    expect(await get()).toBe(ok);
  });

  it("shows the error page, without the error text, when the handler throws", async () => {
    upstream.fetch.mockRejectedValue(new Error("internal detail"));
    const res = await get();
    const body = await res.text();
    expect(res.status).toBe(500);
    expect(res.headers.get("content-type")).toContain("text/html");
    expect(body).toContain("This page didn't load");
    expect(body).not.toContain("internal detail");
  });

  it("replaces the framework's swallowed-error JSON with the error page", async () => {
    upstream.fetch.mockResolvedValue(
      json({ unhandled: true, message: "HTTPError", status: 500 }, 500),
    );
    expect(await (await get()).text()).toContain("This page didn't load");
  });

  it("leaves other JSON errors alone", async () => {
    const deliberate = json({ message: "Out of stock", code: 7 }, 503);
    upstream.fetch.mockResolvedValue(deliberate);
    expect(await get()).toBe(deliberate);
  });
});
