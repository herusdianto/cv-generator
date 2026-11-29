import { describe, expect, it } from 'vitest';
import { createEmptyCv } from '../../data/defaults';
import { createSampleCv } from '../../data/sampleCv';
import { cvFileBaseName, parseCvJson, serializeCv } from './jsonIO';

describe('parseCvJson', () => {
  it('round-trips a serialized CV', () => {
    const cv = createSampleCv();
    const result = parseCvJson(serializeCv(cv));
    expect(result).toEqual({ ok: true, cv });
  });

  it('accepts a blank CV', () => {
    expect(parseCvJson(serializeCv(createEmptyCv())).ok).toBe(true);
  });

  it('rejects invalid JSON', () => {
    expect(parseCvJson('{ nope')).toEqual({ ok: false, error: 'The file is not valid JSON.', reason: { code: 'invalidJson' } });
  });

  it('rejects files from a newer format version', () => {
    const result = parseCvJson(JSON.stringify({ ...createEmptyCv(), version: 99 }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/newer version/);
  });

  it('reports the path of invalid fields', () => {
    const cv = createEmptyCv();
    cv.basics.email = 'not-an-email';
    const result = parseCvJson(serializeCv(cv));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('basics.email');
  });

  it('upgrades files saved before line spacing existed', () => {
    const old = JSON.parse(serializeCv(createEmptyCv()));
    delete old.meta.theme.lineHeight;
    const result = parseCvJson(JSON.stringify(old));
    expect(result.ok && result.cv.meta.theme.lineHeight).toBe(1.45);
  });

  it('upgrades files saved before skill levels existed', () => {
    const old = JSON.parse(serializeCv(createSampleCv()));
    for (const skill of old.skills) delete skill.level;
    const result = parseCvJson(JSON.stringify(old));
    expect(result.ok && result.cv.skills.every((s) => s.level === 0)).toBe(true);
  });

  it('drops unknown keys', () => {
    const result = parseCvJson(JSON.stringify({ ...createEmptyCv(), extra: true }));
    expect(result.ok && 'extra' in result.cv).toBe(false);
  });
});

describe('cvFileBaseName', () => {
  it('builds a file-safe name', () => {
    const cv = createEmptyCv();
    expect(cvFileBaseName(cv)).toBe('CV');
    cv.basics.fullName = '  José  da Silva ';
    expect(cvFileBaseName(cv)).toBe('CV-Jose-da-Silva');
  });
});
