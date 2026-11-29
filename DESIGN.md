# CV Generator Design (Static Web App)

## 1. Goals

A static web app (no backend) for building a CV through a form, seeing a live preview, and exporting it to PDF. All data stays in the user's browser, so no personal data is sent to a server.

**Principles:**
- 100% client-side, free to host (GitHub Pages / Netlify / Vercel / Cloudflare Pages).
- The PDF contains real text (selectable and readable by ATS), not images.
- One data source, many templates.
- Data can move between devices via a JSON file.

## 2. Features

### MVP
| Feature | Description |
|---|---|
| Per-section CV form | Personal info, summary, work experience, education, skills, projects, certifications, languages, links |
| Dynamic items | Add, remove, and reorder items (drag & drop) in each section |
| Live preview | A4 view next to the form, updates as you type |
| 15 templates | *Classic* (single column, ATS-friendly), *Modern* (tinted sidebar), *Minimal* (labels in the margin), *Timeline* (dark sidebar, experience as a timeline), *Bold* (large name and headings on a tinted page), *Wave* (dark page, curved header, skill bars), *Creative* (vertical headings, accent band, dark panel, years of experience), *Frame* (white card in a dark frame), *Slate* (dark sidebar with accent diagonal), *Studio* (photo-topped dark column, stacked years), *Arch* (round photo, serif type, arch panel), *Executive* (formal serif, centered, ATS-friendly), *Tiles* (white cards on gray, skill pills), *Terminal* (code-editor look in JetBrains Mono), *Ribbon* (ribbon headings from the page edge, skill dots) |
| PDF export | A4/Letter size, clean margins, selectable text |
| Autosave | To `localStorage`, so data survives a page reload |
| JSON import/export | Backup and moving between devices |
| Profile photo (optional) | Center-cropped to a square and resized in the browser, stored as a data URL |

### Added after the MVP (phases 5–7)
- Theme customization: accent color, font, font size, line spacing.
- Reorder and show/hide CV sections.
- Multiple CVs (e.g. one version per job application), with duplicate and delete.
- Section labels in two languages (Indonesian / English).
- One-click PDF download (react-pdf), alongside print-to-PDF.
- PWA: installable, works offline, asks before updating.

### Later
- Import/export compatible with the [JSON Resume](https://jsonresume.org/schema) schema.
- A "References" section (the Timeline template's inspiration has one).

## 3. Technology Choices

| Layer | Choice | Reason |
|---|---|---|
| Build tool | **Vite** | Fast, outputs a purely static `dist/` |
| UI framework | **React 19 + TypeScript** | Most mature ecosystem for forms and PDF |
| Styling | **Tailwind CSS** | Easy to build many templates, supports `print:` variants |
| State | **Zustand** + `persist` middleware | Lightweight; autosave to `localStorage` is one line |
| Forms & validation | **React Hook Form + Zod** | Performs well on long forms; the Zod schema doubles as the JSON import validator |
| Drag & drop | **dnd-kit** | For reordering experience, education, and other items |
| PDF export | **CSS print** (`window.print()`) → later option **@react-pdf/renderer** | See section 5 |
| Icons | lucide-react | Lightweight |
| Tests | Vitest + Playwright | Unit tests for the store/schema, e2e for the form → PDF flow |

> Lighter alternatives: Vue 3 + Pinia, or Svelte. The structure below still applies.

## 4. Architecture

```
┌──────────────────────── Browser ────────────────────────┐
│                                                         │
│  ┌──────────────┐   update   ┌──────────────────────┐   │
│  │  Form Editor │ ─────────► │   CV Store (Zustand)  │   │
│  │ (RHF + Zod)  │            │   - CV data           │   │
│  └──────────────┘            │   - template & theme  │   │
│                              └─────────┬────────────┘   │
│                       persist ▲        │ subscribe      │
│                 ┌─────────────┴─┐      ▼                │
│                 │ localStorage  │  ┌──────────────────┐ │
│                 └───────────────┘  │ Template Renderer│ │
│                                    │ (Classic/Modern) │ │
│  JSON import/export ◄────────────► └────────┬─────────┘ │
│                                             │           │
│                                  window.print() / PDF   │
└─────────────────────────────────────────────────────────┘
```

- The **store** is the single source of truth.
- **Templates** are pure components: `(data, theme) => JSX`. They know nothing about the form.
- **Export** prints only the preview area.

## 5. PDF Export Strategy

| Option | How it works | Pros | Cons |
|---|---|---|---|
| **A. CSS print** (MVP) | Call `window.print()`; `@media print` CSS + `@page { size: A4; margin: 0 }` hide everything except the CV paper | Real text & ATS-friendly, one template for preview and PDF, no extra library | The user has to pick "Save as PDF" in the print dialog; output can differ slightly between browsers |
| **B. @react-pdf/renderer** (phase 2) | Templates are rewritten with `<Document><Page><View><Text>` primitives; the PDF is generated in the browser and downloaded directly | One-click download, consistent output in every browser, full control over page breaks | Each template is built twice (HTML for preview, react-pdf for PDF); adds about 500 KB to the bundle (can be lazy-loaded) |
| C. html2canvas / html2pdf | Screenshot the DOM and embed it in a PDF | Easy | The PDF is an image: text can't be selected, ATS can't read it, file size is large. **Not recommended.** |

**Recommendation:** start with **A**, then add **B** as a "Download PDF" button if one-click download is needed.

**Implemented:** both. **Download PDF** (B) is the primary button; **Print** (A) stays for anything the PDF fonts don't cover. Notes on B:
- The PDF templates live in `features/export/pdf/CvPdfDocument.tsx` and mirror the HTML templates; change both together.
- react-pdf can't use WOFF2 or variable fonts, so the PDF uses static WOFF files from `@fontsource/*` (Latin subset only). Other scripts need **Print**.
- Ligatures and heading letter spacing are turned off in the PDF because both break text extraction (ATS).
- react-pdf (~470 KB gzip) is lazy-loaded on the first download and precached for offline use.

CSS print notes:
```css
@page { size: A4; margin: 0; }
@media print {
  body * { visibility: hidden; }
  #cv-paper, #cv-paper * { visibility: visible; }
  #cv-paper { position: absolute; inset: 0; box-shadow: none; }
  .avoid-break { break-inside: avoid; }   /* for each experience item */
}
```
On-screen paper size: `width: 210mm; min-height: 297mm`. Also add page-boundary guide lines so users can see where pages break.

## 6. Data Model

Types are derived from the Zod schema in `src/schema/cv.schema.ts` (`z.infer`), so there is one definition. Text fields are always strings and may be empty while the user types; only non-empty emails, URLs, and `YYYY-MM` dates are validated.

```ts
// src/types/cv.ts (shape)
interface CV {
  version: 1;                 // file format version, for future migrations
  id: string;
  meta: {
    title: string;
    template: 'classic' | 'modern' | 'minimal' | 'timeline' | 'bold' | 'wave'
      | 'creative' | 'frame' | 'slate' | 'studio' | 'arch' | 'executive' | 'tiles' | 'terminal' | 'ribbon';
    paperSize: 'A4' | 'Letter';
    theme: { accent: string; font: string; fontSize: number; lineHeight: number };  // fontSize in pt
    sectionOrder: SectionKey[];
    hiddenSections: SectionKey[];
    locale: 'id' | 'en';
    updatedAt: string;
  };
  basics: {
    fullName: string; headline: string; email: string; phone: string; location: string;
    photo: string;            // data URL or ''
    summary: string;
    links: { id: string; label: string; url: string }[];
  };
  experience: {
    id: string; company: string; position: string; location: string;
    startDate: string; endDate: string; current: boolean;   // dates: 'YYYY-MM' or ''
    highlights: string[];     // one bullet per entry
  }[];
  education: {
    id: string; institution: string; degree: string; field: string;
    startDate: string; endDate: string; gpa: string;
  }[];
  skills: { id: string; name: string; keywords: string[]; level: number }[];  // level 0 = hidden, 1–5 = bar (Wave)
  projects: { id: string; name: string; description: string; url: string; tech: string[] }[];
  certifications: { id: string; name: string; issuer: string; date: string; url: string }[];
  languages: { id: string; name: string; fluency: string }[];
}

type SectionKey =
  | 'summary' | 'experience' | 'education' | 'skills'
  | 'projects' | 'certifications' | 'languages';
```

The same Zod schema validates both the form and imported JSON files. Additive changes within format v1 (such as `lineHeight` and skill `level`) are filled in by `migrateCv()` before validation, so older saved data and JSON files keep loading. Data in `localStorage` that still doesn't match is copied to `cv-generator-backup` instead of being overwritten.

## 7. Folder Structure

```
cv-generator/
├── index.html
├── vite.config.ts                # also holds the Vitest config
└── src/
    ├── main.tsx
    ├── App.tsx                   # layout: Toolbar / Editor | Preview
    ├── Welcome.tsx               # first run: "Start blank" or "Use sample"
    ├── index.css                 # Tailwind + shared component classes
    ├── i18n/{en,id}.ts           # text printed on the CV (headings, months, "Present")
    ├── types/cv.ts               # types inferred from the schema
    ├── schema/cv.schema.ts       # Zod
    ├── store/useCvStore.ts       # Zustand + persist: { cvs, activeId } (v1 stored a single cv)
    ├── data/
    │   ├── defaults.ts           # empty CV + new-item factories
    │   └── sampleCv.ts           # fictional sample data
    ├── lib/                      # id generation, date/URL formatting
    ├── features/
    │   ├── editor/
    │   │   ├── Editor.tsx        # one form for the whole CV, synced to the store
    │   │   ├── sections/         # one component per CV section
    │   │   ├── ArraySection.tsx  # add / remove / reorder list items
    │   │   ├── SortableList.tsx  # dnd-kit wrapper
    │   │   ├── PhotoField.tsx
    │   │   └── fields.tsx        # text, textarea, list, checkbox inputs
    │   ├── preview/Preview.tsx   # A4/Letter paper, zoom, page guides
    │   ├── design/DesignPanel.tsx # template, color, font, spacing, section order, CV language
    │   ├── templates/
    │   │   ├── index.ts          # registry + font stacks
    │   │   ├── sections.ts       # filled items, visible section order
    │   │   ├── shared.tsx        # section bodies reused by templates
    │   │   ├── icons.ts, Icon.tsx # small icons shared with the PDF
    │   │   ├── Classic, Modern, Minimal, Timeline, Bold, Wave, Creative, Frame, Slate, Studio, Arch,
    │   │   │                     #   Executive, Tiles, Terminal, Ribbon (.tsx)
    │   ├── export/
    │   │   ├── printPdf.ts       # option A + PDF file name on beforeprint
    │   │   ├── pdf/              # option B (lazy-loaded): CvPdfDocument + moreTemplates + extraTemplates,
    │   │   │                     #   common (shared pieces), fonts, downloadPdf
    │   │   └── jsonIO.ts         # JSON import/export
    │   └── toolbar/
    │       ├── Toolbar.tsx
    │       └── CvSwitcher.tsx    # switch / new / duplicate / delete CVs
    ├── UpdatePrompt.tsx          # service worker registration + "new version" notice
    └── styles/print.css
```

## 8. UI Design

```
┌──────────────────────────────────────────────────────────────────┐
│ CV Generator   [Template ▾] [Color ●] [Font ▾]  [Import] [Export ▾]│
├───────────────────────────┬──────────────────────────────────────┤
│ ▸ Personal Info           │   ┌──────────────────────────┐       │
│ ▾ Work Experience         │   │  FULL NAME               │       │
│   ┌─────────────────────┐ │   │  Senior Engineer         │       │
│   │ ⋮⋮ ABC Inc 2022–now │ │   │  email · phone · city    │       │
│   │    [edit] [delete]  │ │   │ ──────────────────────── │       │
│   └─────────────────────┘ │   │  EXPERIENCE              │       │
│   [+ Add experience]      │   │  ABC Inc ........ 2022–  │       │
│ ▸ Education               │   │  • ...                   │       │
│ ▸ Skills                  │   │                          │       │
│ ▸ Projects                │   └──────────────────────────┘       │
│                           │         [–] 80% [+]                  │
└───────────────────────────┴──────────────────────────────────────┘
```
- **Desktop:** two columns (form 40% | preview 60%). The preview fits the column width by default; zoom buttons override it.
- **Mobile:** "Edit" / "Preview" tabs at the bottom; toolbar buttons become icons.
- A **Design** section at the top of the form holds template, accent color, font, font size, line spacing, paper size, CV language, and section order/visibility.
- Form sections are an *accordion* so the long form stays easy to navigate.

## 9. User Flow

1. Open the app. If there are saved CVs, open the last active one. Otherwise offer "Start blank" or "Use sample". The CV menu in the toolbar switches between CVs.
2. Fill in the form. The store updates with a ~300 ms debounce, the preview follows, and data autosaves.
3. Pick a template and theme.
4. Click **Download PDF** to save `CV-<Name>.pdf` directly, or **Print** to use the browser dialog ("Save as PDF").
5. (Optional) Click **Export JSON** for a backup. **Import** adds a CV from a JSON file.

## 10. Non-Functional Requirements

- **Privacy:** no analytics that read CV content and no requests to third-party servers. Fonts are self-hosted (e.g. via `@fontsource`) so the PDF is consistent and nothing is fetched externally.
- **Performance:** initial bundle under 200 KB gzip. react-pdf and the photo cropper are lazy-loaded.
- **Accessibility:** every input has a label, everything is keyboard-navigable, and template color contrast meets AA.
- **ATS:** the *Classic* template uses a single column, standard headings, and no tables or text inside images.

## 11. Deployment

```bash
npm install
npm run build        # produces dist/ (static)
```
- **GitHub Pages:** [.github/workflows/deploy.yml](.github/workflows/deploy.yml) tests, builds, and deploys on every push to `main` (one-time setup: Settings → Pages → Source: GitHub Actions). `vite.config.ts` uses `base: './'`, so the build works under any sub-path without changes.
- **Netlify/Vercel/Cloudflare Pages:** build command `npm run build`, output `dist`.

## 12. Implementation Plan

| Phase | Scope | Estimate | Status |
|---|---|---|---|
| 1 | Vite + TS + Tailwind setup, data types, store + persist, sample data | 0.5 day | Done |
| 2 | Forms for every section + dynamic lists + drag & drop | 1.5 days | Done |
| 3 | A4 preview paper + Classic template | 1 day | Done |
| 4 | PDF export via print CSS + JSON import/export | 0.5 day | Done |
| 5 | Modern & Minimal templates + theme customization | 1 day | Done |
| 6 | Mobile responsiveness, i18n labels, polish, deploy | 1 day | Done |
| 7 (optional) | One-click PDF download with @react-pdf/renderer, multiple CVs, PWA | 2 days | Done |
