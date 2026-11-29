import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { cvSchema, migrateCv } from '../schema/cv.schema';
import { createEmptyCv } from '../data/defaults';
import { createSampleCv } from '../data/sampleCv';
import type { CV, CVMeta } from '../types/cv';

export const STORAGE_KEY = 'cv-generator';
const BACKUP_KEY = 'cv-generator-backup';

interface CvState {
  /** null until the user chooses "Start blank" or "Use sample". */
  cv: CV | null;
  /**
   * Bumped whenever the CV is replaced from outside the form (new, sample, import).
   * The editor is keyed by it so the form remounts with the new values.
   */
  revision: number;
  /** Called by the form. Content only: meta is owned by the toolbar via setMeta. */
  updateContent: (content: CV) => void;
  setMeta: (meta: Partial<CVMeta>) => void;
  replaceCv: (cv: CV) => void;
  startBlank: () => void;
  loadSample: () => void;
}

const now = () => new Date().toISOString();

export const useCvStore = create<CvState>()(
  persist(
    (set) => ({
      cv: null,
      revision: 0,
      updateContent: (content) =>
        set((s) =>
          s.cv ? { cv: { ...content, id: s.cv.id, meta: { ...s.cv.meta, updatedAt: now() } } } : s,
        ),
      setMeta: (meta) =>
        set((s) => (s.cv ? { cv: { ...s.cv, meta: { ...s.cv.meta, ...meta, updatedAt: now() } } } : s)),
      replaceCv: (cv) => set((s) => ({ cv, revision: s.revision + 1 })),
      startBlank: () => set((s) => ({ cv: createEmptyCv(), revision: s.revision + 1 })),
      loadSample: () => set((s) => ({ cv: createSampleCv(), revision: s.revision + 1 })),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      partialize: (s) => ({ cv: s.cv }),
      merge: (persisted, current) => {
        const raw = (persisted as { cv?: unknown } | undefined)?.cv;
        if (raw == null) return current;
        const result = cvSchema.safeParse(migrateCv(structuredClone(raw)));
        if (result.success) return { ...current, cv: result.data };
        // Keep unreadable data instead of silently overwriting it.
        try {
          localStorage.setItem(BACKUP_KEY, JSON.stringify(raw));
        } catch {
          /* storage unavailable */
        }
        return current;
      },
    },
  ),
);
