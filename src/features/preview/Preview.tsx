import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Maximize2, Minus, Plus } from 'lucide-react';
import { useUi } from '../../i18n/ui';
import type { CV, PaperSize } from '../../types/cv';
import { fontStack, getTemplate } from '../templates';

export const PAPER: Record<PaperSize, { width: string; height: string; css: string; widthPx: number }> = {
  A4: { width: '210mm', height: '297mm', css: 'A4', widthPx: (210 / 25.4) * 96 },
  Letter: { width: '8.5in', height: '11in', css: 'letter', widthPx: 8.5 * 96 },
};

const ZOOM_MIN = 0.3;
const ZOOM_MAX = 1.5;
const ZOOM_STEP = 0.1;
const GUTTER_PX = 32;

const clampZoom = (z: number) => Math.round(Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z)) * 100) / 100;

export function Preview({ cv }: { cv: CV }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const t = useUi();
  const [fitZoom, setFitZoom] = useState(0.8);
  /** null = follow the container width ("fit"); a number = the user picked a zoom level. */
  const [manualZoom, setManualZoom] = useState<number | null>(null);
  const paper = PAPER[cv.meta.paperSize];
  const template = getTemplate(cv.meta.template);
  const Template = template.Component;
  const zoom = manualZoom ?? fitZoom;

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      setFitZoom(clampZoom(Math.min(1.1, (entry.contentRect.width - GUTTER_PX) / paper.widthPx)));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [paper.widthPx]);

  return (
    <div ref={rootRef} className="print-root relative flex min-h-full flex-col items-center py-6 print:p-0">
      {/* Page size for printing follows the chosen paper; margins live on the paper itself. */}
      <style>{`@page { size: ${paper.css}; margin: 0; }`}</style>

      <div className="paper-zoom" style={{ zoom }}>
        <div
          id="cv-paper"
          className={`cv-paper cv-light relative bg-white text-neutral-900 shadow-[0_1px_3px_rgb(0_0_0/0.12),0_8px_24px_rgb(0_0_0/0.08)] ${template.paperClassName}`}
          style={
            {
              width: paper.width,
              minHeight: paper.height,
              fontSize: `${cv.meta.theme.fontSize}pt`,
              lineHeight: cv.meta.theme.lineHeight,
              fontFamily: fontStack(cv.meta.theme.font),
              '--cv-accent': cv.meta.theme.accent,
              '--cv-page-h': paper.height,
            } as CSSProperties
          }
        >
          <Template cv={cv} />
          <div aria-hidden className="page-guides" />
        </div>
      </div>

      <div className="sticky bottom-4 mt-4 flex items-center gap-0.5 rounded-full bg-white/95 px-1.5 py-1 text-sm shadow-md ring-1 ring-neutral-200 print:hidden">
        <button
          type="button"
          onClick={() => setManualZoom(clampZoom(zoom - ZOOM_STEP))}
          disabled={zoom <= ZOOM_MIN}
          aria-label={t.preview.zoomOut}
          className="rounded-full p-1.5 hover:bg-neutral-100 disabled:opacity-40"
        >
          <Minus className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => setManualZoom(1)}
          title={t.preview.actualSize}
          className="w-12 rounded px-1 text-center tabular-nums hover:bg-neutral-100"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          type="button"
          onClick={() => setManualZoom(clampZoom(zoom + ZOOM_STEP))}
          disabled={zoom >= ZOOM_MAX}
          aria-label={t.preview.zoomIn}
          className="rounded-full p-1.5 hover:bg-neutral-100 disabled:opacity-40"
        >
          <Plus className="size-4" />
        </button>
        <span className="mx-0.5 h-4 w-px bg-neutral-200" aria-hidden />
        <button
          type="button"
          onClick={() => setManualZoom(null)}
          aria-pressed={manualZoom === null}
          aria-label={t.preview.fit}
          title={t.preview.fit}
          className="rounded-full p-1.5 hover:bg-neutral-100 aria-pressed:text-indigo-600"
        >
          <Maximize2 className="size-4" />
        </button>
      </div>
    </div>
  );
}
