# CV Generator

A static web app for building a CV in the browser and exporting it to PDF. There is no backend: your data stays in your browser's `localStorage`. It can be installed as an app and works offline.

**Try it:** [herusdianto.github.io/cv-generator](https://herusdianto.github.io/cv-generator/)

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
- Switch the interface between **English and Bahasa Indonesia** (EN / ID in the toolbar) and between **light, dark, or system theme** (the sun/moon button). Both are remembered in your browser; the CV paper always stays white.
- Add a photo in **Personal info → Photo**. It is cropped to a square and stored with the CV and shown by every template.
- Skill groups can have an optional level (1–5), shown as a bar in Wave and as dots in Ribbon.
- Keep several CVs (for example one per job application). Use the CV menu at the top left to switch, create, duplicate, or delete them. Rename a CV in **Design → CV name**.
- Open **Design** at the top of the form to pick one of 15 templates (Classic, Modern, Minimal, Timeline, Bold, Wave, Creative, Frame, Slate, Studio, Arch, Executive, Tiles, Terminal, Ribbon), accent color, font, font size, line spacing, paper size, and the CV language (English or Indonesian headings). You can also reorder or hide sections there.
- Drag the ⋮⋮ handle to reorder items. With the keyboard: focus the handle, press Space, move with the arrow keys, then press Space again.
- **Download PDF** saves `CV-<Your-Name>.pdf` directly. The PDF fonts cover Latin script only; for other scripts use **Print**.
- **Print** (or Ctrl/Cmd+P) opens the print dialog; choose **Save as PDF**. Turn off "Headers and footers" in the dialog for the cleanest result.
- **Export JSON** backs up the current CV. **Import** adds a CV from such a file (it never overwrites an existing one).

The red lines on the preview show approximately where pages break.

## Deploying

`npm run build` produces a fully static `dist/` folder. Asset paths are relative, so it works on GitHub Pages, Netlify, Vercel, Cloudflare Pages, or any static host.

- **GitHub Pages:** push to `main`. The workflow in `.github/workflows/deploy.yml` runs the tests, builds, and deploys. One-time setup: repository **Settings → Pages → Source: GitHub Actions**.
- **Netlify / Vercel / Cloudflare Pages:** build command `npm run build`, output directory `dist`.

See [DESIGN.md](DESIGN.md) for the architecture and roadmap.
