import type { ReactNode } from 'react';
import { getDictionary } from '../../i18n';
import { cleanList, displayUrl, formatDateRange, formatYearMonth } from '../../lib/format';
import type { CV, SectionKey } from '../../types/cv';
import { Icon } from './Icon';
import { contactIcon } from './icons';
import { contactEntries, filledItems, SIDEBAR_SECTIONS, visibleSections } from './sections';
import { SECTION_BODIES, type BodyProps } from './shared';

const SIDE: readonly SectionKey[] = SIDEBAR_SECTIONS.bold ?? [];

/**
 * Editorial layout on a softly tinted page: a large two-weight name, wide letter-spaced headings,
 * and a right column with contact icons, a square photo, skills, and languages.
 * The page tint is drawn on the paper (see .cv-sidebar / .cv-bold in print.css).
 */
export function BoldTemplate({ cv }: { cv: CV }) {
  const t = getDictionary(cv.meta.locale);
  const { basics } = cv;
  const sections = visibleSections(cv);
  const side = sections.filter((k) => SIDE.includes(k));
  const main = sections.filter((k) => !SIDE.includes(k) && k !== 'summary');
  const showSummary = sections.includes('summary');
  const words = (basics.fullName || t.yourName).trim().split(/\s+/);
  const last = words.length > 1 ? words.pop()! : words[0];
  const first = words.length > 0 && words[0] !== last ? words.join(' ') : '';
  const contacts = contactEntries(cv);

  return (
    <div className="grid grid-cols-[1fr_33%] gap-x-[9mm] text-neutral-800">
      <div className="min-w-0">
        <h1 className="mb-[1.1em] uppercase" style={{ color: 'var(--cv-ink)' }}>
          {first && <span className="block text-[2.1em] leading-tight font-light tracking-[0.2em]">{first}</span>}
          <span className="block text-[4.3em] leading-[0.95] font-extrabold tracking-[0.01em]">{last}</span>
        </h1>
        {basics.headline && <BoldHeading>{basics.headline}</BoldHeading>}
        {showSummary && <p className="mb-[1.6em] text-justify whitespace-pre-line">{basics.summary.trim()}</p>}

        {main.map((key) => {
          const Body = MAIN_BODIES[key as keyof typeof MAIN_BODIES] ?? SECTION_BODIES[key];
          return (
            <section key={key} className="mb-[1.6em]">
              <BoldHeading rule sparkle>
                {t.sections[key]}
              </BoldHeading>
              <Body cv={cv} t={t} />
            </section>
          );
        })}
      </div>

      <aside className="min-w-0 [overflow-wrap:anywhere]">
        {contacts.length > 0 && (
          <ul className="mb-[1.6em] space-y-[0.7em] pt-[0.4em]">
            {contacts.map((c) => (
              <li key={c.key} className="flex items-start gap-[0.9em]">
                <Icon name={contactIcon(c.key)} className="mt-[0.2em] size-[1.1em] shrink-0" style={{ color: 'var(--cv-accent)' }} />
                <span>{c.href ? <a href={c.href}>{c.text}</a> : c.text}</span>
              </li>
            ))}
          </ul>
        )}
        {basics.photo && <img src={basics.photo} alt="" className="mb-[1.8em] aspect-square w-full object-cover" />}
        {side.map((key) => {
          const Body = SIDE_BODIES[key as keyof typeof SIDE_BODIES] ?? SECTION_BODIES[key];
          return (
            <section key={key} className="mb-[1.6em]">
              <BoldHeading rule>{t.sections[key]}</BoldHeading>
              <Body cv={cv} t={t} />
            </section>
          );
        })}
      </aside>
    </div>
  );
}

function BoldHeading({ children, rule, sparkle }: { children: ReactNode; rule?: boolean; sparkle?: boolean }) {
  return (
    <h2
      className={`cv-section-title mb-[0.8em] flex items-center justify-between text-[1.2em] font-extrabold tracking-[0.2em] uppercase ${
        rule ? 'border-b-[1.5px] border-neutral-800 pb-[0.45em]' : ''
      }`}
      style={{ color: 'var(--cv-ink)' }}
    >
      <span>{children}</span>
      {sparkle && <Icon name="sparkle" className="size-[1.1em] shrink-0" style={{ color: 'var(--cv-accent)' }} />}
    </h2>
  );
}

function TitleLine({ title, sub, date }: { title: string; sub: string; date: string }) {
  return (
    <>
      {title && <h3 className="font-semibold" style={{ color: 'var(--cv-ink)' }}>{title}</h3>}
      {(sub || date) && (
        <div className="flex items-baseline justify-between gap-[1em]">
          <span>{sub}</span>
          {date && <span className="shrink-0 whitespace-nowrap">{date}</span>}
        </div>
      )}
    </>
  );
}

const MAIN_BODIES = {
  experience: ({ cv, t }: BodyProps) =>
    filledItems.experience(cv).map((e) => {
      const highlights = cleanList(e.highlights);
      return (
        <article key={e.id} className="avoid-break mb-[1em] last:mb-0">
          <TitleLine
            title={e.position}
            sub={[e.company, e.location].filter(Boolean).join(', ')}
            date={formatDateRange(e.startDate, e.endDate, e.current, t)}
          />
          {highlights.length > 0 && (
            <ul className="mt-[0.4em] list-disc pl-[1.3em]">
              {highlights.map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          )}
        </article>
      );
    }),
  education: ({ cv, t }: BodyProps) =>
    filledItems.education(cv).map((e) => (
      <article key={e.id} className="avoid-break mb-[0.8em] last:mb-0">
        <TitleLine
          title={[e.degree, e.field].filter(Boolean).join(', ')}
          sub={[e.institution, e.gpa && `${t.gpa} ${e.gpa}`].filter(Boolean).join(', ')}
          date={formatDateRange(e.startDate, e.endDate, false, t)}
        />
      </article>
    )),
  certifications: ({ cv, t }: BodyProps) =>
    filledItems.certifications(cv).map((c) => (
      <article key={c.id} className="avoid-break mb-[0.8em] last:mb-0">
        <TitleLine title={c.name} sub={c.issuer} date={formatYearMonth(c.date, t)} />
      </article>
    )),
  projects: ({ cv, t }: BodyProps) =>
    filledItems.projects(cv).map((p) => {
      const tech = cleanList(p.tech);
      return (
        <article key={p.id} className="avoid-break mb-[0.8em] last:mb-0">
          <TitleLine title={p.name} sub={p.url ? displayUrl(p.url) : ''} date="" />
          {p.description && <p className="whitespace-pre-line">{p.description}</p>}
          {tech.length > 0 && (
            <p className="text-neutral-600">
              {t.tech}: {tech.join(', ')}
            </p>
          )}
        </article>
      );
    }),
};

const SIDE_BODIES = {
  skills: ({ cv }: BodyProps) => (
    <ul className="list-disc space-y-[0.35em] pl-[1.3em]">
      {filledItems.skills(cv).flatMap((s) => cleanList(s.keywords).map((k, i) => <li key={`${s.id}-${i}`}>{k}</li>))}
    </ul>
  ),
  languages: ({ cv }: BodyProps) => (
    <ul className="list-disc space-y-[0.2em] pl-[1.3em]">
      {filledItems.languages(cv).map((l) => (
        <li key={l.id}>{l.fluency ? `${l.name} (${l.fluency})` : l.name}</li>
      ))}
    </ul>
  ),
};
