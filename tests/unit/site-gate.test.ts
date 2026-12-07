import { describe, expect, it, vi } from "vitest";
import { onRequest } from "../../functions/_middleware";

const credentials = {
  SITE_GATE_ENABLED: "true",
  SITE_GATE_USERNAME: "review",
  SITE_GATE_PASSWORD: "secret",
};

function basic(username: string, password: string): string {
  return `Basic ${btoa(`${username}:${password}`)}`;
}

function makeContext(
  headers: Record<string, string> = {},
  env: Record<string, string | undefined> = {},
) {
  const next = vi.fn(async () => new Response("ok", { status: 200 }));
  return {
    next,
    context: {
      request: new Request("https://hongyuanhills.com/images/hero.webp", {
        headers,
      }),
      env: { ...credentials, ...env },
      next,
    },
  };
}

describe("site gate middleware", () => {
  it("passes through when the gate is disabled", async () => {
    const { context, next } = makeContext(
      {},
      { SITE_GATE_ENABLED: "false" },
    );
    const response = await onRequest(context);
    expect(next).toHaveBeenCalledOnce();
    expect(response.status).toBe(200);
  });

  it("fails closed when credentials are not configured", async () => {
    const { context, next } = makeContext(
      {},
      { SITE_GATE_USERNAME: undefined, SITE_GATE_PASSWORD: undefined },
    );
    const response = await onRequest(context);
    expect(next).not.toHaveBeenCalled();
    expect(response.status).toBe(503);
  });

  it("challenges requests without an Authorization header", async () => {
    const { context, next } = makeContext();
    const response = await onRequest(context);
    expect(next).not.toHaveBeenCalled();
    expect(response.status).toBe(401);
    expect(response.headers.get("WWW-Authenticate")).toContain("Basic");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(response.headers.get("X-Robots-Tag")).toContain("noindex");
  });

  it("rejects a malformed Authorization header", async () => {
    const { context, next } = makeContext({ Authorization: "Basic !!!" });
    const response = await onRequest(context);
    expect(next).not.toHaveBeenCalled();
    expect(response.status).toBe(401);
  });

  it("rejects credentials without a separator", async () => {
    const { context, next } = makeContext({
      Authorization: `Basic ${btoa("nocolon")}`,
    });
    const response = await onRequest(context);
    expect(next).not.toHaveBeenCalled();
    expect(response.status).toBe(401);
  });

  it("rejects a wrong password", async () => {
    const { context, next } = makeContext({
      Authorization: basic("review", "wrong"),
    });
    const response = await onRequest(context);
    expect(next).not.toHaveBeenCalled();
    expect(response.status).toBe(401);
  });

  it("accepts UTF-8 credentials", async () => {
    const env = {
      SITE_GATE_USERNAME: "审阅",
      SITE_GATE_PASSWORD: "密码",
    };
    const bytes = new TextEncoder().encode("审阅:密码");
    const header = `Basic ${btoa(
      String.fromCharCode(...bytes),
    )}`;
    const { context, next } = makeContext({ Authorization: header }, env);
    const response = await onRequest(context);
    expect(next).toHaveBeenCalledOnce();
    expect(response.status).toBe(200);
  });

  it("rejects credentials containing malformed UTF-8", async () => {
    const env = {
      SITE_GATE_USERNAME: "\uFFFD",
      SITE_GATE_PASSWORD: "secret",
    };
    const header = `Basic ${btoa(`\x80:secret`)}`;
    const { context, next } = makeContext({ Authorization: header }, env);
    const response = await onRequest(context);
    expect(next).not.toHaveBeenCalled();
    expect(response.status).toBe(401);
  });

  it("passes through with the correct credentials", async () => {
    const { context, next } = makeContext({
      Authorization: basic("review", "secret"),
    });
    const response = await onRequest(context);
    expect(next).toHaveBeenCalledOnce();
    expect(response.status).toBe(200);
  });
});
