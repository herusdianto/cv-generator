import type { CVMeta } from '../types/cv';
import { en } from './en';
import { id } from './id';
import type { CvDictionary } from './types';

export type { CvDictionary } from './types';
export type Locale = CVMeta['locale'];

export const LOCALES: { key: Locale; label: string }[] = [
  { key: 'en', label: 'English' },
  { key: 'id', label: 'Bahasa Indonesia' },
];

const DICTIONARIES: Record<Locale, CvDictionary> = { en, id };

export function getDictionary(locale: Locale): CvDictionary {
  return DICTIONARIES[locale] ?? en;
}
