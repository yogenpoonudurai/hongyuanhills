# Hong Yuan Hills

Bilingual (Chinese / English) marketing site for Hong Yuan Hills (宏缘宝地), a memorial park and columbarium in Kluang, Johor.

**Status:** Phase 5 — all bilingual pages plus a Git-based News/Updates section are built: home, about, grounds, columbarium, halls, funeral services, pre-planning, contact, ancestral tablets (coming soon) and legal pages.
**Plan:** see [`IMPLEMENTATION.md`](./IMPLEMENTATION.md).

## Decisions

- No CMS. Content lives in the repository as typed TypeScript and MDX.
- No WordPress, Framer or VPS.
- Static-export Next.js deployed to Cloudflare Workers static assets (free tier).
- Forms use one Worker route at `/api/lead` (Turnstile + Resend).
- Chinese at `/`; English at `/en`.
- “From RM” prices are `null` until the client approves figures; the UI shows “Price on request”.
- WhatsApp/phone values come from environment variables; `lib/contact.ts` has temporary live-number fallbacks.

## Requirements

- Node.js 22 LTS
- npm

## Run locally

### Full local preview (recommended)

```sh
npm install
npm run preview:local
```

Open **http://localhost:8788**.

This builds with Cloudflare’s public Turnstile test site key and starts the Cloudflare Workers runtime, so the static pages **and** the `/api/lead` form endpoint work. `.dev.vars` is configured with the test Turnstile secret, `EMAIL_TRANSPORT=noop` and a test inbox, so submitting the form shows the success state but sends no real email.

### Hot-reload UI only

```sh
npm run dev
```

Open http://localhost:3000. This is the fastest way to edit UI, but the Worker runtime is not available, so `/api/lead` will not work. Use the full preview to test forms.

### Reuse an existing build

```sh
npm run dev:worker
```

Serves the existing `out/` on http://localhost:8788. Run `npm run preview:local` again after changing content.

### Real email locally

Edit `.dev.vars`:

```bash
EMAIL_TRANSPORT=resend
RESEND_API_KEY=re_...
FROM_EMAIL=website@your-verified-domain.com
LEAD_NOTIFICATION_EMAIL=your-inbox@example.com
```

Use a real Turnstile site key in the build command and the matching secret in `.dev.vars`.

Run `npm run build` (without the test-key env) before running Playwright or producing the deployment artifact.

The build is a fully static export (`next.config.ts` → `output: "export"`). There is no Next.js server runtime.

## Checks

```sh
npm run lint
npm run typecheck
npm run validate:content
npm run test:unit  # Vitest: /api/lead contract
npm run test:e2e   # Playwright: requires a built out/ directory
```

Linting uses Biome (`biome.json`).

Playwright covers both locales, mobile overflow, the mobile drawer, image loading, contact CTAs and axe accessibility checks.


## Theme and fonts

**Default theme: Imperial Stone & Bronze**, derived from `references/Hong Yuan Hills Design Kit (1).png` and `references/Hong Yuan Hills Design System Moodboard.png`. The footer switches to **Ivory** for a lighter, cooler alternative.

| Token | Value | Use |
|---|---|---|
| Porcelain ivory | `#F5EFE6` / `#F8F0E8` | Page and light section surfaces |
| Antique bronze | `#A88050` / `#D0C0A8` | Accents, rules, primary buttons |
| Dark stone | `#201D15` / `#1C1A14` | Text and dark sanctuary bands |
| Heritage red | `#702828` | Restrained seal marks and tiny accents only |
| Muted stone | `#6B6458` | Secondary text |
| Bronze line | `#D8CBB8` | Borders and dividers |

- Chinese uses a self-hosted, subset **LXGW WenKai** (Kaiti-style, SIL OFL 1.1). The file is `assets/fonts/LXGWWenKai-Regular.woff2`; the licence is `public/fonts/OFL-LXGWWenKai.txt`.
- The subset currently covers every CJK character in the source. If new Chinese copy introduces new characters, re-subset the font before release; otherwise those glyphs fall back to the system Kaiti stack.
- English display/body fonts are self-hosted Cormorant Garamond and Source Sans 3 via `next/font/google`.
- If the client supplies a specific licensed font, replace `cnFont` in `lib/fonts.ts` and keep the same `--font-cn` variable.

### Photography and design-reference rule

- The design kit/moodboard are **art direction references only**. Concept images from those boards must not be shipped as production photography.
- Production imagery is taken from verified Hong Yuan Hills photography and facilities in `references/HONG YUAN HILLS/`.
- The client logo is stored at `public/images/client-logo.avif` and used in the header, home hero, and footer.


## Social links

- Facebook: `https://www.facebook.com/hyhills.my/`
- Instagram: `https://www.instagram.com/hongyuanhills/`
- The home page has a native "Follow Us" section and the footer has icon links. There are no iframes, platform scripts, cookies or paid widgets.
- To show actual post cards, either add curated post URLs/images to `content/social.ts`, or wire a build-time Meta Graph API sync (Instagram Business/Creator + Facebook Page, long-lived token). The Graph API route keeps content static and avoids client-side Meta scripts.
- Public Instagram HTML is login-gated, so a real feed cannot be scraped reliably or within platform terms.

## Environment

Copy `.env.example` to `.env.local` and fill in what the client supplies:

- WhatsApp numbers (general, booking, emergency)
- 24-hour and office phone numbers
- email address
- Turnstile keys (when forms ship)
- Resend key and lead inbox (when forms ship)
- optional analytics IDs

`NEXT_PUBLIC_*` values are visible in the browser and require a rebuild when changed. Server secrets belong in Cloudflare Worker secrets, never in the repo.

## Cloudflare Workers deployment

The site is a Worker with static assets:

- `worker/index.ts` is the entry point.
- `wrangler.toml` serves the Next.js export from `out/` through the `ASSETS` binding.
- `run_worker_first = true` sends every request through the gate during review.
- `workers_dev = true` gives the project its `https://<name>.<account>.workers.dev` URL.

1. Create a Worker with Workers Builds connected to the Git repository, or reuse the existing `hongyuanhills` Worker.
2. Build command: `npm run build`.
3. Deploy command: `npx wrangler deploy` (the Workers Builds default).
4. Set `NODE_VERSION=22` and the build variables.
5. Non-secret runtime variables live in `wrangler.toml [vars]`.
   Workers Builds treats the Wrangler config as the source of truth, so variables set only in the dashboard disappear on the next deployment.
   Secrets are not stored in the config.
   Add `SITE_GATE_PASSWORD`, `TURNSTILE_SECRET_KEY`, and `RESEND_API_KEY` (when used) as Worker secrets with `wrangler secret put` or the dashboard's Secret type.
   Build variables: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_REVIEW_MODE`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, and the contact numbers.
6. Add custom domains `hongyuanhills.com` and `www.hongyuanhills.com` after handover.
7. Keep the domain registered at GoDaddy, but point its nameservers to Cloudflare for the apex domain. Export and preserve MX/SPF/DKIM/DMARC records before switching.

Local Worker preview:

```sh
npm run build
npx wrangler dev --port 8788
```

Copy `.dev.vars.example` to `.dev.vars` for local Worker secrets.

For local form testing, set `NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA` in `.env.local` before building, and set `TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA` in `.dev.vars`. These are Cloudflare's public always-pass test keys. Use `EMAIL_TRANSPORT=noop` so no real emails are sent.

Home page booking and contact page enquiries open a prefilled WhatsApp conversation. Production form submissions on pre-planning and ancestral tablets require real Turnstile keys, a verified Resend domain, and `ALLOWED_ORIGINS` set to the live domain.

## Client review build (pre-handover)

Until handover the deployment is a private client review build:

- `worker/gate.ts` protects every request with HTTP Basic Auth. Pages, images, fonts, `_next` assets, `sitemap.xml` and `/api/lead` all return `401` without credentials, because `run_worker_first = true` runs the gate before static assets.
- Every photo carries a small "© FiraCloudTech" badge, the footer adds a FiraCloudTech copyright line, and a review notice appears on desktop pages. These are controlled by `NEXT_PUBLIC_REVIEW_MODE`, which is on unless set to `false`.
- Both locales emit `noindex, nofollow` in page metadata while review mode is on.

### Configure in Cloudflare Workers

Set these on the Worker (Production):

| Variable | Value | Notes |
| --- | --- | --- |
| `SITE_GATE_ENABLED` | `true` | In `wrangler.toml [vars]`. Set `false`, commit and redeploy at handover. |
| `SITE_GATE_USERNAME` | Client-facing username | In `wrangler.toml [vars]`. |
| `SITE_GATE_PASSWORD` | Strong password | Worker secret, not in the config. |
| `NEXT_PUBLIC_REVIEW_MODE` | `true` | Build variable. Set `false`, rebuild and redeploy at handover. |

`FORM_ENABLED`, `EMAIL_TRANSPORT`, `ALLOWED_ORIGINS`, `FROM_EMAIL` and `LEAD_NOTIFICATION_EMAIL` also live in `wrangler.toml [vars]`.
`TURNSTILE_SECRET_KEY` and `RESEND_API_KEY` are Worker secrets.

Workers Builds does not share build-time and runtime variables.
Dashboard-only plain variables are dropped on each deployment when a Wrangler config is present, so put non-secret values in `[vars]` and secrets in Worker secrets.

If the gate cannot run, the Worker does not serve assets, so the site fails closed.

Share the deployment URL and credentials with the client out of band.

### Test locally

`.dev.vars` holds local-only gate credentials (`review` / `client-review`).

```sh
npm run preview:local
curl -i http://localhost:8788/                        # 401
curl -i -u review:client-review http://localhost:8788/  # 200
```

`npm run dev` runs Next without the Worker runtime, so the gate only applies to the Worker build.

### Handover

1. Set `SITE_GATE_ENABLED=false` and redeploy to disable the gate.
2. Set `NEXT_PUBLIC_REVIEW_MODE=false`, rebuild and redeploy so the badges, footer line and review pill disappear and indexing is allowed again.
3. Remove `run_worker_first = true` from `wrangler.toml` so assets are served directly and only `/api/lead` invokes the Worker.
4. Optionally delete `SITE_GATE_USERNAME` and `SITE_GATE_PASSWORD`.

## Repository notes

- `references/` is ignored because it contains 1.3 GB of client source media.
- Optimised public images live in `public/images/` as `.jpg` + `.webp`.
- Content lives in `content/`; update both `zh` and `en` values.
- Built routes in both languages: `/`, `/about`, `/news` and article pages, `/services/feng-shui-grounds`, `/services/columbarium`, the four hall detail pages, `/services/funeral-services`, `/services/ancestral-tablets`, `/pre-planning`, `/contact`, `/privacy-policy` and `/terms`.
- Pre-planning and ancestral tablets forms use `/api/lead`; the ancestral tablets page uses the same endpoint in notify mode.
- Hall videos currently show a “coming soon” poster until YouTube IDs are supplied.
- Remaining: final YouTube IDs, approved price figures, client/legal review of the draft privacy policy and terms, Cloudflare deployment and DNS cutover.
- `/services` and the old Framer URLs redirect to the closest equivalent.
- News posts are stored in `content/news.ts` as typed bilingual content; the three launch posts are factual site updates and can be replaced with client news.
