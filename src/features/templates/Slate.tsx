import type { ReactNode } from 'react';
import { getDictionary } from '../../i18n';
import { cleanList, formatDateRange, formatYearMonth } from '../../lib/format';
import type { CV, SectionKey } from '../../types/cv';
import { Icon } from './Icon';
import { contactIcon } from './icons';
import { contactEntries, filledItems, SIDEBAR_SECTIONS, visibleSections } from './sections';
import { SECTION_BODIES, type BodyProps } from './shared';

const SIDE: readonly SectionKey[] = SIDEBAR_SECTIONS.slate ?? [];

/**
 * Dark left sidebar with an accent diagonal behind an arch-shaped photo, a gray name band, and
 * a thin vertical rail with accent ticks at each heading on both sides.
 */
export function SlateTemplate({ cv }: { cv: CV }) {
  const t = getDictionary(cv.meta.locale);
  const { basics } = cv;
  const sections = visibleSections(cv);
  const side = sections.filter((k) => SIDE.includes(k));
  const main = sections.filter((k) => !SIDE.includes(k));
  const contacts = contactEntries(cv);
  const words = (basics.fullName || t.yourName).trim().split(/\s+/);
  const last = words.length > 1 ? words.pop()! : '';

  return (
    // Pulled up over the page's top padding so the diagonal and header start at the paper edge.
    <div className="-mt-[12mm] grid grid-cols-[35%_65%] text-neutral-600">
      <aside className="relative min-w-0 text-white/80 [overflow-wrap:anywhere]">
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute top-0 left-0 h-[46mm] w-full">
          <polygon points="0,0 100,0 0,100" style={{ fill: 'var(--cv-accent)' }} />
        </svg>
        <div className="relative px-[6mm] pt-[12mm] pb-[2mm]">
          {basics.photo ? (
            <img
              src={basics.photo}
              alt=""
              className="mx-auto h-[38mm] w-[33mm] rounded-t-full rounded-b-[4mm] border-[1.2mm] border-white object-cover"
            />
          ) : (
            <div className="h-[20mm]" />
          )}
        </div>
        <div className="relative pt-[6mm] pr-[6mm] pb-[6mm] pl-[13mm]">
          <span aria-hidden className="absolute top-0 bottom-0 left-[8mm] w-px bg-white/25" />
          {contacts.length > 0 && (
            <Section title={t.contact} dark>
              <ul className="space-y-[0.45em]">
                {contacts.map((c) => (
                  <li key={c.key} className="flex items-start gap-[0.6em]">
                    <Icon name={contactIcon(c.key)} className="mt-[0.2em] size-[0.95em] shrink-0" style={{ color: 'var(--cv-hi)' }} />
                    <span>{c.href ? <a href={c.href}>{c.text}</a> : c.text}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}
          {side.map((key) => {
            const Body = SIDE_BODIES[key as keyof typeof SIDE_BODIES] ?? SECTION_BODIES[key];
            return (
              <Section key={key} title={t.sections[key]} dark>
                <Body cv={cv} t={t} />
              </Section>
            );
          })}
        </div>
      </aside>

      <div className="min-w-0">
        <header className="relative mt-[12mm] bg-neutral-100 py-[7mm] pr-[8mm] pl-[11mm]">
          <span aria-hidden className="absolute top-1/4 left-[5mm] h-1/2 w-[1.3mm] rounded-full" style={{ background: 'var(--cv-accent)' }} />
          <h1 className="text-[2.2em] leading-tight font-extrabold text-neutral-800 uppercase">
            {words.join(' ')} {last && <span style={{ color: 'var(--cv-accent)' }}>{last}</span>}
          </h1>
          {basics.headline && <p className="tracking-[0.15em] text-neutral-500 uppercase">{basics.headline}</p>}
        </header>
        <div className="relative pt-[7mm] pr-[8mm] pb-[6mm] pl-[11mm]">
          <span aria-hidden className="absolute top-0 bottom-0 left-[5.6mm] w-px bg-neutral-300" />
          {main.map((key) => {
            const Body = MAIN_BODIES[key as keyof typeof MAIN_BODIES] ?? SECTION_BODIES[key];
            return (
              <Section key={key} title={t.sections[key]}>
                <Body cv={cv} t={t} />
              </Section>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Section({ title, dark, children }: { title: string; dark?: boolean; children: ReactNode }) {
  return (
    <section className="mb-[1.4em]">
      <h2 className={`cv-section-title relative mb-[0.6em] text-[1.15em] font-extrabold uppercase ${dark ? 'text-white' : 'text-neutral-800'}`}>
        <span aria-hidden className="absolute top-[0.12em] -left-[5.6mm] h-[1.1em] w-[1.3mm] -translate-x-1/2 rounded-full" style={{ background: dark ? 'var(--cv-hi)' : 'var(--cv-accent)' }} />
        {title}
      </h2>
      {children}
    </section>
  );
}

const MAIN_BODIES = {
  summary: ({ cv }: BodyProps) => <p className="whitespace-pre-line">{cv.basics.summary.trim()}</p>,
  experience: ({ cv, t }: BodyProps) =>
    filledItems.experience(cv).map((e) => {
      const highlights = cleanList(e.highlights);
      return (
        <article key={e.id} className="avoid-break mb-[0.9em] last:mb-0">
          <div className="flex items-baseline justify-between gap-[1em]">
            <h3 className="font-bold text-neutral-800 uppercase">{e.position}</h3>
            <span className="shrink-0 font-semibold text-neutral-700">{formatDateRange(e.startDate, e.endDate, e.current, t)}</span>
          </div>
          {(e.company || e.location) && <p className="text-neutral-500 italic">{[e.company, e.location].filter(Boolean).join(' / ')}</p>}
          {highlights.length > 0 && (
            <ul className="mt-[0.2em] list-disc pl-[1.2em]">
              {highlights.map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          )}
        </article>
      );
    }),
  skills: ({ cv }: BodyProps) => (
    <div className="grid grid-cols-2 gap-x-[6mm] gap-y-[0.6em]">
      {filledItems.skills(cv).map((s) => (
        <div key={s.id} className="avoid-break">
          <p className="font-semibold text-neutral-800">{s.name}</p>
          {s.level > 0 && (
            <div className="my-[0.25em] h-[0.3em] bg-neutral-200">
              <div className="h-full" style={{ width: `${s.level * 20}%`, background: 'var(--cv-accent)' }} />
            </div>
          )}
          {cleanList(s.keywords).length > 0 && <p className="text-[0.92em]">{cleanList(s.keywords).join(', ')}</p>}
        </div>
      ))}
    </div>
  ),
};

const SIDE_BODIES = {
  education: ({ cv, t }: BodyProps) =>
    filledItems.education(cv).map((e) => (
      <div key={e.id} className="avoid-break mb-[0.7em] last:mb-0">
        <p className="font-bold text-white uppercase">{e.institution}</p>
        <p className="text-[0.92em] uppercase">{[e.degree, e.field].filter(Boolean).join(', ')}</p>
        <p className="text-[0.92em]">{formatDateRange(e.startDate, e.endDate, false, t)}</p>
      </div>
    )),
  languages: ({ cv }: BodyProps) =>
    filledItems.languages(cv).map((l) => (
      <p key={l.id}>
        <span className="font-semibold text-white">{l.name}</span>
        {l.fluency && ` — ${l.fluency}`}
      </p>
    )),
  certifications: ({ cv, t }: BodyProps) =>
    filledItems.certifications(cv).map((c) => (
      <div key={c.id} className="avoid-break mb-[0.6em] last:mb-0">
        <p className="font-semibold text-white">{c.url ? <a href={c.url}>{c.name}</a> : c.name}</p>
        <p>{[c.issuer, formatYearMonth(c.date, t)].filter(Boolean).join(' · ')}</p>
      </div>
    )),
};
