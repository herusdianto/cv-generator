import type { ReactNode } from 'react';
import { getDictionary } from '../../i18n';
import { cleanList, displayUrl, formatDateRange, formatYearMonth, slugify } from '../../lib/format';
import type { CV } from '../../types/cv';
import { contactEntries, filledItems, visibleSections } from './sections';
import { type BodyProps } from './shared';

/** Monospace stack used by this template whatever body font is chosen. */
export const MONO = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';

/** Editor-like colors (fixed, so the code look reads the same with any accent). */
export const TERM = {
  text: '#c9d1d9',
  comment: '#8b949e',
  prompt: '#7ee787',
  string: '#e3b341',
  bar: '#161b22',
  rule: '#30363d',
};

/**
 * A code-editor look for developers: dark page, monospace text, a title bar with three dots,
 * `$ whoami` before the name, `##` headings, and skills written like code.
 */
export function TerminalTemplate({ cv }: { cv: CV }) {
  const t = getDictionary(cv.meta.locale);
  const { basics } = cv;
  const contacts = contactEntries(cv);
  const file = `~/cv/${slugify(basics.fullName || 'cv').toLowerCase() || 'cv'}.md`;

  return (
    <div className="text-[0.95em]" style={{ fontFamily: MONO, color: TERM.text }}>
      <div className="mb-[1.4em] flex items-center gap-[0.5em] rounded-[2mm] px-[0.9em] py-[0.55em]" style={{ background: TERM.bar }}>
        {['#ff5f57', '#febc2e', '#28c840'].map((color) => (
          <span key={color} aria-hidden className="size-[0.75em] rounded-full" style={{ background: color }} />
        ))}
        <span className="ml-[0.8em]" style={{ color: TERM.comment }}>
          {file}
        </span>
      </div>

      <header className="flex items-start gap-[5mm]">
        <div className="min-w-0 flex-1">
          <p style={{ color: TERM.comment }}>
            <span style={{ color: TERM.prompt }}>$</span> whoami
          </p>
          <h1 className="text-[2.1em] leading-tight font-bold text-white">{basics.fullName || t.yourName}</h1>
          {basics.headline && <p style={{ color: 'var(--cv-term-hi)' }}># {basics.headline}</p>}
          {contacts.length > 0 && (
            <div className="mt-[0.7em] grid grid-cols-[auto_1fr] gap-x-[0.8em] [overflow-wrap:anywhere]">
              {contacts.map((c) => (
                <Kv key={c.key} k={c.key === 'phone' || c.key === 'email' || c.key === 'location' ? c.key : 'link'}>
                  {c.href ? <a href={c.href}>"{c.text}"</a> : `"${c.text}"`}
                </Kv>
              ))}
            </div>
          )}
        </div>
        {basics.photo && <img src={basics.photo} alt="" className="size-[26mm] shrink-0 rounded-[2mm] object-cover" />}
      </header>

      {visibleSections(cv).map((key) => {
        const Body = BODIES[key];
        return (
          <section key={key} className="mt-[1.4em]">
            <h2 className="cv-section-title mb-[0.6em] border-b pb-[0.25em] text-[1.1em] font-bold text-white" style={{ borderColor: TERM.rule }}>
              <span style={{ color: 'var(--cv-term-hi)' }}>##</span> {t.sections[key].toLowerCase()}
            </h2>
            <Body cv={cv} t={t} />
          </section>
        );
      })}
    </div>
  );
}

function Kv({ k, children }: { k: string; children: ReactNode }) {
  return (
    <>
      <span style={{ color: 'var(--cv-term-hi)' }}>{k}:</span>
      <span style={{ color: TERM.string }}>{children}</span>
    </>
  );
}

function Comment({ children }: { children: ReactNode }) {
  return <p style={{ color: TERM.comment }}>// {children}</p>;
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="mt-[0.2em]">
      {items.map((h, i) => (
        <li key={i} className="grid grid-cols-[1.4em_1fr]">
          <span aria-hidden style={{ color: TERM.prompt }}>
            {'>'}
          </span>
          <span>{h}</span>
        </li>
      ))}
    </ul>
  );
}

const BODIES = {
  summary: ({ cv }: BodyProps) => <p className="whitespace-pre-line">{cv.basics.summary.trim()}</p>,
  experience: ({ cv, t }: BodyProps) =>
    filledItems.experience(cv).map((e) => (
      <article key={e.id} className="avoid-break mb-[0.9em] last:mb-0">
        <h3 className="font-bold text-white">
          {e.position}
          {e.company && (
            <>
              {' '}
              <span style={{ color: 'var(--cv-term-hi)' }}>@</span> {e.company}
            </>
          )}
        </h3>
        <Comment>{[formatDateRange(e.startDate, e.endDate, e.current, t), e.location].filter(Boolean).join(' · ')}</Comment>
        <Bullets items={cleanList(e.highlights)} />
      </article>
    )),
  education: ({ cv, t }: BodyProps) =>
    filledItems.education(cv).map((e) => (
      <article key={e.id} className="avoid-break mb-[0.7em] last:mb-0">
        <h3 className="font-bold text-white">{[e.degree, e.field].filter(Boolean).join(', ')}</h3>
        <Comment>{[e.institution, formatDateRange(e.startDate, e.endDate, false, t), e.gpa && `${t.gpa} ${e.gpa}`].filter(Boolean).join(' · ')}</Comment>
      </article>
    )),
  skills: ({ cv }: BodyProps) =>
    filledItems.skills(cv).map((s) => (
      <p key={s.id} className="mb-[0.2em] last:mb-0">
        <span style={{ color: 'var(--cv-term-hi)' }}>{slugify(s.name || 'skills').toLowerCase()}</span>
        <span style={{ color: TERM.comment }}>: [</span>
        {cleanList(s.keywords).map((k, i, all) => (
          <span key={i}>
            <span style={{ color: TERM.string }}>"{k}"</span>
            {i < all.length - 1 && <span style={{ color: TERM.comment }}>, </span>}
          </span>
        ))}
        <span style={{ color: TERM.comment }}>]</span>
      </p>
    )),
  projects: ({ cv, t }: BodyProps) =>
    filledItems.projects(cv).map((p) => (
      <article key={p.id} className="avoid-break mb-[0.7em] last:mb-0">
        <h3 className="font-bold text-white">
          {p.name}
          {p.url && <span style={{ color: TERM.comment }}>{` -> ${displayUrl(p.url)}`}</span>}
        </h3>
        {p.description && <p className="whitespace-pre-line">{p.description}</p>}
        {cleanList(p.tech).length > 0 && (
          <Comment>
            {t.tech}: {cleanList(p.tech).join(', ')}
          </Comment>
        )}
      </article>
    )),
  certifications: ({ cv, t }: BodyProps) =>
    filledItems.certifications(cv).map((c) => (
      <article key={c.id} className="avoid-break mb-[0.6em] last:mb-0">
        <h3 className="font-bold text-white">{c.url ? <a href={c.url}>{c.name}</a> : c.name}</h3>
        <Comment>{[c.issuer, formatYearMonth(c.date, t)].filter(Boolean).join(' · ')}</Comment>
      </article>
    )),
  languages: ({ cv }: BodyProps) => (
    <div className="grid grid-cols-[auto_1fr] gap-x-[0.8em]">
      {filledItems.languages(cv).map((l) => (
        <Kv key={l.id} k={l.name.toLowerCase()}>
          "{l.fluency}"
        </Kv>
      ))}
    </div>
  ),
};
