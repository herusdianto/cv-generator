import { SECTION_KEYS } from '../../schema/cv.schema';
import type { CV, SectionKey } from '../../types/cv';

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
