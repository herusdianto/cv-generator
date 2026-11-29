import { describe, expect, it } from 'vitest';
import { id } from '../i18n/id';
import { cleanList, displayUrl, formatDateRange, formatYearMonth } from './format';

describe('format', () => {
  it('formats year-month values', () => {
    expect(formatYearMonth('2022-03')).toBe('Mar 2022');
    expect(formatYearMonth('')).toBe('');
    expect(formatYearMonth('2022')).toBe('2022');
  });

  it('formats date ranges', () => {
    expect(formatDateRange('2020-01', '2022-12')).toBe('Jan 2020 – Dec 2022');
    expect(formatDateRange('2020-01', '2022-12', true)).toBe('Jan 2020 – Present');
    expect(formatDateRange('2020-01', '')).toBe('Jan 2020');
    expect(formatDateRange('', '')).toBe('');
  });

  it('uses the CV language for months and "Present"', () => {
    expect(formatYearMonth('2022-05', id)).toBe('Mei 2022');
    expect(formatDateRange('2020-08', '', true, id)).toBe('Agu 2020 – Sekarang');
  });

  it('shortens URLs for display', () => {
    expect(displayUrl('https://www.example.com/me/')).toBe('example.com/me');
  });

  it('cleans list entries', () => {
    expect(cleanList([' a ', '', '  ', 'b'])).toEqual(['a', 'b']);
  });
});
