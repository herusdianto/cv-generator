import { z } from 'zod';

export const CV_SCHEMA_VERSION = 1;

export const SECTION_KEYS = [
  'summary',
  'experience',
  'education',
  'skills',
  'projects',
  'certifications',
  'languages',
] as const;

export const TEMPLATE_KEYS = ['classic', 'modern', 'minimal', 'timeline', 'bold', 'wave', 'creative', 'frame', 'slate', 'studio', 'arch', 'executive', 'tiles', 'terminal', 'ribbon'] as const;
export const PAPER_SIZES = ['A4', 'Letter'] as const;

export const sectionKeySchema = z.enum(SECTION_KEYS);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const YEAR_MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

// Every text field may be empty while the user is still typing; only non-empty values are checked.
const optionalEmail = z
  .string()
  .refine((v) => v === '' || EMAIL_RE.test(v), 'Enter a valid email address');
const optionalUrl = z
  .string()
  .refine((v) => v === '' || isHttpUrl(v), 'Enter a full URL, e.g. https://example.com');
const yearMonth = z
  .string()
  .refine((v) => v === '' || YEAR_MONTH_RE.test(v), 'Use the YYYY-MM format');
const photo = z
  .string()
  .refine((v) => v === '' || v.startsWith('data:image/'), 'Photo must be an embedded image');

const id = z.string().min(1);

export const linkSchema = z.object({ id, label: z.string(), url: optionalUrl });

export const experienceSchema = z.object({
  id,
  company: z.string(),
  position: z.string(),
  location: z.string(),
  startDate: yearMonth,
  endDate: yearMonth,
  current: z.boolean(),
  highlights: z.array(z.string()),
});

export const educationSchema = z.object({
  id,
  institution: z.string(),
  degree: z.string(),
  field: z.string(),
  startDate: yearMonth,
  endDate: yearMonth,
  gpa: z.string(),
});

export const skillSchema = z.object({
  id,
  name: z.string(),
  keywords: z.array(z.string()),
  /** 0 = no level shown; 1–5 draws a bar in templates that support it (Wave). */
  level: z.number().int().min(0).max(5),
});

export const projectSchema = z.object({
  id,
  name: z.string(),
  description: z.string(),
  url: optionalUrl,
  tech: z.array(z.string()),
});

export const certificationSchema = z.object({
  id,
  name: z.string(),
  issuer: z.string(),
  date: yearMonth,
  url: optionalUrl,
});

export const languageSchema = z.object({ id, name: z.string(), fluency: z.string() });

export const metaSchema = z.object({
  title: z.string(),
  template: z.enum(TEMPLATE_KEYS),
  paperSize: z.enum(PAPER_SIZES),
  theme: z.object({
    accent: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a hex color like #1f4e79'),
    font: z.string(),
    fontSize: z.number().min(8).max(14),
    lineHeight: z.number().min(1).max(2),
  }),
  sectionOrder: z.array(sectionKeySchema),
  hiddenSections: z.array(sectionKeySchema),
  locale: z.enum(['id', 'en']),
  updatedAt: z.string(),
});

export const cvSchema = z.object({
  version: z.literal(CV_SCHEMA_VERSION),
  id,
  meta: metaSchema,
  basics: z.object({
    fullName: z.string(),
    headline: z.string(),
    email: optionalEmail,
    phone: z.string(),
    location: z.string(),
    photo,
    summary: z.string(),
    links: z.array(linkSchema),
  }),
  experience: z.array(experienceSchema),
  education: z.array(educationSchema),
  skills: z.array(skillSchema),
  projects: z.array(projectSchema),
  certifications: z.array(certificationSchema),
  languages: z.array(languageSchema),
});

export const DEFAULT_LINE_HEIGHT = 1.45;

/**
 * Upgrades older saved/imported data in place before validation.
 * Additive changes within format v1 are handled here, so existing CVs keep loading.
 */
export function migrateCv(raw: unknown): unknown {
  if (!raw || typeof raw !== 'object') return raw;
  const cv = raw as { meta?: { theme?: Record<string, unknown> }; skills?: unknown };
  const theme = cv.meta?.theme;
  if (theme && typeof theme === 'object' && theme.lineHeight === undefined) {
    theme.lineHeight = DEFAULT_LINE_HEIGHT;
  }
  if (Array.isArray(cv.skills)) {
    for (const skill of cv.skills) {
      if (skill && typeof skill === 'object' && (skill as { level?: unknown }).level === undefined) {
        (skill as { level: number }).level = 0;
      }
    }
  }
  return raw;
}
