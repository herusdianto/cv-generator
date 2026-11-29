import type { CSSProperties, ReactNode } from 'react';
import { getDictionary } from '../../i18n';
import { cleanList, displayUrl, formatDateRange, formatYearMonth } from '../../lib/format';
import type { CV, SectionKey } from '../../types/cv';
import { Icon } from './Icon';
import { contactIcon } from './icons';
import { contactEntries, filledItems, isLongContact, SIDEBAR_SECTIONS, visibleSections } from './sections';
import { SECTION_BODIES, type BodyProps } from './shared';

const SIDE: readonly SectionKey[] = SIDEBAR_SECTIONS.wave ?? [];

/**
 * Dark page with a curved two-tone header (name; summary + contact), a round photo set into the
 * curve, and a sidebar with optional skill-level bars. Colors come from the accent (see .cv-wave).
 */
export function WaveTemplate({ cv }: { cv: CV }) {
  const t = getDictionary(cv.meta.locale);
  const { basics } = cv;
  const sections = visibleSections(cv);
  const side = sections.filter((k) => SIDE.includes(k));
  const main = sections.filter((k) => !SIDE.includes(k) && k !== 'summary');
  const showSummary = sections.includes('summary');
  const contacts = contactEntries(cv);

  return (
    <div className="text-white/75">
      {/* Pulled up over the page's top padding so the header reaches the paper edge. */}
      <header className="relative -mt-[12mm] text-white">
        <div className="px-[12mm] pt-[10mm] pb-[3mm] text-center" style={{ background: 'var(--cv-wave-1)' }}>
          <h1 className="text-[2.4em] leading-tight font-bold tracking-[0.12em] uppercase">{basics.fullName || t.yourName}</h1>
          {basics.headline && <p className="mt-[0.2em] text-[0.95em] tracking-[0.35em] uppercase opacity-90">{basics.headline}</p>}
        </div>
        <svg aria-hidden viewBox="0 0 210 10" preserveAspectRatio="none" className="-my-px block h-[7mm] w-full" style={{ background: 'var(--cv-wave-1)' }}>
          <path d="M0 10 Q105 -6 210 10 Z" style={{ fill: 'var(--cv-wave-2)' }} />
        </svg>
        <div
          className={`grid grid-cols-[1fr_auto_1.1fr] gap-x-[6mm] px-[12mm] pt-[1mm] text-[0.92em] ${basics.photo ? 'pb-[7mm]' : 'pb-[4mm]'}`}
          style={{ background: 'var(--cv-wave-2)' }}
        >
          <p className="self-center whitespace-pre-line text-white/90">{showSummary ? basics.summary.trim() : ''}</p>
          <span aria-hidden className="w-px bg-white/50" />
          <ul className="grid grid-cols-2 content-center gap-x-[4mm] gap-y-[0.7em] [overflow-wrap:anywhere]">
            {contacts.map((c) => (
              <li key={c.key} className={`flex items-start gap-[0.6em] ${isLongContact(c) ? 'col-span-2' : ''}`}>
                <Icon name={contactIcon(c.key)} className="mt-[0.15em] size-[1.05em] shrink-0" />
                <span>{c.href ? <a href={c.href}>{c.text}</a> : c.text}</span>
              </li>
            ))}
          </ul>
        </div>
        <svg aria-hidden viewBox="0 0 210 10" preserveAspectRatio="none" className="-mt-px block h-[8mm] w-full">
          <path d="M0 -1 H210 V9 Q105 -3 0 9 Z" style={{ fill: 'var(--cv-wave-2)' }} />
        </svg>
        {basics.photo && (
          <img
            src={basics.photo}
            alt=""
            className="absolute bottom-0 left-1/2 size-[26mm] translate-y-[60%] -translate-x-1/2 rounded-full object-cover ring-[2mm]"
            style={{ '--tw-ring-color': 'var(--cv-wave-2)' } as CSSProperties}
          />
        )}
      </header>

      <div className={`grid grid-cols-[1fr_31%] gap-x-[9mm] px-[12mm] ${basics.photo ? 'pt-[22mm]' : 'pt-[6mm]'}`}>
        <div className="min-w-0">
          {main.map((key) => {
            const Body = MAIN_BODIES[key as keyof typeof MAIN_BODIES] ?? SECTION_BODIES[key];
            return (
              <Section key={key} title={t.sections[key]}>
                <Body cv={cv} t={t} />
              </Section>
            );
          })}
        </div>
        <aside className="min-w-0 [overflow-wrap:anywhere]">
          {side.map((key) => {
            const Body = SIDE_BODIES[key as keyof typeof SIDE_BODIES] ?? SECTION_BODIES[key];
            return (
              <Section key={key} title={t.sections[key]}>
                <Body cv={cv} t={t} />
              </Section>
            );
          })}
        </aside>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-[1.5em]">
      <h2
        className="cv-section-title mb-[0.8em] text-[1.05em] font-bold tracking-[0.22em] uppercase"
        style={{ color: 'var(--cv-wave-hi)' }}
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

/** "POSITION – (DATES) – COMPANY, PLACE" in the header's style. */
function ItemTitle({ parts }: { parts: string[] }) {
  return <h3 className="text-[0.95em] font-semibold text-white uppercase">{parts.filter(Boolean).join(' – ')}</h3>;
}

const MAIN_BODIES = {
  experience: ({ cv, t }: BodyProps) =>
    filledItems.experience(cv).map((e) => {
      const highlights = cleanList(e.highlights);
      const dates = formatDateRange(e.startDate, e.endDate, e.current, t);
      return (
        <article key={e.id} className="avoid-break mb-[1.1em] last:mb-0">
          <ItemTitle parts={[e.position, dates && `(${dates})`, [e.company, e.location].filter(Boolean).join(', ')]} />
          {highlights.length > 0 && (
            <ul className="mt-[0.35em] list-disc pl-[1.3em] marker:text-white/50">
              {highlights.map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          )}
        </article>
      );
    }),
  education: ({ cv, t }: BodyProps) =>
    filledItems.education(cv).map((e) => {
      const dates = formatDateRange(e.startDate, e.endDate, false, t);
      return (
        <article key={e.id} className="avoid-break mb-[0.9em] last:mb-0">
          <ItemTitle parts={[[e.degree, e.field].filter(Boolean).join(', '), dates && `(${dates})`, e.institution]} />
          {e.gpa && (
            <p className="mt-[0.2em]">
              {t.gpa}: {e.gpa}
            </p>
          )}
        </article>
      );
    }),
  projects: ({ cv, t }: BodyProps) =>
    filledItems.projects(cv).map((p) => {
      const tech = cleanList(p.tech);
      return (
        <article key={p.id} className="avoid-break mb-[0.9em] last:mb-0">
          <ItemTitle parts={[p.name, p.url ? displayUrl(p.url) : '']} />
          {p.description && <p className="mt-[0.2em] whitespace-pre-line">{p.description}</p>}
          {tech.length > 0 && (
            <p className="text-white/60">
              {t.tech}: {tech.join(', ')}
            </p>
          )}
        </article>
      );
    }),
};

const SIDE_BODIES = {
  skills: ({ cv }: BodyProps) =>
    filledItems.skills(cv).map((s) => {
      const keywords = cleanList(s.keywords);
      return (
        <div key={s.id} className="avoid-break mb-[0.9em] last:mb-0">
          {s.name && <p className="text-[0.85em] font-semibold tracking-[0.06em] text-white uppercase">{s.name}</p>}
          {s.level > 0 && (
            <div className="mt-[0.3em] h-[0.3em] w-full bg-black/40" role="img" aria-label={`${s.level} of 5`}>
              <div className="h-full" style={{ width: `${s.level * 20}%`, background: 'var(--cv-wave-hi)' }} />
            </div>
          )}
          {keywords.length > 0 && <p className="mt-[0.3em] text-[0.92em]">{keywords.join(', ')}</p>}
        </div>
      );
    }),
  languages: ({ cv }: BodyProps) => (
    <ul className="space-y-[0.25em]">
      {filledItems.languages(cv).map((l) => (
        <li key={l.id}>
          <span className="font-semibold text-white">{l.name}</span>
          {l.fluency && <span> — {l.fluency}</span>}
        </li>
      ))}
    </ul>
  ),
  certifications: ({ cv, t }: BodyProps) =>
    filledItems.certifications(cv).map((c) => (
      <div key={c.id} className="avoid-break mb-[0.7em] last:mb-0">
        <p className="font-semibold text-white">{c.url ? <a href={c.url}>{c.name}</a> : c.name}</p>
        <p>{[c.issuer, formatYearMonth(c.date, t)].filter(Boolean).join(' · ')}</p>
      </div>
    )),
};
