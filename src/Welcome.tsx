import { FilePlus2, FileText, Lock, Sparkles } from 'lucide-react';
import { useCvStore } from './store/useCvStore';
import { GitHubIcon, REPO_URL } from './GitHubLink';
import { useUi } from './i18n/ui';
import { UiControls } from './UiControls';

export function Welcome() {
  const startBlank = useCvStore((s) => s.createBlank);
  const loadSample = useCvStore((s) => s.createSample);
  const t = useUi();

  return (
    <main className="relative grid min-h-dvh place-items-center bg-neutral-100 p-4">
      <div className="absolute top-3 right-3">
        <UiControls />
      </div>
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-neutral-200">
        <div className="mx-auto grid size-12 place-items-center rounded-xl bg-indigo-600 text-white">
          <FileText className="size-6" />
        </div>
        <h1 className="mt-4 text-2xl font-semibold text-neutral-900">CV Generator</h1>
        <p className="mt-2 text-neutral-600">{t.welcome.tagline}</p>
        <div className="mt-6 grid gap-2 sm:grid-cols-2">
          <button type="button" className="btn btn-primary justify-center py-2.5" onClick={startBlank}>
            <FilePlus2 className="size-4" />
            {t.welcome.startBlank}
          </button>
          <button type="button" className="btn btn-secondary justify-center py-2.5" onClick={loadSample}>
            <Sparkles className="size-4" />
            {t.welcome.useSample}
          </button>
        </div>
        <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-neutral-500">
          <Lock className="size-3.5" />
          {t.welcome.privacy}
        </p>
        <a
          href={REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 text-xs text-neutral-500 hover:text-neutral-800"
        >
          <GitHubIcon className="size-3.5" />
          {t.welcome.source}
        </a>
      </div>
    </main>
  );
}
