import type { z } from 'zod';
import type {
  certificationSchema,
  cvSchema,
  educationSchema,
  experienceSchema,
  languageSchema,
  linkSchema,
  metaSchema,
  projectSchema,
  sectionKeySchema,
  skillSchema,
} from '../schema/cv.schema';

// Types are derived from the Zod schema so the form, store, and JSON import share one definition.
export type CV = z.infer<typeof cvSchema>;
export type CVMeta = z.infer<typeof metaSchema>;
export type SectionKey = z.infer<typeof sectionKeySchema>;
export type Link = z.infer<typeof linkSchema>;
export type Experience = z.infer<typeof experienceSchema>;
export type Education = z.infer<typeof educationSchema>;
export type Skill = z.infer<typeof skillSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Certification = z.infer<typeof certificationSchema>;
export type Language = z.infer<typeof languageSchema>;
export type PaperSize = CVMeta['paperSize'];
export type TemplateKey = CVMeta['template'];
