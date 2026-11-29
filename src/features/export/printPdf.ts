import { useEffect } from 'react';
import { useCvStore } from '../../store/useCvStore';
import { cvFileBaseName } from './jsonIO';

/**
 * Opens the browser print dialog. Print CSS (styles/print.css) hides everything except the CV paper,
 * so choosing "Save as PDF" produces a text-based PDF.
 */
export function printCvToPdf(): void {
  window.print();
}

/**
 * Browsers use document.title as the suggested PDF file name. Setting it on `beforeprint`
 * (instead of only in the Export button) also covers Ctrl/Cmd+P.
 */
export function usePdfFileName(): void {
  useEffect(() => {
    let previous: string | null = null;
    const before = () => {
      const cv = useCvStore.getState().cv;
      if (!cv) return;
      previous = document.title;
      document.title = cvFileBaseName(cv);
    };
    const after = () => {
      if (previous !== null) document.title = previous;
      previous = null;
    };
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => {
      window.removeEventListener('beforeprint', before);
      window.removeEventListener('afterprint', after);
    };
  }, []);
}
