import { describe, expect, it } from 'vitest';
import { createEmptyCv } from '../../data/defaults';
import { createSampleCv } from '../../data/sampleCv';
import { visibleSections, yearsOfExperience } from './sections';

describe('visibleSections', () => {
  it('hides empty sections', () => {
    expect(visibleSections(createEmptyCv())).toEqual([]);
  });

  it('follows sectionOrder, appends missing keys, and skips hidden ones', () => {
    const cv = createSampleCv();
    cv.meta.sectionOrder = ['skills', 'experience'];
    cv.meta.hiddenSections = ['projects'];
    expect(visibleSections(cv)).toEqual([
      'skills',
      'experience',
      'summary',
      'education',
      'certifications',
      'languages',
    ]);
  });
});

describe('yearsOfExperience', () => {
  it('spans the earliest start to the latest end, counting current roles up to now', () => {
    const cv = createSampleCv(); // 2018-07 .. present
    expect(yearsOfExperience(cv, new Date(2026, 10, 1))).toBe(8);
    cv.experience[0].current = false;
    cv.experience[0].endDate = '2023-06';
    expect(yearsOfExperience(cv, new Date(2026, 10, 1))).toBe(4);
    expect(yearsOfExperience(createEmptyCv())).toBe(0);
  });
});
