# CV Generator

A static web app for building a CV in the browser and exporting it to PDF. There is no backend: your data stays in your browser's `localStorage`.

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
```

| Script | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build the static site into `dist/` |
| `npm run preview` | Serve the built `dist/` locally |
| `npm test` | Run unit tests (Vitest) |
| `npm run typecheck` | Type-check only |

## Using it

- **Start blank** or **Use sample** on first launch. Edits save automatically.
- Open **Design** at the top of the form to pick a template (Classic, Modern, Minimal), accent color, font, font size, line spacing, paper size, and the CV language (English or Indonesian headings). You can also reorder or hide sections there.
- Drag the ⋮⋮ handle to reorder items. With the keyboard: focus the handle, press Space, move with the arrow keys, then press Space again.
- **Export PDF** (or Ctrl/Cmd+P) opens the print dialog. Choose **Save as PDF**. For the cleanest result, turn off "Headers and footers" in the dialog. The file name defaults to `CV-<Your-Name>`.
- **Export JSON** / **Import** back up your CV or move it to another device.

The red lines on the preview show approximately where pages break.

## Deploying

`npm run build` produces a fully static `dist/` folder. Asset paths are relative, so it works on GitHub Pages, Netlify, Vercel, Cloudflare Pages, or any static host.

- **GitHub Pages:** push to `main`. The workflow in `.github/workflows/deploy.yml` runs the tests, builds, and deploys. One-time setup: repository **Settings → Pages → Source: GitHub Actions**.
- **Netlify / Vercel / Cloudflare Pages:** build command `npm run build`, output directory `dist`.

See [DESIGN.md](DESIGN.md) for the architecture and roadmap.
