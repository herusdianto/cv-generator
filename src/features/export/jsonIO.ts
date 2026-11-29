import { CV_SCHEMA_VERSION, cvSchema, migrateCv } from '../../schema/cv.schema';
import { slugify } from '../../lib/format';
import type { CV } from '../../types/cv';

export type ParseError =
  | { code: 'invalidJson' }
  | { code: 'newerVersion'; version: number }
  | { code: 'invalidCv'; details: string };

/** `error` is an English message; `reason` lets the UI show it in another language. */
export type ParseResult = { ok: true; cv: CV } | { ok: false; error: string; reason: ParseError };

export function serializeCv(cv: CV): string {
  return JSON.stringify(cv, null, 2);
}

/** Parses and validates a CV JSON file. Returns a readable error instead of throwing. */
export function parseCvJson(text: string): ParseResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: 'The file is not valid JSON.', reason: { code: 'invalidJson' } };
  }

  const version = (raw as { version?: unknown } | null)?.version;
  if (typeof version === 'number' && version > CV_SCHEMA_VERSION) {
    return {
      ok: false,
      error: `This file was made by a newer version of the app (format v${version}).`,
      reason: { code: 'newerVersion', version },
    };
  }

  const result = cvSchema.safeParse(migrateCv(raw));
  if (!result.success) {
    const details = result.error.issues
      .slice(0, 3)
      .map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`)
      .join('; ');
    return { ok: false, error: `This is not a valid CV file. ${details}`, reason: { code: 'invalidCv', details } };
  }
  return { ok: true, cv: result.data };
}

export function cvFileBaseName(cv: CV): string {
  const name = slugify(cv.basics.fullName);
  return name ? `CV-${name}` : 'CV';
}

export function downloadCvJson(cv: CV): void {
  const blob = new Blob([serializeCv(cv)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${cvFileBaseName(cv)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
