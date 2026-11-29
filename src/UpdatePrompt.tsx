import { useEffect, useState } from 'react';
import { RefreshCw, WifiOff, X } from 'lucide-react';
import { registerSW } from 'virtual:pwa-register';
import { useUi } from './i18n/ui';

type Notice = 'offline-ready' | 'update' | null;

/**
 * Registers the service worker (production builds only) and shows a small notice when the app
 * is ready to work offline, or when a new version is waiting. Updating is the user's choice.
 */
export function UpdatePrompt() {
  const [notice, setNotice] = useState<Notice>(null);
  const [update, setUpdate] = useState<(() => Promise<void>) | null>(null);
  const t = useUi();

  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
    const updateSW = registerSW({
      onNeedRefresh: () => setNotice('update'),
      onOfflineReady: () => setNotice('offline-ready'),
    });
    setUpdate(() => () => updateSW(true));
  }, []);

  if (!notice) return null;

  return (
    <div
      role="status"
      className="cv-light fixed inset-x-3 bottom-[4.25rem] z-40 mx-auto flex max-w-sm items-center gap-3 rounded-lg bg-neutral-900 px-4 py-3 text-sm text-white shadow-lg md:right-4 md:bottom-4 md:left-auto md:mx-0 print:hidden"
    >
      {notice === 'update' ? (
        <>
          <RefreshCw className="size-4 shrink-0" />
          <span className="flex-1">{t.update.newVersion}</span>
          <button
            type="button"
            onClick={() => void update?.()}
            className="rounded-md bg-white px-2.5 py-1 font-medium text-neutral-900 hover:bg-neutral-100"
          >
            {t.update.reload}
          </button>
        </>
      ) : (
        <>
          <WifiOff className="size-4 shrink-0" />
          <span className="flex-1">{t.update.offline}</span>
        </>
      )}
      <button type="button" onClick={() => setNotice(null)} aria-label={t.update.dismiss} className="rounded p-0.5 hover:bg-white/10">
        <X className="size-4" />
      </button>
    </div>
  );
}
