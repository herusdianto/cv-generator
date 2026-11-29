import { registerPdfFonts } from './fonts';

// Vite emits each WOFF as a hashed asset and gives us its URL. Files are only fetched when a PDF uses them.
const FONT_URLS = import.meta.glob<string>(
  '/node_modules/@fontsource/{inter,roboto,source-sans-3,source-serif-4,lora,jetbrains-mono}/files/*-latin-{300,400,500,600,700,800}-normal.woff',
  { query: '?url', import: 'default', eager: true },
);

export function registerBrowserPdfFonts(): void {
  registerPdfFonts((pkg, file) => {
    const url = FONT_URLS[`/node_modules/@fontsource/${pkg}/files/${file}`];
    if (!url) throw new Error(`Missing PDF font file: ${file}`);
    return url;
  });
}
