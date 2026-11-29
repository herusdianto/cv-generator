import type { ReactNode } from 'react';
import { getDictionary } from '../../i18n';
import { cleanList, displayUrl, formatDateRange, formatYearMonth } from '../../lib/format';
import type { CV } from '../../types/cv';
import { contactEntries, filledItems, visibleSections } from './sections';
import { type BodyProps } from './shared';

/** Serif used for the name and headings, whatever body font is chosen. */
export const ARCH_SERIF = '"Lora Variable", Lora, Georgia, ui-serif, serif';

/**
 * Warm page with a round photo set in a large tan circle, a serif name, the profile inside an
 * arch-shaped panel, and serif-headed sections (ending with contact) on the right.
 */
export function ArchTemplate({ cv }: { cv: CV }) {
  const t = getDictionary(cv.meta.locale);
  const { basics } = cv;
  const sections = visibleSections(cv);
  const main = sections.filter((k) => k !== 'summary');
  const contacts = contactEntries(cv);

  return (
    // Pulled up over the page's top padding so the circle bleeds off the paper's top edge.
    <div className="-mt-[12mm] grid grid-cols-[46%_54%] text-neutral-700">
      <div className="relative min-w-0">
        <span aria-hidden className="absolute -top-[30mm] -left-[24mm] size-[96mm] rounded-full" style={{ background: 'var(--cv-arch)' }} />
        <div className="relative pt-[8mm] pl-[9mm]">
          {basics.photo ? (
            <img src={basics.photo} alt="" className="size-[56mm] rounded-full object-cover" />
          ) : (
            <div className="h-[56mm]" />
          )}
        </div>
        <div className="relative px-[9mm] pt-[8mm]">
          <h1 className="text-[1.9em] leading-tight font-semibold text-neutral-900 uppercase" style={{ fontFamily: ARCH_SERIF }}>
            {basics.fullName || t.yourName}
          </h1>
          {basics.headline && (
            <p className="text-[1.35em] text-neutral-800" style={{ fontFamily: ARCH_SERIF }}>
              {basics.headline}
            </p>
          )}
        </div>
        {sections.includes('summary') && (
          <div className="mx-[6mm] mt-[8mm] rounded-t-[40mm] px-[9mm] pt-[14mm] pb-[10mm]" style={{ background: 'var(--cv-arch)' }}>
            <h2 className="cv-section-title mb-[0.5em] text-[1.35em] font-bold text-neutral-900" style={{ fontFamily: ARCH_SERIF }}>
              {t.sections.summary}
            </h2>
            <p className="text-[1.12em] leading-snug whitespace-pre-line text-neutral-800">{basics.summary.trim()}</p>
          </div>
        )}
      </div>

      <div className="min-w-0 px-[8mm] pt-[14mm] [overflow-wrap:anywhere]">
        {main.map((key) => {
          const Body = BODIES[key as keyof typeof BODIES];
          return (
            <Section key={key} title={t.sections[key]}>
              <Body cv={cv} t={t} />
            </Section>
          );
        })}
        {contacts.length > 0 && (
          <Section title={t.contact}>
            {contacts.map((c) => (
              <Line key={c.key}>{c.href ? <a href={c.href}>{c.text}</a> : c.text}</Line>
            ))}
          </Section>
        )}
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-[1.1em]">
      <h2 className="cv-section-title mb-[0.3em] text-[1.45em] font-bold text-neutral-900" style={{ fontFamily: ARCH_SERIF }}>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Line({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`mb-[0.12em] font-light ${className}`}>{children}</p>;
}

const BODIES = {
  experience: ({ cv, t }: BodyProps) =>
    filledItems.experience(cv).map((e) => {
      const highlights = cleanList(e.highlights);
      return (
        <div key={e.id} className="avoid-break mb-[0.8em] last:mb-0">
          <Line>{formatDateRange(e.startDate, e.endDate, e.current, t)}</Line>
          {(e.company || e.location) && <Line>{[e.company, e.location].filter(Boolean).join(', ')}</Line>}
          {e.position && <Line className="font-normal text-neutral-900">{e.position}</Line>}
          {highlights.map((h, i) => (
            <Line key={i} className="leading-snug">
              {h}
            </Line>
          ))}
        </div>
      );
    }),
  education: ({ cv, t }: BodyProps) =>
    filledItems.education(cv).map((e) => (
      <div key={e.id} className="avoid-break mb-[0.6em] last:mb-0">
        {e.institution && <Line>{e.institution}</Line>}
        <Line>{formatDateRange(e.startDate, e.endDate, false, t)}</Line>
        <Line className="text-neutral-900">{[e.degree, e.field].filter(Boolean).join(', ')}</Line>
        {e.gpa && (
          <Line>
            {t.gpa}: {e.gpa}
          </Line>
        )}
      </div>
    )),
  skills: ({ cv }: BodyProps) =>
    filledItems.skills(cv).map((s) => (
      <Line key={s.id}>
        {s.name && <span className="font-normal text-neutral-900">{s.name}: </span>}
        {cleanList(s.keywords).join(', ')}
      </Line>
    )),
  projects: ({ cv, t }: BodyProps) =>
    filledItems.projects(cv).map((p) => (
      <div key={p.id} className="avoid-break mb-[0.6em] last:mb-0">
        <Line className="text-neutral-900">{p.name}</Line>
        {p.url && <Line>{displayUrl(p.url)}</Line>}
        {p.description && <Line className="leading-snug">{p.description}</Line>}
        {cleanList(p.tech).length > 0 && (
          <Line>
            {t.tech}: {cleanList(p.tech).join(', ')}
          </Line>
        )}
      </div>
    )),
  certifications: ({ cv, t }: BodyProps) =>
    filledItems.certifications(cv).map((c) => (
      <div key={c.id} className="avoid-break mb-[0.5em] last:mb-0">
        <Line className="text-neutral-900">{c.url ? <a href={c.url}>{c.name}</a> : c.name}</Line>
        <Line>{[c.issuer, formatYearMonth(c.date, t)].filter(Boolean).join(', ')}</Line>
      </div>
    )),
  languages: ({ cv }: BodyProps) =>
    filledItems.languages(cv).map((l) => <Line key={l.id}>{l.fluency ? `${l.name} — ${l.fluency}` : l.name}</Line>),
};
