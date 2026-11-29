import type { ReactNode } from 'react';
import { getDictionary } from '../../i18n';
import { cleanList, formatYearMonth } from '../../lib/format';
import type { CV, SectionKey } from '../../types/cv';
import { Icon } from './Icon';
import { contactIcon } from './icons';
import { contactEntries, filledItems, SIDEBAR_SECTIONS, visibleSections, yearsOfExperience } from './sections';
import { SECTION_BODIES, type BodyProps } from './shared';

const SIDE: readonly SectionKey[] = SIDEBAR_SECTIONS.creative ?? [];
export const HEXAGON = 'polygon(25% 4%, 75% 4%, 100% 50%, 75% 96%, 25% 96%, 0% 50%)';

/**
 * Heavy name with an accent headline tag, vertical section titles beside a timeline, experience on
 * an accent band, and a dark right panel (hexagon photo, contact, skills, years of experience).
 */
export function CreativeTemplate({ cv }: { cv: CV }) {
  const t = getDictionary(cv.meta.locale);
  const { basics } = cv;
  const sections = visibleSections(cv);
  const side = sections.filter((k) => SIDE.includes(k));
  const main = sections.filter((k) => !SIDE.includes(k) && k !== 'summary');
  const contacts = contactEntries(cv);
  const years = yearsOfExperience(cv);

  return (
    <div className="grid grid-cols-[64%_36%] text-neutral-700">
      <div className="min-w-0 pr-[8mm] pl-[12mm]">
        <h1 className="text-[3em] leading-[0.95] font-extrabold text-neutral-800 uppercase">{basics.fullName || t.yourName}</h1>
        {basics.headline && (
          <p
            className="mt-[0.6em] inline-block px-[0.8em] py-[0.25em] text-[0.95em] font-semibold tracking-[0.18em] text-white uppercase"
            style={{ background: 'var(--cv-accent)' }}
          >
            {basics.headline}
          </p>
        )}
        {sections.includes('summary') && <p className="mt-[0.9em] whitespace-pre-line">{basics.summary.trim()}</p>}

        {main.map((key) => {
          const band = key === 'experience';
          const Body = TIMELINE_BODIES[key as keyof typeof TIMELINE_BODIES];
          const Fallback = SECTION_BODIES[key];
          return (
            <section
              key={key}
              className={`mt-[1.4em] grid grid-cols-[2.2em_1fr] gap-x-[0.8em] ${band ? '-mr-[8mm] -ml-[12mm] py-[1.2em] pr-[8mm] pl-[12mm] text-white' : ''}`}
              style={band ? { background: 'var(--cv-accent)' } : undefined}
            >
              <h2
                className="cv-section-title rotate-180 text-end text-[1.6em] leading-none font-extrabold uppercase [writing-mode:vertical-rl]"
                style={{ color: band ? '#fff' : 'var(--cv-accent)' }}
              >
                {t.sections[key]}
              </h2>
              <div className="min-w-0">{Body ? <Body cv={cv} t={t} band={band} /> : <Fallback cv={cv} t={t} />}</div>
            </section>
          );
        })}
      </div>

      <aside className="min-w-0 px-[7mm] text-white/85 [overflow-wrap:anywhere]">
        {basics.photo && (
          // Accent hexagon with a round photo inside (the PDF draws the same shape).
          <div className="mx-auto mb-[1.5em] grid size-[40mm] place-items-center" style={{ clipPath: HEXAGON, background: 'var(--cv-hi)' }}>
            <img src={basics.photo} alt="" className="size-[31mm] rounded-full object-cover" />
          </div>
        )}
        {contacts.length > 0 && (
          <SideSection title={t.contact}>
            <ul>
              {contacts.map((c) => (
                <li key={c.key} className="flex items-start gap-[0.7em] border-b border-dotted border-white/25 py-[0.5em] last:border-0">
                  <Icon name={contactIcon(c.key)} className="mt-[0.2em] size-[1em] shrink-0" style={{ color: 'var(--cv-hi)' }} />
                  <span>{c.href ? <a href={c.href}>{c.text}</a> : c.text}</span>
                </li>
              ))}
            </ul>
          </SideSection>
        )}
        {side.map((key) => {
          const Body = SIDE_BODIES[key as keyof typeof SIDE_BODIES] ?? SECTION_BODIES[key];
          return (
            <SideSection key={key} title={t.sections[key]}>
              <Body cv={cv} t={t} />
            </SideSection>
          );
        })}
        {years > 0 && (
          <p className="mt-[1.2em] leading-none font-extrabold text-white uppercase">
            <span className="block text-[3.2em]" style={{ color: 'var(--cv-hi)' }}>
              {years}+
            </span>
            <span className="text-[1.2em]">{t.yearsOfExperience}</span>
          </p>
        )}
      </aside>
    </div>
  );
}

function SideSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-[1.4em]">
      <h2 className="cv-section-title mb-[0.5em] text-[1.3em] font-extrabold uppercase" style={{ color: 'var(--cv-hi)' }}>
        {title}
      </h2>
      {children}
    </section>
  );
}

/** One timeline row: dates on the left, a rail with a dot, and the entry. */
function Row({ start, end, band, last, children }: { start: string; end: string; band: boolean; last: boolean; children: ReactNode }) {
  return (
    <article className="avoid-break grid grid-cols-[4.6em_1.2em_1fr]">
      <p className="pt-[0.05em] pr-[0.4em] text-right text-[0.92em] leading-tight font-bold">
        {start}
        {end && <span className="block">{end}</span>}
      </p>
      <span aria-hidden className="relative">
        <span className={`absolute top-[0.35em] left-1/2 size-[0.55em] -translate-x-1/2 rounded-full ${band ? 'bg-white' : 'bg-neutral-400'}`} />
        {!last && <span className={`absolute top-[0.9em] bottom-0 left-1/2 w-px -translate-x-1/2 ${band ? 'bg-white/60' : 'bg-neutral-300'}`} />}
      </span>
      <div className={`min-w-0 ${last ? '' : 'pb-[0.9em]'}`}>{children}</div>
    </article>
  );
}

type TimelineProps = BodyProps & { band: boolean };

const TIMELINE_BODIES = {
  experience: ({ cv, t, band }: TimelineProps) => {
    const items = filledItems.experience(cv);
    return items.map((e, i) => {
      const highlights = cleanList(e.highlights);
      return (
        <Row
          key={e.id}
          band={band}
          last={i === items.length - 1}
          start={formatYearMonth(e.startDate, t)}
          end={e.current ? t.present : formatYearMonth(e.endDate, t)}
        >
          <h3 className="font-bold uppercase">{e.position}</h3>
          {(e.company || e.location) && (
            <p className={band ? 'text-white/85' : ''} style={band ? undefined : { color: 'var(--cv-accent)' }}>
              {[e.company, e.location].filter(Boolean).join(', ')}
            </p>
          )}
          {highlights.length > 0 && (
            <ul className={`mt-[0.2em] list-disc pl-[1.2em] ${band ? 'text-white/90' : ''}`}>
              {highlights.map((h, k) => (
                <li key={k}>{h}</li>
              ))}
            </ul>
          )}
        </Row>
      );
    });
  },
  education: ({ cv, t, band }: TimelineProps) => {
    const items = filledItems.education(cv);
    return items.map((e, i) => (
      <Row key={e.id} band={band} last={i === items.length - 1} start={formatYearMonth(e.startDate, t)} end={formatYearMonth(e.endDate, t)}>
        <h3 className="font-bold uppercase">{[e.degree, e.field].filter(Boolean).join(', ')}</h3>
        {e.institution && <p style={band ? undefined : { color: 'var(--cv-accent)' }}>{e.institution}</p>}
        {e.gpa && (
          <p>
            {t.gpa}: {e.gpa}
          </p>
        )}
      </Row>
    ));
  },
};

const SIDE_BODIES = {
  skills: ({ cv }: BodyProps) =>
    filledItems.skills(cv).map((s) => (
      <div key={s.id} className="avoid-break mb-[0.7em] last:mb-0">
        {s.name && <p className="font-semibold text-white">{s.name}</p>}
        {s.level > 0 && (
          <div className="my-[0.3em] h-[0.3em] bg-white/15">
            <div className="h-full" style={{ width: `${s.level * 20}%`, background: 'var(--cv-hi)' }} />
          </div>
        )}
        <p>{cleanList(s.keywords).join(', ')}</p>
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
