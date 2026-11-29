import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { join, resolve } from 'node:path';
import { renderToBuffer } from '@react-pdf/renderer';
import { beforeAll, describe, expect, it } from 'vitest';
import { createEmptyCv } from '../../../data/defaults';
import { createSampleCv } from '../../../data/sampleCv';
import { TEMPLATE_KEYS } from '../../../schema/cv.schema';
import type { CV } from '../../../types/cv';
import { CvPdfDocument } from './CvPdfDocument';
import { registerPdfFonts } from './fonts';

// Set PDF_OUT_DIR to keep the generated files for a visual check.
const OUT_DIR = process.env.PDF_OUT_DIR;

/** A small solid-color PNG as a data URL, standing in for a profile photo. */
function photoDataUrl(size = 64): string {
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (buf: Buffer) => {
    let c = 0xffffffff;
    for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(crc(body), body.length + 4);
    return out;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 2, 0, 0, 0], 8); // 8-bit RGB
  const row = Buffer.concat([Buffer.from([0]), Buffer.alloc(size * 3, 0x78)]);
  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(Buffer.concat(Array.from({ length: size }, () => row)))),
    chunk('IEND', Buffer.alloc(0)),
  ]);
  return `data:image/png;base64,${png.toString('base64')}`;
}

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

  it.each(['classic', 'modern', 'minimal', 'timeline', 'bold', 'wave', 'creative', 'frame', 'slate', 'studio', 'arch', 'executive', 'tiles', 'terminal', 'ribbon'] as const)('renders the %s template on one page', async (template) => {
    const cv = createSampleCv();
    cv.meta.template = template;
    const pdf = await render(cv, template);
    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
    expect(pageCount(pdf)).toBe(1);
  });

  it.each(['classic', 'modern', 'minimal', 'timeline', 'bold', 'wave', 'creative', 'frame', 'slate', 'studio', 'arch', 'executive', 'tiles', 'terminal', 'ribbon'] as const)('breaks a long %s CV across pages', async (template) => {
    expect(pageCount(await render(longSample(template), `${template}-long`))).toBeGreaterThanOrEqual(2);
  });

  it('keeps the long Bold CV on 2 pages (trailing margins must not push the last section over)', async () => {
    expect(pageCount(await render(longSample('bold'), 'bold-long'))).toBe(2);
  });

  it.each(TEMPLATE_KEYS)('renders the %s template with a photo', async (template) => {
    const cv = createSampleCv();
    cv.meta.template = template;
    cv.basics.photo = photoDataUrl();
    expect(pageCount(await render(cv, `${template}-photo`))).toBeGreaterThanOrEqual(1);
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
