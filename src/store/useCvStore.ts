import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { cvSchema, migrateCv } from '../schema/cv.schema';
import { createEmptyCv } from '../data/defaults';
import { createSampleCv } from '../data/sampleCv';
import { newId } from '../lib/id';
import type { CV, CVMeta } from '../types/cv';

export const STORAGE_KEY = 'cv-generator';
const BACKUP_KEY = 'cv-generator-backup';

interface CvState {
  /** All saved CVs. Empty until the user creates one (the Welcome screen shows instead). */
  cvs: CV[];
  activeId: string | null;
  /** Called by the form for a specific CV. Content only: meta is owned by setMeta. */
  updateContent: (id: string, content: CV) => void;
  /** Updates the active CV's layout/theme settings. */
  setMeta: (meta: Partial<CVMeta>) => void;
  setActive: (id: string) => void;
  /** Adds a CV (given a fresh id) and makes it active. */
  addCv: (cv: CV) => void;
  createBlank: () => void;
  createSample: () => void;
  duplicate: (id: string) => void;
  remove: (id: string) => void;
}

const now = () => new Date().toISOString();

const touch = (cv: CV, patch: Partial<CV>): CV => ({
  ...cv,
  ...patch,
  meta: { ...cv.meta, ...patch.meta, updatedAt: now() },
});

export const useCvStore = create<CvState>()(
  persist(
    (set, get) => ({
      cvs: [],
      activeId: null,

      updateContent: (id, content) =>
        set((s) => ({
          cvs: s.cvs.map((cv) => (cv.id === id ? touch(cv, { ...content, id, meta: cv.meta }) : cv)),
        })),

      setMeta: (meta) =>
        set((s) => ({
          cvs: s.cvs.map((cv) => (cv.id === s.activeId ? touch(cv, { meta: { ...cv.meta, ...meta } }) : cv)),
        })),

      setActive: (id) => set({ activeId: id }),

      addCv: (cv) => {
        const added = { ...cv, id: newId(), meta: { ...cv.meta, updatedAt: now() } };
        set((s) => ({ cvs: [...s.cvs, added], activeId: added.id }));
      },

      createBlank: () => get().addCv(createEmptyCv()),
      createSample: () => get().addCv(createSampleCv()),

      duplicate: (id) => {
        const source = get().cvs.find((cv) => cv.id === id);
        if (!source) return;
        const copy = structuredClone(source);
        copy.meta.title = `${source.meta.title || 'Untitled CV'} (copy)`;
        get().addCv(copy);
      },

      remove: (id) =>
        set((s) => {
          const index = s.cvs.findIndex((cv) => cv.id === id);
          const cvs = s.cvs.filter((cv) => cv.id !== id);
          if (s.activeId !== id) return { cvs };
          // Activate the neighbour of the removed CV.
          const next = cvs[Math.min(index, cvs.length - 1)];
          return { cvs, activeId: next?.id ?? null };
        }),
    }),
    {
      name: STORAGE_KEY,
      version: 2,
      partialize: (s) => ({ cvs: s.cvs, activeId: s.activeId }),
      // v1 stored a single CV as { cv }.
      migrate: (persisted, version) => {
        if (version < 2) {
          const cv = (persisted as { cv?: CV | null } | undefined)?.cv;
          return { cvs: cv ? [cv] : [], activeId: cv?.id ?? null };
        }
        return persisted;
      },
      merge: (persisted, current) => {
        const state = persisted as { cvs?: unknown[]; activeId?: unknown } | undefined;
        if (!state || !Array.isArray(state.cvs)) return current;

        const cvs: CV[] = [];
        const unreadable: unknown[] = [];
        for (const raw of state.cvs) {
          const result = cvSchema.safeParse(migrateCv(structuredClone(raw)));
          if (result.success) cvs.push(result.data);
          else unreadable.push(raw);
        }
        // Keep unreadable data instead of silently dropping it.
        if (unreadable.length) {
          try {
            localStorage.setItem(BACKUP_KEY, JSON.stringify(unreadable));
          } catch {
            /* storage unavailable */
          }
        }
        const activeId = cvs.some((cv) => cv.id === state.activeId) ? (state.activeId as string) : (cvs[0]?.id ?? null);
        return { ...current, cvs, activeId };
      },
    },
  ),
);

export function useActiveCv(): CV | null {
  return useCvStore((s) => s.cvs.find((cv) => cv.id === s.activeId) ?? null);
}

export function getActiveCv(): CV | null {
  const { cvs, activeId } = useCvStore.getState();
  return cvs.find((cv) => cv.id === activeId) ?? null;
}
