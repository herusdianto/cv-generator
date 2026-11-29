import type { ReactNode } from 'react';
import { getDictionary } from '../../i18n';
import { cleanList, formatDateRange, formatYearMonth } from '../../lib/format';
import type { CV, SectionKey } from '../../types/cv';
import { contactEntries, filledItems, SIDEBAR_SECTIONS, visibleSections } from './sections';
import { SECTION_BODIES, type BodyProps } from './shared';

const SIDE: readonly SectionKey[] = SIDEBAR_SECTIONS.studio ?? [];

/**
 * Dark left column topped by a full-bleed photo, with the name, profile, and contact separated
 * by dotted rules; a warm right column with ruled headings and large stacked years per role.
 */
export function StudioTemplate({ cv }: { cv: CV }) {
  const t = getDictionary(cv.meta.locale);
  const { basics } = cv;
  const sections = visibleSections(cv);
  const side = sections.filter((k) => SIDE.includes(k));
  const main = sections.filter((k) => !SIDE.includes(k) && k !== 'summary');
  const contacts = contactEntries(cv);

  return (
    <div className="grid grid-cols-[44%_56%] text-neutral-700">
      <aside className="min-w-0 text-white/80 [overflow-wrap:anywhere]">
        {basics.photo ? (
          // Pulled up over the page's top padding so the photo reaches the paper edge.
          <img src={basics.photo} alt="" className="-mt-[12mm] mb-[5mm] h-[78mm] w-full object-cover" />
        ) : (
          <div className="h-[6mm]" />
        )}
        <div className="px-[8mm]">
          <h1 className="text-[2.4em] leading-[1.05] font-medium tracking-[0.02em] text-white uppercase">{basics.fullName || t.yourName}</h1>
          {basics.headline && <p className="mt-[0.2em] text-[1.05em] tracking-[0.08em] uppercase">{basics.headline}</p>}
          {sections.includes('summary') && (
            <>
              <Dots />
              <h2 className="cv-section-title mb-[0.4em] text-[1.4em] font-medium text-white">{t.sections.summary}</h2>
              <p className="whitespace-pre-line">{basics.summary.trim()}</p>
            </>
          )}
          {contacts.length > 0 && (
            <>
              <Dots />
              <ul className="space-y-[0.25em]">
                {contacts.map((c) => (
                  <li key={c.key}>{c.href ? <a href={c.href}>{c.text}</a> : c.text}</li>
                ))}
              </ul>
            </>
          )}
          {side.map((key) => {
            const Body = SIDE_BODIES[key as keyof typeof SIDE_BODIES] ?? SECTION_BODIES[key];
            return (
              <section key={key}>
                <Dots />
                <h2 className="cv-section-title mb-[0.4em] text-[1.25em] font-medium text-white">{t.sections[key]}</h2>
                <Body cv={cv} t={t} />
              </section>
            );
          })}
        </div>
      </aside>

      <div className="min-w-0 px-[7mm]">
        {main.map((key) => {
          const Body = MAIN_BODIES[key as keyof typeof MAIN_BODIES] ?? SECTION_BODIES[key];
          return (
            <section key={key} className="mb-[1.4em]">
              <RuledHeading>{t.sections[key]}</RuledHeading>
              <Body cv={cv} t={t} />
            </section>
          );
        })}
      </div>
    </div>
  );
}

/** A thin rule with four small rings, used to separate blocks in the dark column. */
function Dots() {
  return (
    <div aria-hidden className="relative my-[1.1em] h-[0.7em]">
      <span className="absolute top-1/2 right-0 left-0 h-px bg-white/45" />
      {[0, 33.3, 66.6, 100].map((x) => (
        <span
          key={x}
          className="absolute top-1/2 size-[0.7em] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/70"
          style={{ left: `${x}%`, background: 'var(--cv-side-bg)' }}
        />
      ))}
    </div>
  );
}

function RuledHeading({ children }: { children: ReactNode }) {
  return (
    <h2 className="cv-section-title mb-[0.8em] flex items-center justify-between border-y border-neutral-400 py-[0.35em] text-[1.15em] font-medium tracking-[0.12em] text-neutral-700 uppercase">
      <span>{children}</span>
      <span aria-hidden className="tracking-[0.3em] text-neutral-500">
        •••••
      </span>
    </h2>
  );
}

const MAIN_BODIES = {
  experience: ({ cv, t }: BodyProps) =>
    filledItems.experience(cv).map((e) => {
      const highlights = cleanList(e.highlights);
      const year = /^\d{4}/.exec(e.startDate)?.[0] ?? '';
      return (
        <article key={e.id} className="avoid-break mb-[0.9em] grid grid-cols-[2.6em_1fr] gap-x-[0.7em] last:mb-0">
          <p aria-hidden={!year} className="text-[1.6em] leading-[0.95] font-bold text-neutral-800">
            {year.slice(0, 2)}
            <br />
            {year.slice(2)}
          </p>
          <div className="min-w-0">
            <h3 className="font-bold text-neutral-800">{[e.company, e.position].filter(Boolean).join(' — ')}</h3>
            <p className="text-[0.92em] text-neutral-500">
              {[formatDateRange(e.startDate, e.endDate, e.current, t), e.location].filter(Boolean).join(' · ')}
            </p>
            {highlights.length > 0 && (
              <ul className="mt-[0.15em] list-disc pl-[1.2em] text-[0.95em]">
                {highlights.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            )}
          </div>
        </article>
      );
    }),
  skills: ({ cv }: BodyProps) =>
    filledItems.skills(cv).map((s) => (
      <p key={s.id} className="mb-[0.3em] last:mb-0">
        {s.name && <span className="font-semibold text-neutral-800">{s.name}: </span>}
        {cleanList(s.keywords).join(', ')}
      </p>
    )),
};

const SIDE_BODIES = {
  education: ({ cv, t }: BodyProps) =>
    filledItems.education(cv).map((e) => (
      <div key={e.id} className="avoid-break mb-[0.5em] last:mb-0">
        <p>{formatDateRange(e.startDate, e.endDate, false, t)}</p>
        <p className="text-white">{[e.degree, e.field].filter(Boolean).join(', ')}</p>
        <p>{e.institution}</p>
      </div>
    )),
  certifications: ({ cv, t }: BodyProps) =>
    filledItems.certifications(cv).map((c) => (
      <div key={c.id} className="avoid-break mb-[0.5em] last:mb-0">
        <p className="text-white">{c.url ? <a href={c.url}>{c.name}</a> : c.name}</p>
        <p>{[c.issuer, formatYearMonth(c.date, t)].filter(Boolean).join(' · ')}</p>
      </div>
    )),
};
