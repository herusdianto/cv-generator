import { Font } from '@react-pdf/renderer';

/**
 * react-pdf cannot use variable or WOFF2 fonts, so the PDF uses the static WOFF files from
 * the @fontsource/* packages (Latin subset). Keys match the theme font names.
 */
export const PDF_FONT_PACKAGES: Record<string, string> = {
  Inter: 'inter',
  Roboto: 'roboto',
  'Source Sans 3': 'source-sans-3',
  'Source Serif 4': 'source-serif-4',
  Lora: 'lora',
  'JetBrains Mono': 'jetbrains-mono',
};

/** Weights the PDF templates use. */
export const PDF_WEIGHTS = [300, 400, 500, 600, 700, 800] as const;
export type PdfWeight = (typeof PDF_WEIGHTS)[number];

/** Weights shipped by each package; a missing weight falls back to the nearest one. */
const AVAILABLE: Record<string, readonly number[]> = {
  lora: [400, 500, 600, 700],
};

export function fontFileName(pkg: string, weight: number): string {
  const available = AVAILABLE[pkg] ?? PDF_WEIGHTS;
  const nearest = available.reduce((a, b) => (Math.abs(b - weight) < Math.abs(a - weight) ? b : a));
  return `${pkg}-latin-${nearest}-normal.woff`;
}

let registered = false;

/** Registers every font family once. `resolve` maps a package + file name to a URL or file path. */
export function registerPdfFonts(resolve: (pkg: string, file: string) => string): void {
  if (registered) return;
  registered = true;
  for (const [family, pkg] of Object.entries(PDF_FONT_PACKAGES)) {
    Font.register({
      family,
      fonts: PDF_WEIGHTS.map((fontWeight) => ({ src: resolve(pkg, fontFileName(pkg, fontWeight)), fontWeight })),
    });
  }
  // Keep words whole (react-pdf hyphenates by default).
  Font.registerHyphenationCallback((word) => [word]);
}
