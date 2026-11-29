import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Copy, FilePlus2, Sparkles, Trash2 } from 'lucide-react';
import { useUi, useUiStore } from '../../i18n/ui';
import { useCvStore } from '../../store/useCvStore';
import type { CV } from '../../types/cv';


/** Dropdown to switch between saved CVs and create, duplicate, or delete them. */
export function CvSwitcher({ active }: { active: CV }) {
  const cvs = useCvStore((s) => s.cvs);
  const { setActive, createBlank, createSample, duplicate, remove } = useCvStore.getState();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const t = useUi();
  const lang = useUiStore((s) => s.lang);
  const dateFormat = new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en', { dateStyle: 'medium' });

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const run = (action: () => void) => {
    action();
    setOpen(false);
  };

  const onDelete = () => {
    const name = active.meta.title || t.switcher.untitled;
    if (window.confirm(t.switcher.confirmDelete(name))) {
      run(() => remove(active.id));
    }
  };

  return (
    <div ref={rootRef} className="relative min-w-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="btn btn-ghost max-w-[44vw] px-2 sm:max-w-64"
        title={t.switcher.switchCv}
      >
        <span className="truncate">{active.meta.title || t.switcher.untitled}</span>
        <ChevronDown className="size-4 shrink-0 text-neutral-400" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute left-0 z-30 mt-1 w-72 overflow-hidden rounded-lg border border-neutral-200 bg-white py-1 shadow-lg"
        >
          <p className="px-3 pt-1.5 pb-1 text-xs font-medium text-neutral-500">{t.switcher.yourCvs(cvs.length)}</p>
          <div className="max-h-64 overflow-y-auto">
            {cvs.map((cv) => (
              <button
                key={cv.id}
                type="button"
                role="menuitemradio"
                aria-checked={cv.id === active.id}
                onClick={() => run(() => setActive(cv.id))}
                className="flex w-full items-center gap-2 px-3 py-1.5 text-left hover:bg-neutral-50"
              >
                <Check className={`size-4 shrink-0 ${cv.id === active.id ? 'text-indigo-600' : 'invisible'}`} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm text-neutral-800">{cv.meta.title || t.switcher.untitled}</span>
                  <span className="block text-xs text-neutral-500">
                    {cv.basics.fullName || t.switcher.noName} · {dateFormat.format(new Date(cv.meta.updatedAt))}
                  </span>
                </span>
              </button>
            ))}
          </div>
          <div className="my-1 h-px bg-neutral-100" />
          <MenuItem icon={FilePlus2} label={t.switcher.newBlank} onClick={() => run(createBlank)} />
          <MenuItem icon={Sparkles} label={t.switcher.newSample} onClick={() => run(createSample)} />
          <MenuItem icon={Copy} label={t.switcher.duplicate} onClick={() => run(() => duplicate(active.id))} />
          <MenuItem icon={Trash2} label={t.switcher.delete} onClick={onDelete} danger />
        </div>
      )}
    </div>
  );
}

function MenuItem({
  icon: Icon,
  label,
  onClick,
  danger,
}: {
  icon: typeof Copy;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={`flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm hover:bg-neutral-50 ${
        danger ? 'text-red-600' : 'text-neutral-700'
      }`}
    >
      <Icon className="size-4" />
      {label}
    </button>
  );
}
