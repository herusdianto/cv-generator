import type { SectionKey } from '../types/cv';

/** Text printed on the CV itself. The app interface stays in English. */
export interface CvDictionary {
  sections: Record<SectionKey, string>;
  months: readonly string[];
  present: string;
  contact: string;
  phone: string;
  email: string;
  address: string;
  gpa: string;
  tech: string;
  yourName: string;
}
