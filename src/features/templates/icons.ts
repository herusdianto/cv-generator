/**
 * Small icon shapes shared by the HTML templates and the PDF document, on a 24×24 grid.
 * Outline shapes are adapted from Lucide (ISC license); `sparkle` is a simple filled 4-point star.
 */
export type IconShape =
  | { kind: 'path'; d: string }
  | { kind: 'circle'; cx: number; cy: number; r: number }
  | { kind: 'rect'; x: number; y: number; width: number; height: number; rx: number };

export interface IconDef {
  /** Stroked outline icons vs. filled marks. */
  filled?: boolean;
  shapes: IconShape[];
}

export const ICONS = {
  phone: {
    shapes: [
      {
        kind: 'path',
        d: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z',
      },
    ],
  },
  email: {
    shapes: [
      { kind: 'rect', x: 2, y: 4, width: 20, height: 16, rx: 2 },
      { kind: 'path', d: 'm22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7' },
    ],
  },
  location: {
    shapes: [
      { kind: 'path', d: 'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z' },
      { kind: 'circle', cx: 12, cy: 10, r: 3 },
    ],
  },
  link: {
    shapes: [
      { kind: 'path', d: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71' },
      { kind: 'path', d: 'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71' },
    ],
  },
  sparkle: {
    filled: true,
    shapes: [{ kind: 'path', d: 'M12 1.5 13.9 10.1 22.5 12 13.9 13.9 12 22.5 10.1 13.9 1.5 12 10.1 10.1Z' }],
  },
} satisfies Record<string, IconDef>;

export type IconName = keyof typeof ICONS;

/** Icon for a contact entry (see contactEntries). */
export function contactIcon(key: string): IconName {
  if (key === 'phone' || key === 'email' || key === 'location') return key;
  return 'link';
}
