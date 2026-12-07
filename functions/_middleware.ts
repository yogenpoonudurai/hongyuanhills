type Env = {
  SITE_GATE_ENABLED?: string;
  SITE_GATE_USERNAME?: string;
  SITE_GATE_PASSWORD?: string;
};

type Context = {
  request: Request;
  env: Env;
  next: () => Promise<Response>;
};

const REALM = 'Basic realm="Hong Yuan Hills review", charset="UTF-8"';

function gateResponse(
  status: number,
  body: string,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(body, {
    status,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
      ...extraHeaders,
    },
  });
}

function challenge(): Response {
  return gateResponse(401, "Authentication required.", {
    "WWW-Authenticate": REALM,
  });
}

async function digest(value: string): Promise<Uint8Array> {
  const bytes = new TextEncoder().encode(value);
  return new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
}

async function safeEqual(a: string, b: string): Promise<boolean> {
  const [left, right] = await Promise.all([digest(a), digest(b)]);
  let difference = 0;
  for (let i = 0; i < left.length; i += 1) {
    difference |= left[i] ^ right[i];
  }
  return difference === 0;
}

export async function onRequest({
  request,
  env,
  next,
}: Context): Promise<Response> {
  if (env.SITE_GATE_ENABLED === "false") {
    return next();
  }

  const username = env.SITE_GATE_USERNAME?.trim();
  const password = env.SITE_GATE_PASSWORD;
  if (!username || !password) {
    return gateResponse(
      503,
      "Review gate is enabled but SITE_GATE_USERNAME and SITE_GATE_PASSWORD are not configured.",
    );
  }

  const header = request.headers.get("Authorization");
  if (!header?.startsWith("Basic ")) {
    return challenge();
  }

  let decoded: string;
  try {
    const raw = atob(header.slice("Basic ".length).trim());
    decoded = new TextDecoder("utf-8", { fatal: true }).decode(
      Uint8Array.from(raw, (char) => char.charCodeAt(0)),
    );
  } catch {
    return challenge();
  }

  const separator = decoded.indexOf(":");
  if (separator < 0) {
    return challenge();
  }

  const [usernameOk, passwordOk] = await Promise.all([
    safeEqual(decoded.slice(0, separator), username),
    safeEqual(decoded.slice(separator + 1), password),
  ]);

  if (!usernameOk || !passwordOk) {
    return challenge();
  }

  return next();
}
