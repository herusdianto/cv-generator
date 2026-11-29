import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { renderToBuffer } from '@react-pdf/renderer';
import { beforeAll, describe, expect, it } from 'vitest';
import { createEmptyCv } from '../../../data/defaults';
import { createSampleCv } from '../../../data/sampleCv';
import type { CV } from '../../../types/cv';
import { CvPdfDocument } from './CvPdfDocument';
import { registerPdfFonts } from './fonts';

// Set PDF_OUT_DIR to keep the generated files for a visual check.
const OUT_DIR = process.env.PDF_OUT_DIR;

const pageCount = (pdf: Buffer) => pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g)?.length ?? 0;

async function render(cv: CV, name: string): Promise<Buffer> {
  const pdf = await renderToBuffer(<CvPdfDocument cv={cv} />);
  if (OUT_DIR) {
    mkdirSync(OUT_DIR, { recursive: true });
    writeFileSync(join(OUT_DIR, `${name}.pdf`), pdf);
  }
  return pdf;
}

function longSample(template: CV['meta']['template']): CV {
  const cv = createSampleCv();
  cv.meta.template = template;
  cv.experience = Array.from({ length: 5 }, () => cv.experience).flat().map((e, i) => ({ ...e, id: `x${i}` }));
  return cv;
}

describe('CvPdfDocument', () => {
  beforeAll(() => {
    registerPdfFonts((pkg, file) => resolve('node_modules/@fontsource', pkg, 'files', file));
  });

  it.each(['classic', 'modern', 'minimal', 'timeline', 'bold', 'wave'] as const)('renders the %s template on one page', async (template) => {
    const cv = createSampleCv();
    cv.meta.template = template;
    const pdf = await render(cv, template);
    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
    expect(pageCount(pdf)).toBe(1);
  });

  it.each(['classic', 'modern', 'minimal', 'timeline', 'bold', 'wave'] as const)('breaks a long %s CV across pages', async (template) => {
    expect(pageCount(await render(longSample(template), `${template}-long`))).toBeGreaterThanOrEqual(2);
  });

  it('keeps the long Bold CV on 2 pages (trailing margins must not push the last section over)', async () => {
    expect(pageCount(await render(longSample('bold'), 'bold-long'))).toBe(2);
  });

  it('renders a blank CV, Letter paper, Indonesian labels, and every font', async () => {
    const cv = createSampleCv();
    cv.meta.paperSize = 'Letter';
    cv.meta.locale = 'id';
    for (const font of ['Inter', 'Roboto', 'Source Sans 3', 'Source Serif 4', 'Lora']) {
      cv.meta.theme.font = font;
      expect(pageCount(await render(cv, `font-${font.replace(/\s+/g, '-')}`))).toBe(1);
    }
    expect(pageCount(await render(createEmptyCv(), 'blank'))).toBe(1);
  });
});
