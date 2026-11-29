import type { ReactNode } from 'react';
import { getDictionary } from '../../i18n';
import { cleanList, formatDateRange, formatYearMonth } from '../../lib/format';
import type { CV, SectionKey } from '../../types/cv';
import { Icon } from './Icon';
import { contactIcon } from './icons';
import { contactEntries, filledItems, SIDEBAR_SECTIONS, visibleSections } from './sections';
import { SECTION_BODIES, type BodyProps } from './shared';

const SIDE: readonly SectionKey[] = SIDEBAR_SECTIONS.tiles ?? [];

/**
 * Soft gray page with white rounded cards: a header card (photo, name, contact chips), then a
 * wide column and a narrow column of section cards. Skills are shown as pills.
 */
export function TilesTemplate({ cv }: { cv: CV }) {
  const t = getDictionary(cv.meta.locale);
  const { basics } = cv;
  const sections = visibleSections(cv);
  const side = sections.filter((k) => SIDE.includes(k));
  const main = sections.filter((k) => !SIDE.includes(k));
  const contacts = contactEntries(cv);

  return (
    <div className="text-neutral-700">
      <header className="mb-[4mm] flex items-center gap-[5mm] rounded-[3mm] bg-white p-[5mm]">
        {basics.photo && <img src={basics.photo} alt="" className="size-[26mm] shrink-0 rounded-[2.5mm] object-cover" />}
        <div className="min-w-0 flex-1">
          <h1 className="text-[2.2em] leading-tight font-extrabold text-neutral-900">{basics.fullName || t.yourName}</h1>
          {basics.headline && (
            <p className="text-[1.1em] font-semibold" style={{ color: 'var(--cv-accent)' }}>
              {basics.headline}
            </p>
          )}
          {contacts.length > 0 && (
            <ul className="mt-[0.6em] flex flex-wrap gap-[0.4em]">
              {contacts.map((c) => (
                <li
                  key={c.key}
                  className="flex items-center gap-[0.4em] rounded-full px-[0.7em] py-[0.15em] text-[0.9em]"
                  style={{ background: 'var(--cv-tint)', color: 'var(--cv-accent)' }}
                >
                  <Icon name={contactIcon(c.key)} className="size-[0.95em]" />
                  {c.href ? <a href={c.href}>{c.text}</a> : c.text}
                </li>
              ))}
            </ul>
          )}
        </div>
      </header>

      <div className="grid grid-cols-[1fr_36%] items-start gap-[4mm]">
        <div className="min-w-0 space-y-[4mm]">
          {main.map((key) => {
            const Body = MAIN_BODIES[key as keyof typeof MAIN_BODIES] ?? SECTION_BODIES[key];
            return (
              <Card key={key} title={t.sections[key]}>
                <Body cv={cv} t={t} />
              </Card>
            );
          })}
        </div>
        <div className="min-w-0 space-y-[4mm] [overflow-wrap:anywhere]">
          {side.map((key) => {
            const Body = SIDE_BODIES[key as keyof typeof SIDE_BODIES] ?? SECTION_BODIES[key];
            return (
              <Card key={key} title={t.sections[key]}>
                <Body cv={cv} t={t} />
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-[3mm] bg-white p-[5mm]">
      <h2 className="cv-section-title mb-[0.7em] flex items-center gap-[0.5em] text-[0.95em] font-bold tracking-[0.08em] uppercase" style={{ color: 'var(--cv-accent)' }}>
        <span aria-hidden className="size-[0.55em] rounded-full" style={{ background: 'var(--cv-accent)' }} />
        {title}
      </h2>
      {children}
    </section>
  );
}

function Pills({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-[0.35em]">
      {items.map((k, i) => (
        <li key={i} className="rounded-full px-[0.65em] py-[0.1em] text-[0.9em]" style={{ background: 'var(--cv-tint)', color: 'var(--cv-accent)' }}>
          {k}
        </li>
      ))}
    </ul>
  );
}

const MAIN_BODIES = {
  experience: ({ cv, t }: BodyProps) =>
    filledItems.experience(cv).map((e) => {
      const highlights = cleanList(e.highlights);
      return (
        <article key={e.id} className="avoid-break mb-[0.9em] border-b border-neutral-100 pb-[0.9em] last:mb-0 last:border-0 last:pb-0">
          <div className="flex items-baseline justify-between gap-[1em]">
            <h3 className="font-bold text-neutral-900">{e.position}</h3>
            <span className="shrink-0 text-[0.92em] text-neutral-500">{formatDateRange(e.startDate, e.endDate, e.current, t)}</span>
          </div>
          {(e.company || e.location) && (
            <p className="font-medium" style={{ color: 'var(--cv-accent)' }}>
              {[e.company, e.location].filter(Boolean).join(' · ')}
            </p>
          )}
          {highlights.length > 0 && (
            <ul className="mt-[0.25em] list-disc pl-[1.2em]">
              {highlights.map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          )}
        </article>
      );
    }),
};

const SIDE_BODIES = {
  skills: ({ cv }: BodyProps) =>
    filledItems.skills(cv).map((s) => (
      <div key={s.id} className="avoid-break mb-[0.7em] last:mb-0">
        {s.name && <p className="mb-[0.3em] font-semibold text-neutral-900">{s.name}</p>}
        <Pills items={cleanList(s.keywords)} />
      </div>
    )),
  languages: ({ cv }: BodyProps) =>
    filledItems.languages(cv).map((l) => (
      <div key={l.id} className="flex justify-between gap-[1em]">
        <span className="font-semibold text-neutral-900">{l.name}</span>
        <span className="text-neutral-500">{l.fluency}</span>
      </div>
    )),
  education: ({ cv, t }: BodyProps) =>
    filledItems.education(cv).map((e) => (
      <div key={e.id} className="avoid-break mb-[0.7em] last:mb-0">
        <p className="font-semibold text-neutral-900">{[e.degree, e.field].filter(Boolean).join(', ')}</p>
        {e.institution && <p>{e.institution}</p>}
        <p className="text-[0.92em] text-neutral-500">
          {[formatDateRange(e.startDate, e.endDate, false, t), e.gpa && `${t.gpa} ${e.gpa}`].filter(Boolean).join(' · ')}
        </p>
      </div>
    )),
  certifications: ({ cv, t }: BodyProps) =>
    filledItems.certifications(cv).map((c) => (
      <div key={c.id} className="avoid-break mb-[0.6em] last:mb-0">
        <p className="font-semibold text-neutral-900">{c.url ? <a href={c.url}>{c.name}</a> : c.name}</p>
        <p className="text-[0.92em] text-neutral-500">{[c.issuer, formatYearMonth(c.date, t)].filter(Boolean).join(' · ')}</p>
      </div>
    )),
};
