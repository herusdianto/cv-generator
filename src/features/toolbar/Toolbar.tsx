import { useRef, useState } from 'react';
import { FileDown, FileJson, FileText, Loader2, Printer, Upload, X } from 'lucide-react';
import { useCvStore } from '../../store/useCvStore';
import type { CV } from '../../types/cv';
import { useUi } from '../../i18n/ui';
import { UiControls } from '../../UiControls';
import { downloadCvJson, parseCvJson, type ParseError } from '../export/jsonIO';
import { downloadCvPdf } from '../export/pdf/downloadPdf';
import { printCvToPdf } from '../export/printPdf';
import { CvSwitcher } from './CvSwitcher';
import { GitHubLink } from '../../GitHubLink';

export function Toolbar({ cv }: { cv: CV }) {
  const addCv = useCvStore((s) => s.addCv);
  const fileInput = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const t = useUi();

  const importMessage = (r: ParseError) =>
    r.code === 'invalidJson' ? t.errors.invalidJson : r.code === 'newerVersion' ? t.errors.newerVersion(r.version) : t.errors.invalidCv(r.details);

  const onImport = async (file: File | undefined) => {
    if (!file) return;
    const result = parseCvJson(await file.text());
    if (!result.ok) return setError(`${t.toolbar.importFailed} ${importMessage(result.reason)}`);
    setError(null);
    addCv(result.cv); // Imported CVs are added alongside the existing ones.
  };

  const onDownloadPdf = async () => {
    setGenerating(true);
    setError(null);
    try {
      await downloadCvPdf(cv);
    } catch (e) {
      console.error(e);
      setError(t.toolbar.pdfError);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <header className="sticky top-0 z-20 border-b border-neutral-200 bg-white print:hidden">
      <div className="flex items-center gap-1 px-3 py-2 sm:gap-2 sm:px-4 sm:py-2.5">
        <div className="grid size-7 shrink-0 place-items-center rounded-md bg-indigo-600 text-white" title="CV Generator">
          <FileText className="size-4" />
        </div>
        <CvSwitcher active={cv} />
        <div className="flex-1" />
        <UiControls />
        <GitHubLink />

        <ToolbarButton icon={Upload} label={t.toolbar.import} title={t.toolbar.importTitle} onClick={() => fileInput.current?.click()} />
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            void onImport(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <ToolbarButton icon={FileJson} label={t.toolbar.exportJson} title={t.toolbar.exportJsonTitle} onClick={() => downloadCvJson(cv)} />
        <ToolbarButton
          icon={Printer}
          label={t.toolbar.print}
          title={t.toolbar.printTitle}
          onClick={printCvToPdf}
        />
        <button
          type="button"
          className="btn btn-primary ml-1"
          onClick={onDownloadPdf}
          disabled={generating}
          title={t.toolbar.downloadTitle}
        >
          {generating ? <Loader2 className="size-4 animate-spin" /> : <FileDown className="size-4" />}
          <span>
            <span className="hidden sm:inline">{t.toolbar.download} </span>PDF
          </span>
        </button>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 border-t border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
          <span className="flex-1">{error}</span>
          <button type="button" onClick={() => setError(null)} aria-label={t.toolbar.dismiss} className="rounded p-0.5 hover:bg-red-100">
            <X className="size-4" />
          </button>
        </div>
      )}
    </header>
  );
}

/** Icon-only on small screens, icon + label from `lg` up. */
function ToolbarButton({
  icon: Icon,
  label,
  title,
  onClick,
}: {
  icon: typeof FileText;
  label: string;
  title: string;
  onClick: () => void;
}) {
  return (
    <button type="button" className="btn btn-ghost px-2 lg:px-3" onClick={onClick} title={title} aria-label={label}>
      <Icon className="size-4" />
      <span className="hidden lg:inline">{label}</span>
    </button>
  );
}
