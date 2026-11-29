import { useEffect } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { UI_LANGS, useUi, useUiStore, type Theme } from './i18n/ui';

const NEXT_THEME: Record<Theme, Theme> = { system: 'light', light: 'dark', dark: 'system' };
const THEME_ICON = { system: Monitor, light: Sun, dark: Moon };

/** Applies the interface language and theme to the document (call once, near the root). */
export function useApplyUiSettings(): void {
  const lang = useUiStore((s) => s.lang);
  const theme = useUiStore((s) => s.theme);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    // The class goes on <body> (not <html>) so :root keeps the original palette; see index.css.
    const apply = () => document.body.classList.toggle('dark', theme === 'dark' || (theme === 'system' && media.matches));
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [theme]);
}

/** EN / ID switch and a theme button that cycles system → light → dark. */
export function UiControls() {
  const t = useUi();
  const { lang, setLang, theme, setTheme } = useUiStore();
  const ThemeIcon = THEME_ICON[theme];

  return (
    <div className="flex items-center gap-1">
      <div role="group" aria-label={t.toolbar.language} className="flex rounded-md border border-neutral-300 p-0.5 text-xs font-semibold">
        {UI_LANGS.map((l) => (
          <button
            key={l.key}
            type="button"
            title={l.label}
            aria-pressed={lang === l.key}
            onClick={() => setLang(l.key)}
            className={`rounded px-1.5 py-0.5 ${lang === l.key ? 'bg-indigo-600 text-white' : 'text-neutral-600 hover:bg-neutral-100'}`}
          >
            {l.short}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setTheme(NEXT_THEME[theme])}
        title={t.toolbar.theme[theme]}
        aria-label={t.toolbar.theme[theme]}
        className="btn btn-ghost px-2"
      >
        <ThemeIcon className="size-4" />
      </button>
    </div>
  );
}
