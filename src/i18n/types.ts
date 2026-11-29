import type { SectionKey } from '../types/cv';

/** Text printed on the CV itself. The app interface text is in i18n/ui.ts. */
export interface CvDictionary {
  sections: Record<SectionKey, string>;
  months: readonly string[];
  present: string;
  contact: string;
  phone: string;
  email: string;
  address: string;
  /** Follows a number, e.g. "8+ years of experience". */
  yearsOfExperience: string;
  gpa: string;
  tech: string;
  yourName: string;
}
