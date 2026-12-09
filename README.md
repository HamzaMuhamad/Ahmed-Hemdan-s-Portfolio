# Laqta – Ahmed Hemdan Portfolio

The current site is a Next.js portfolio; the Design Canvas export files still
in the repository are retained as legacy design references.

## Build and deploy the Next.js portfolio

The front end is published as a static export to GitHub Pages. The workflow in
`.github/workflows/deploy.yml` removes the server-only contact route from its
temporary checkout, then runs the build with `NEXT_STATIC_EXPORT=true` and
publishes `out/`. It runs when changes are pushed to `main` or started manually.
In the repository’s **Settings → Pages**, set the source to **GitHub Actions**.

The contact API is deployed separately as a server-rendered Next.js app on
Vercel. Do not set `NEXT_STATIC_EXPORT` in Vercel. The GitHub Pages workflow
uses the `NEXT_PUBLIC_CONTACT_API_URL` Actions variable to call that endpoint.

The default base path targets the repository URL
`/Ahmed-Hemdan-s-Portfolio`. For another hosting path, set
`NEXT_PUBLIC_BASE_PATH` when building (use an empty value for a domain-root
deployment). Set `NEXT_PUBLIC_SITE_URL` to the complete public site URL for
canonical metadata, the sitemap, and `robots.txt`.

The GitHub Actions workflow derives the project Pages path and public URL from
the repository name. For a user/organization site or custom domain, add the
repository Actions variables `NEXT_PUBLIC_BASE_PATH` and
`NEXT_PUBLIC_SITE_URL` to override those defaults. Use `/` for
`NEXT_PUBLIC_BASE_PATH` on a domain-root deployment; the app normalizes it to
an empty path.

## Contact form setup

The form sends `name`, `email`, `phone`, `budget`, and `message` to the
server-side `/api/contact` route. Email is required and budget is optional. The
form stays on the site after submission and sends the brief through Twilio.
The call icon uses a `tel:` link and the WhatsApp icon opens the provider's chat
using `NEXT_PUBLIC_PROVIDER_WHATSAPP_NUMBER`; the browser never calls Twilio.
Set that public build variable on whichever host publishes the contact page.

1. Create a Twilio account and copy the **Account SID** and **Auth Token** from
   the Twilio Console into `TWILIO_SID` and `TWILIO_TOKEN`. Keep both values
   server-side.
2. For testing, activate the [Twilio WhatsApp Sandbox](https://www.twilio.com/docs/whatsapp/sandbox).
   Get its sender address and join code in the Console. Have the provider join
   by sending the displayed `join <code>` message to the Sandbox. Set
   `TWILIO_WHATSAPP_FROM` and `PROVIDER_WHATSAPP_TO` in Twilio's
   `whatsapp:+<E.164 number>` address format. Only joined Sandbox numbers can
   receive test messages; the Sandbox is not for production.
3. Create a Vercel project from this repository for the API deployment. In its
   **Settings → Environment Variables**, set `TWILIO_SID`, `TWILIO_TOKEN`,
   `TWILIO_WHATSAPP_FROM`, `PROVIDER_WHATSAPP_TO`, and `ALLOWED_ORIGIN`. Set
   `ALLOWED_ORIGIN` to the exact GitHub Pages origin (scheme and host only, no
   path or trailing slash). Leave `NEXT_STATIC_EXPORT` unset. Set
   `NEXT_PUBLIC_BASE_PATH` to an empty value in Vercel so the API is available
   at `/api/contact`.
4. After deploying the Vercel API, add a GitHub repository **Actions
   variable** named `NEXT_PUBLIC_CONTACT_API_URL` with the full HTTPS URL, such
   as `https://<your-vercel-domain>/api/contact`. This is required for the
   contact form on GitHub Pages because the static export does not include the
   server API route. It is public configuration, not a secret. Also add
   `NEXT_PUBLIC_PROVIDER_WHATSAPP_NUMBER` with the provider's international
   number as digits only (no `+`); it configures both quick-contact icons.
   Configure the same public variable in the build environment if another host
   publishes the front end.
5. For local development, copy `.env.example` to `.env.local`, set the Twilio
   credentials and WhatsApp addresses, set `NEXT_PUBLIC_PROVIDER_WHATSAPP_NUMBER`
   to the provider's international number as digits only, and set
   `ALLOWED_ORIGIN` to `http://localhost:3000`. Leave `NEXT_PUBLIC_BASE_PATH`
   empty so the local `/api/contact` fallback resolves at the domain root.
   `.env.local` is ignored by Git; leave `NEXT_PUBLIC_CONTACT_API_URL` empty
   for the local route.

WhatsApp may require an approved message template for messages outside its
24-hour customer-service window. See Twilio's
[WhatsApp API guide](https://www.twilio.com/docs/whatsapp/api) before
production use. The route's in-memory rate limit is suitable only as a basic
guard; move it to Redis/Upstash for reliable serverless rate limiting.

## Legacy design-canvas export

- `Main.dc.html`
- `canvas.json` — the canvas: its pages, where each artboard sits, its notes and shapes
- `_runtime/` — what runs the pages in a browser; not part of the design

## Viewing

To view a page, start a local web server in this folder (for example `python3 -m http.server`), then open an artboard’s `.dc.html` file through it. Opening the file directly may not work, because some browsers block its scripts.

## Left out of this export

The export never includes hidden files (files whose names start with a dot) or
files the editor keeps for its own use.
