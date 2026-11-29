import { useState } from 'react';
import { Eye, PencilLine } from 'lucide-react';
import { Editor } from './features/editor/Editor';
import { usePdfFileName } from './features/export/printPdf';
import { Preview } from './features/preview/Preview';
import { Toolbar } from './features/toolbar/Toolbar';
import { useUi } from './i18n/ui';
import { useActiveCv } from './store/useCvStore';
import { Welcome } from './Welcome';

type Tab = 'edit' | 'preview';

export default function App() {
  const cv = useActiveCv();
  const [tab, setTab] = useState<Tab>('edit');
  const t = useUi();
  usePdfFileName();

  if (!cv) return <Welcome />;

  // `print-root` marks every ancestor of the CV paper so print CSS can flatten the layout.
  // Below `md`, Edit and Preview are tabs; both stay mounted so form state is kept.
  // From `md` up the app fills the window and only the two columns scroll. Both columns are
  // `relative` so absolutely positioned descendants (e.g. the visually hidden photo file input)
  // stay inside them instead of stretching the page and making the whole window scroll.
  return (
    <div className="print-root flex min-h-dvh flex-col bg-neutral-100 md:h-dvh md:overflow-hidden">
      <Toolbar cv={cv} />
      <main className="print-root flex min-h-0 flex-1 flex-col pb-14 md:flex-row md:pb-0">
        <section
          id="panel-edit"
          role="tabpanel"
          aria-label={t.app.editor}
          className={`${tab === 'edit' ? '' : 'hidden'} relative border-neutral-200 bg-white md:block md:w-[42%] md:max-w-xl md:overflow-y-auto md:border-r print:hidden`}
        >
          <Editor key={cv.id} />
        </section>
        <section
          id="panel-preview"
          role="tabpanel"
          aria-label={t.app.preview}
          className={`${tab === 'preview' ? '' : 'hidden'} print-root relative min-w-0 flex-1 overflow-auto md:block print:block`}
        >
          <Preview cv={cv} />
        </section>
      </main>

      <nav
        role="tablist"
        aria-label={t.app.view}
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-2 border-t border-neutral-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden print:hidden"
      >
        <TabButton tab="edit" current={tab} onSelect={setTab} icon={PencilLine} label={t.app.edit} />
        <TabButton tab="preview" current={tab} onSelect={setTab} icon={Eye} label={t.app.preview} />
      </nav>
    </div>
  );
}

function TabButton({
  tab,
  current,
  onSelect,
  icon: Icon,
  label,
}: {
  tab: Tab;
  current: Tab;
  onSelect: (tab: Tab) => void;
  icon: typeof Eye;
  label: string;
}) {
  const active = tab === current;
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      aria-controls={`panel-${tab}`}
      onClick={() => onSelect(tab)}
      className={`flex h-14 items-center justify-center gap-2 text-sm font-medium ${
        active ? 'text-indigo-600' : 'text-neutral-500'
      }`}
    >
      <Icon className="size-5" />
      {label}
    </button>
  );
}
