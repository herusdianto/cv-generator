import { useRef, useState } from 'react';
import { FileDown, FileJson, FilePlus2, FileText, Sparkles, Upload, X } from 'lucide-react';
import { useCvStore } from '../../store/useCvStore';
import type { CV } from '../../types/cv';
import { downloadCvJson, parseCvJson } from '../export/jsonIO';
import { printCvToPdf } from '../export/printPdf';

export function Toolbar({ cv }: { cv: CV }) {
  const { replaceCv, startBlank, loadSample } = useCvStore.getState();
  const fileInput = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const onImport = async (file: File | undefined) => {
    if (!file) return;
    const result = parseCvJson(await file.text());
    if (!result.ok) return setError(result.error);
    if (!window.confirm('Replace your current CV with the imported file?')) return;
    setError(null);
    replaceCv(result.cv);
  };

  const confirmReplace = (message: string, action: () => void) => {
    if (window.confirm(message)) action();
  };

  return (
    <header className="sticky top-0 z-20 border-b border-neutral-200 bg-white print:hidden">
      <div className="flex items-center gap-1 px-3 py-2 sm:gap-2 sm:px-4 sm:py-2.5">
        <div className="mr-auto flex min-w-0 items-center gap-2">
          <div className="grid size-7 shrink-0 place-items-center rounded-md bg-indigo-600 text-white">
            <FileText className="size-4" />
          </div>
          <h1 className="hidden truncate text-base font-semibold text-neutral-900 min-[420px]:block">CV Generator</h1>
        </div>

        <ToolbarButton
          icon={FilePlus2}
          label="New"
          title="Start a new blank CV"
          onClick={() => confirmReplace('Start over with a blank CV? Your current CV will be replaced.', startBlank)}
        />
        <ToolbarButton
          icon={Sparkles}
          label="Sample"
          title="Load the sample CV"
          onClick={() => confirmReplace('Load the sample CV? Your current CV will be replaced.', loadSample)}
        />

        <span className="mx-0.5 h-5 w-px bg-neutral-200 sm:mx-1" aria-hidden />

        <ToolbarButton icon={Upload} label="Import" title="Import a CV from a JSON file" onClick={() => fileInput.current?.click()} />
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
        <ToolbarButton icon={FileJson} label="Export JSON" title="Download a JSON backup" onClick={() => downloadCvJson(cv)} />
        <button
          type="button"
          className="btn btn-primary ml-1"
          onClick={printCvToPdf}
          title='Opens the print dialog. Choose "Save as PDF".'
        >
          <FileDown className="size-4" />
          <span>
            <span className="hidden sm:inline">Export </span>PDF
          </span>
        </button>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 border-t border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
          <span className="flex-1">Import failed: {error}</span>
          <button type="button" onClick={() => setError(null)} aria-label="Dismiss" className="rounded p-0.5 hover:bg-red-100">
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
