import { describe, expect, it } from 'vitest';
import { createEmptyCv } from '../../data/defaults';
import { createSampleCv } from '../../data/sampleCv';
import { visibleSections } from './sections';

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
