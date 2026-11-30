# Laqta – Ahmed Hemdan Portfolio

The current site is a Next.js portfolio; the Design Canvas export files still
in the repository are retained as legacy design references.

## Build and deploy the Next.js portfolio

The current app is a static export for GitHub Pages. Run `npm ci` and then
`npm run build`; Next.js writes the deployable site to `out/`. The workflow in
`.github/workflows/deploy.yml` publishes that folder when changes are pushed to
`main` (or when started manually). In the repository’s **Settings → Pages**,
set the source to **GitHub Actions**.

The default base path targets the repository URL
`/Ahmed-Hemdan-s-Portfolio`. For another hosting path, set
`NEXT_PUBLIC_BASE_PATH` when building (use an empty value for a domain-root
deployment). Set `NEXT_PUBLIC_SITE_URL` to the complete public site URL for
canonical metadata, the sitemap, and `robots.txt`.

## Legacy design-canvas export

- `Main.dc.html`
- `canvas.json` — the canvas: its pages, where each artboard sits, its notes and shapes
- `_runtime/` — what runs the pages in a browser; not part of the design

## Viewing

To view a page, start a local web server in this folder (for example `python3 -m http.server`), then open an artboard’s `.dc.html` file through it. Opening the file directly may not work, because some browsers block its scripts.

## Left out of this export

The export never includes hidden files (files whose names start with a dot) or
files the editor keeps for its own use.
