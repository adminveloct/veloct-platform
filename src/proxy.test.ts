// @vitest-environment node
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { describe, expect, it } from "vitest";
import nextConfig from "../next.config";
import { config } from "./proxy";

const matches = (url: string) =>
  unstable_doesMiddlewareMatch({ config, nextConfig, url });

describe("proxy matcher", () => {
  it("leaves /api to the route handlers so they can answer 401 JSON", () => {
    expect(matches("/api/roles")).toBe(false);
    expect(matches("/api/me/permissions")).toBe(false);
    expect(matches("/api/auth/get-session")).toBe(false);
  });

  it("skips public pages and guards the rest", () => {
    expect(matches("/login")).toBe(false);
    expect(matches("/lupa-password")).toBe(false);
    expect(matches("/")).toBe(true);
    expect(matches("/employees")).toBe(true);
  });
});
