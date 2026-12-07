import { onRequest as gate } from "./gate";
import { onRequestPost as submitLead } from "./lead";

type Env = {
  ASSETS: { fetch(request: Request): Promise<Response> };
  SITE_GATE_ENABLED?: string;
  SITE_GATE_USERNAME?: string;
  SITE_GATE_PASSWORD?: string;
  FORM_ENABLED?: string;
  EMAIL_TRANSPORT?: string;
  ALLOWED_ORIGINS?: string;
  TURNSTILE_SECRET_KEY?: string;
  RESEND_API_KEY?: string;
  FROM_EMAIL?: string;
  LEAD_NOTIFICATION_EMAIL?: string;
};

async function route(request: Request, env: Env): Promise<Response> {
  const { pathname } = new URL(request.url);

  if (pathname === "/api/lead") {
    if (request.method !== "POST") {
      return new Response("Method not allowed", {
        status: 405,
        headers: { Allow: "POST", "Cache-Control": "no-store" },
      });
    }
    return submitLead({ request, env });
  }

  return env.ASSETS.fetch(request);
}

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    return gate({
      request,
      env,
      next: () => route(request, env),
    });
  },
};

export default worker;
