import { describe, expect, it, vi } from "vitest";
import worker from "../../worker/index";

const credentials = {
  SITE_GATE_ENABLED: "true",
  SITE_GATE_USERNAME: "review",
  SITE_GATE_PASSWORD: "secret",
};

function basic(username: string, password: string): string {
  return `Basic ${btoa(`${username}:${password}`)}`;
}

function makeEnv() {
  const fetch = vi.fn(async () => new Response("asset", { status: 200 }));
  return {
    fetch,
    env: { ASSETS: { fetch }, ...credentials },
  };
}

describe("worker routing", () => {
  it("gates assets before the asset binding", async () => {
    const { env, fetch } = makeEnv();
    const response = await worker.fetch(
      new Request("https://example.com/"),
      env,
    );
    expect(response.status).toBe(401);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("serves assets after authentication", async () => {
    const { env, fetch } = makeEnv();
    const response = await worker.fetch(
      new Request("https://example.com/images/hero.webp", {
        headers: { Authorization: basic("review", "secret") },
      }),
      env,
    );
    expect(response.status).toBe(200);
    expect(fetch).toHaveBeenCalledOnce();
  });

  it("rejects non-POST requests to the lead endpoint", async () => {
    const { env, fetch } = makeEnv();
    const response = await worker.fetch(
      new Request("https://example.com/api/lead", {
        headers: { Authorization: basic("review", "secret") },
      }),
      env,
    );
    expect(response.status).toBe(405);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("routes POST lead requests to the lead handler", async () => {
    const { env, fetch } = makeEnv();
    const response = await worker.fetch(
      new Request("https://example.com/api/lead", {
        method: "POST",
        headers: {
          Authorization: basic("review", "secret"),
          Origin: "https://example.com",
          "Content-Type": "application/json",
        },
        body: "{}",
      }),
      env,
    );
    expect(response.status).toBe(403);
    expect(fetch).not.toHaveBeenCalled();
  });
});
