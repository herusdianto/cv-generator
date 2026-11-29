import { SECTION_KEYS } from '../../schema/cv.schema';
import { displayUrl } from '../../lib/format';
import type { CV, SectionKey, TemplateKey } from '../../types/cv';

/** Sections a two-column template puts in its sidebar; the rest go in the main column. */
export const SIDEBAR_SECTIONS: Partial<Record<TemplateKey, readonly SectionKey[]>> = {
  modern: ['skills', 'languages', 'certifications'],
  timeline: ['education', 'skills', 'languages', 'certifications'],
  bold: ['skills', 'languages'],
  wave: ['skills', 'languages', 'certifications'],
  creative: ['skills', 'languages', 'certifications'],
  frame: ['skills', 'languages', 'certifications'],
  slate: ['education', 'languages', 'certifications'],
  studio: ['education', 'certifications'],
  arch: ['skills', 'languages'],
  tiles: ['skills', 'languages', 'education', 'certifications'],
};

export interface ContactEntry {
  key: string;
  text: string;
  href?: string;
}

/** Contact line entries, shared by the HTML templates and the PDF document. */
export function contactEntries(cv: CV): ContactEntry[] {
  const { basics } = cv;
  const entries: ContactEntry[] = [];
  if (basics.email) entries.push({ key: 'email', text: basics.email, href: `mailto:${basics.email}` });
  if (basics.phone) entries.push({ key: 'phone', text: basics.phone, href: `tel:${basics.phone.replace(/\s+/g, '')}` });
  if (basics.location) entries.push({ key: 'location', text: basics.location });
  for (const link of basics.links) {
    if (link.url) entries.push({ key: link.id, text: displayUrl(link.url), href: link.url });
    else if (link.label) entries.push({ key: link.id, text: link.label });
  }
  return entries;
}

/** Two-column contact grids give long entries (usually the email) a full row. */
export const isLongContact = (entry: ContactEntry) => entry.text.length > 18;

/**
 * Whole years from the earliest experience start to the latest end (or today for current roles).
 * Returns 0 when there are no dated roles.
 */
export function yearsOfExperience(cv: CV, now = new Date()): number {
  const toMonths = (ym: string) => {
    const m = /^(\d{4})-(\d{2})$/.exec(ym);
    return m ? Number(m[1]) * 12 + Number(m[2]) - 1 : null;
  };
  const nowMonths = now.getFullYear() * 12 + now.getMonth();
  let first = Infinity;
  let last = -Infinity;
  for (const e of cv.experience) {
    const start = toMonths(e.startDate);
    if (start === null) continue;
    const end = e.current ? nowMonths : (toMonths(e.endDate) ?? start);
    first = Math.min(first, start);
    last = Math.max(last, end);
  }
  return Number.isFinite(first) ? Math.max(0, Math.floor((last - first) / 12)) : 0;
}

/** Items worth printing in each list section (blank items added in the editor are skipped). */
export const filledItems = {
  experience: (cv: CV) => cv.experience.filter((e) => e.position.trim() || e.company.trim()),
  education: (cv: CV) => cv.education.filter((e) => e.institution.trim() || e.degree.trim()),
  skills: (cv: CV) => cv.skills.filter((s) => s.name.trim() || s.keywords.some((k) => k.trim())),
  projects: (cv: CV) => cv.projects.filter((p) => p.name.trim()),
  certifications: (cv: CV) => cv.certifications.filter((c) => c.name.trim()),
  languages: (cv: CV) => cv.languages.filter((l) => l.name.trim()),
};

export function hasContent(cv: CV, key: SectionKey): boolean {
  if (key === 'summary') return cv.basics.summary.trim() !== '';
  return filledItems[key](cv).length > 0;
}

/** Every section key in the user's order, with any missing keys appended. */
export function orderedSections(order: SectionKey[]): SectionKey[] {
  return [...new Set([...order, ...SECTION_KEYS])];
}

/** Sections in the user's order, minus hidden and empty ones. */
export function visibleSections(cv: CV): SectionKey[] {
  return orderedSections(cv.meta.sectionOrder).filter(
    (k) => !cv.meta.hiddenSections.includes(k) && hasContent(cv, k),
  );
}
