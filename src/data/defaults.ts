import { CV_SCHEMA_VERSION, DEFAULT_LINE_HEIGHT, SECTION_KEYS } from '../schema/cv.schema';
import { newId } from '../lib/id';
import type {
  Certification,
  CV,
  CVMeta,
  Education,
  Experience,
  Language,
  Link,
  Project,
  Skill,
} from '../types/cv';

export function createMeta(): CVMeta {
  return {
    title: 'Untitled CV',
    template: 'classic',
    paperSize: 'A4',
    theme: { accent: '#1f4e79', font: 'Inter', fontSize: 10, lineHeight: DEFAULT_LINE_HEIGHT },
    sectionOrder: [...SECTION_KEYS],
    hiddenSections: [],
    locale: 'en',
    updatedAt: new Date().toISOString(),
  };
}

export function createEmptyCv(): CV {
  return {
    version: CV_SCHEMA_VERSION,
    id: newId(),
    meta: createMeta(),
    basics: {
      fullName: '',
      headline: '',
      email: '',
      phone: '',
      location: '',
      photo: '',
      summary: '',
      links: [],
    },
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    languages: [],
  };
}

export const newLink = (): Link => ({ id: newId(), label: '', url: '' });

export const newExperience = (): Experience => ({
  id: newId(),
  company: '',
  position: '',
  location: '',
  startDate: '',
  endDate: '',
  current: false,
  highlights: [],
});

export const newEducation = (): Education => ({
  id: newId(),
  institution: '',
  degree: '',
  field: '',
  startDate: '',
  endDate: '',
  gpa: '',
});

export const newSkill = (): Skill => ({ id: newId(), name: '', keywords: [], level: 0 });

export const newProject = (): Project => ({
  id: newId(),
  name: '',
  description: '',
  url: '',
  tech: [],
});

export const newCertification = (): Certification => ({
  id: newId(),
  name: '',
  issuer: '',
  date: '',
  url: '',
});

export const newLanguage = (): Language => ({ id: newId(), name: '', fluency: '' });
