import { en } from '../i18n/en';
import type { CvDictionary } from '../i18n/types';

type DateWords = Pick<CvDictionary, 'months' | 'present'>;

/** "2022-03" -> "Mar 2022" (month names from the dictionary). Non YYYY-MM input is returned unchanged. */
export function formatYearMonth(value: string, words: DateWords = en): string {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return value;
  const month = words.months[Number(match[2]) - 1];
  return month ? `${month} ${match[1]}` : value;
}

export function formatDateRange(start: string, end: string, current = false, words: DateWords = en): string {
  const from = formatYearMonth(start, words);
  const to = current ? words.present : formatYearMonth(end, words);
  if (from && to) return `${from} – ${to}`;
  return from || to;
}

/** "https://www.example.com/me/" -> "example.com/me" */
export function displayUrl(url: string): string {
  return url.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '');
}

/** Trims list entries (lines or comma-separated values) and drops empty ones. */
export function cleanList(values: string[]): string[] {
  return values.map((v) => v.trim()).filter(Boolean);
}

export function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
