import type { ReactNode } from 'react';
import { getDictionary } from '../../i18n';
import { cleanList, formatDateRange, formatYearMonth } from '../../lib/format';
import type { CV } from '../../types/cv';
import { ARCH_SERIF } from './Arch';
import { contactEntries, filledItems, visibleSections } from './sections';
import { InlineList, SECTION_BODIES, type BodyProps } from './shared';

/**
 * Formal single column: centered serif name, double rule, centered section titles between thin
 * lines, italic dates. Real text and a single column, so it stays ATS-friendly.
 */
export function ExecutiveTemplate({ cv }: { cv: CV }) {
  const t = getDictionary(cv.meta.locale);
  const { basics } = cv;
  const contacts = contactEntries(cv).map((c) => (c.href ? <a href={c.href}>{c.text}</a> : <span>{c.text}</span>));

  return (
    <div className="text-neutral-800">
      <header className="text-center">
        {basics.photo && <img src={basics.photo} alt="" className="mx-auto mb-[0.8em] size-[22mm] rounded-full object-cover" />}
        <h1 className="text-[2.4em] leading-tight font-semibold tracking-[0.08em] text-neutral-900 uppercase" style={{ fontFamily: ARCH_SERIF }}>
          {basics.fullName || t.yourName}
        </h1>
        {basics.headline && (
          <p className="mt-[0.2em] text-[1.05em] tracking-[0.2em] uppercase" style={{ color: 'var(--cv-accent)' }}>
            {basics.headline}
          </p>
        )}
        {contacts.length > 0 && (
          <p className="mt-[0.6em] text-[0.95em] text-neutral-600">
            <InlineList items={contacts} separator="|" />
          </p>
        )}
        <div aria-hidden className="mt-[1em] border-y-[0.4mm] py-[0.5mm]" style={{ borderColor: 'var(--cv-accent)' }}>
          <div className="h-[0.2mm]" style={{ background: 'var(--cv-accent)' }} />
        </div>
      </header>

      {visibleSections(cv).map((key) => {
        const Body = BODIES[key as keyof typeof BODIES] ?? SECTION_BODIES[key];
        return (
          <section key={key} className="mt-[1.3em]">
            <Title>{t.sections[key]}</Title>
            <Body cv={cv} t={t} />
          </section>
        );
      })}
    </div>
  );
}

function Title({ children }: { children: ReactNode }) {
  return (
    <h2 className="cv-section-title mb-[0.7em] flex items-center gap-[0.8em] text-[1.1em] font-semibold tracking-[0.18em] text-neutral-900 uppercase" style={{ fontFamily: ARCH_SERIF }}>
      <span aria-hidden className="h-px flex-1 bg-neutral-300" />
      {children}
      <span aria-hidden className="h-px flex-1 bg-neutral-300" />
    </h2>
  );
}

function Entry({ title, date, sub, children }: { title: string; date: string; sub?: string; children?: ReactNode }) {
  return (
    <article className="avoid-break mb-[0.9em] last:mb-0">
      <div className="flex items-baseline justify-between gap-[1em]">
        <h3 className="text-[1.08em] font-semibold text-neutral-900" style={{ fontFamily: ARCH_SERIF }}>
          {title}
        </h3>
        {date && <span className="shrink-0 text-neutral-600 italic">{date}</span>}
      </div>
      {sub && <p className="text-neutral-600 italic">{sub}</p>}
      {children}
    </article>
  );
}

const BODIES = {
  summary: ({ cv }: BodyProps) => <p className="text-center whitespace-pre-line">{cv.basics.summary.trim()}</p>,
  experience: ({ cv, t }: BodyProps) =>
    filledItems.experience(cv).map((e) => {
      const highlights = cleanList(e.highlights);
      return (
        <Entry key={e.id} title={e.position} date={formatDateRange(e.startDate, e.endDate, e.current, t)} sub={[e.company, e.location].filter(Boolean).join(', ')}>
          {highlights.length > 0 && (
            <ul className="mt-[0.25em] list-disc pl-[1.3em]">
              {highlights.map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          )}
        </Entry>
      );
    }),
  education: ({ cv, t }: BodyProps) =>
    filledItems.education(cv).map((e) => (
      <Entry
        key={e.id}
        title={[e.degree, e.field].filter(Boolean).join(', ')}
        date={formatDateRange(e.startDate, e.endDate, false, t)}
        sub={[e.institution, e.gpa && `${t.gpa} ${e.gpa}`].filter(Boolean).join(' · ')}
      />
    )),
  certifications: ({ cv, t }: BodyProps) =>
    filledItems.certifications(cv).map((c) => <Entry key={c.id} title={c.name} date={formatYearMonth(c.date, t)} sub={c.issuer} />),
};
