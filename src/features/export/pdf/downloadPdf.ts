import { createElement } from 'react';
import type { CV } from '../../../types/cv';
import { cvFileBaseName } from '../jsonIO';

/**
 * Builds the PDF in the browser and downloads it. react-pdf is large (~1.5 MB), so it and the
 * PDF templates are loaded on first use instead of with the app.
 */
export async function downloadCvPdf(cv: CV): Promise<void> {
  const [{ pdf }, { CvPdfDocument }, { registerBrowserPdfFonts }] = await Promise.all([
    import('@react-pdf/renderer'),
    import('./CvPdfDocument'),
    import('./browserFonts'),
  ]);
  registerBrowserPdfFonts();

  // react-pdf's pdf() expects a <Document> element; CvPdfDocument renders one.
  const element = createElement(CvPdfDocument, { cv }) as unknown as Parameters<typeof pdf>[0];
  const blob = await pdf(element).toBlob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${cvFileBaseName(cv)}.pdf`;
  a.click();
  // Give the browser a moment to start the download before releasing the blob.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
