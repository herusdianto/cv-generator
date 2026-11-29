import type { ReactNode } from 'react';
import { getDictionary } from '../../i18n';
import { cleanList, formatYearMonth } from '../../lib/format';
import type { CV, SectionKey } from '../../types/cv';
import { filledItems, visibleSections } from './sections';
import { contactItems, SECTION_BODIES, type BodyProps } from './shared';

/** Short sections that go in the sidebar; everything else goes in the main column. */
export const MODERN_SIDEBAR: readonly SectionKey[] = ['skills', 'languages', 'certifications'];

/**
 * Two columns: a tinted sidebar (contact, skills, languages, certifications) and a main column.
 * The sidebar tint is a background on the paper itself (see .cv-modern in print.css),
 * so it runs the full height of every printed page.
 */
export function ModernTemplate({ cv }: { cv: CV }) {
  const t = getDictionary(cv.meta.locale);
  const { basics } = cv;
  const sections = visibleSections(cv);
  const side = sections.filter((k) => MODERN_SIDEBAR.includes(k));
  const main = sections.filter((k) => !MODERN_SIDEBAR.includes(k));
  const contacts = contactItems(cv);

  return (
    <div className="grid grid-cols-[33%_67%]">
      <aside className="px-[7mm] [overflow-wrap:anywhere]">
        {basics.photo && (
          <img src={basics.photo} alt="" className="mx-auto mb-[1.4em] size-[32mm] rounded-full object-cover" />
        )}
        {contacts.length > 0 && (
          <SideSection title={t.contact}>
            <ul className="space-y-[0.3em]">
              {contacts.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </SideSection>
        )}
        {side.map((key) => {
          const Body = SIDEBAR_BODIES[key as keyof typeof SIDEBAR_BODIES];
          return (
            <SideSection key={key} title={t.sections[key]}>
              <Body cv={cv} t={t} />
            </SideSection>
          );
        })}
      </aside>

      <div className="px-[9mm]">
        <header className="mb-[0.6em]">
          <h1 className="text-[2.4em] leading-tight font-bold tracking-tight">{basics.fullName || t.yourName}</h1>
          {basics.headline && (
            <p className="text-[1.25em] font-medium" style={{ color: 'var(--cv-accent)' }}>
              {basics.headline}
            </p>
          )}
        </header>
        {main.map((key) => {
          const Body = SECTION_BODIES[key];
          return (
            <section key={key} className="mt-[1.2em]">
              <h2 className="cv-section-title mb-[0.5em] flex items-center gap-[0.6em] text-[1.1em] font-bold">
                <span aria-hidden className="h-[0.9em] w-[0.25em] rounded-full" style={{ background: 'var(--cv-accent)' }} />
                {t.sections[key]}
              </h2>
              <Body cv={cv} t={t} />
            </section>
          );
        })}
      </div>
    </div>
  );
}

function SideSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-[1.3em]">
      <h2
        className="cv-section-title mb-[0.45em] text-[0.85em] font-bold tracking-[0.12em] uppercase"
        style={{ color: 'var(--cv-accent)' }}
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

const SIDEBAR_BODIES = {
  skills: ({ cv }: BodyProps) =>
    filledItems.skills(cv).map((s) => (
      <div key={s.id} className="avoid-break mb-[0.55em] last:mb-0">
        {s.name && <p className="font-semibold">{s.name}</p>}
        <p>{cleanList(s.keywords).join(', ')}</p>
      </div>
    )),
  languages: ({ cv }: BodyProps) => (
    <ul className="space-y-[0.2em]">
      {filledItems.languages(cv).map((l) => (
        <li key={l.id}>
          <span className="font-semibold">{l.name}</span>
          {l.fluency && <span className="text-neutral-600"> — {l.fluency}</span>}
        </li>
      ))}
    </ul>
  ),
  certifications: ({ cv, t }: BodyProps) =>
    filledItems.certifications(cv).map((c) => (
      <div key={c.id} className="avoid-break mb-[0.55em] last:mb-0">
        <p className="font-semibold">{c.url ? <a href={c.url}>{c.name}</a> : c.name}</p>
        <p className="text-neutral-600">{[c.issuer, formatYearMonth(c.date, t)].filter(Boolean).join(' · ')}</p>
      </div>
    )),
};
