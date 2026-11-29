import type { CSSProperties, ReactNode } from 'react';
import { getDictionary } from '../../i18n';
import { cleanList, formatDateRange, formatYearMonth } from '../../lib/format';
import type { CV } from '../../types/cv';
import { initials } from './Arch';
import { Icon } from './Icon';
import { contactIcon } from './icons';
import { contactEntries, filledItems, visibleSections } from './sections';
import { SECTION_BODIES, type BodyProps } from './shared';

/**
 * Single column with an accent bar across the top, a ringed photo (or initials), and section
 * titles as accent ribbons coming in from the page's left edge. Skill levels show as dots.
 */
export function RibbonTemplate({ cv }: { cv: CV }) {
  const t = getDictionary(cv.meta.locale);
  const { basics } = cv;
  const contacts = contactEntries(cv);
  const name = basics.fullName || t.yourName;

  return (
    <div className="text-neutral-700">
      {/* Full-width bar: pulled over the page's top and right padding. */}
      <div aria-hidden className="-mt-[14mm] -mr-[16mm] mb-[9mm] h-[3.5mm]" style={{ background: 'var(--cv-accent)' }} />

      <header className="flex items-center gap-[5mm] pl-[16mm]">
        {basics.photo ? (
          <img
            src={basics.photo}
            alt=""
            className="size-[26mm] shrink-0 rounded-full object-cover ring-[1.2mm] ring-offset-[1mm]"
            style={{ '--tw-ring-color': 'var(--cv-accent)' } as CSSProperties}
          />
        ) : (
          <div className="grid size-[26mm] shrink-0 place-items-center rounded-full text-[2.2em] font-extrabold text-white" style={{ background: 'var(--cv-accent)' }}>
            {initials(name)}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="text-[2.4em] leading-tight font-extrabold text-neutral-900">{name}</h1>
          {basics.headline && (
            <p className="text-[1.15em] font-semibold" style={{ color: 'var(--cv-accent)' }}>
              {basics.headline}
            </p>
          )}
          {contacts.length > 0 && (
            <ul className="mt-[0.5em] flex flex-wrap gap-x-[1.1em] gap-y-[0.3em] text-[0.92em]">
              {contacts.map((c) => (
                <li key={c.key} className="flex items-center gap-[0.4em]">
                  <Icon name={contactIcon(c.key)} className="size-[1em] shrink-0" style={{ color: 'var(--cv-accent)' }} />
                  {c.href ? <a href={c.href}>{c.text}</a> : c.text}
                </li>
              ))}
            </ul>
          )}
        </div>
      </header>

      {visibleSections(cv).map((key) => {
        const Body = BODIES[key as keyof typeof BODIES] ?? SECTION_BODIES[key];
        return (
          <section key={key} className="mt-[1.3em]">
            <Ribbon>{t.sections[key]}</Ribbon>
            <div className="pl-[16mm]">
              <Body cv={cv} t={t} />
            </div>
          </section>
        );
      })}
    </div>
  );
}

function Ribbon({ children }: { children: ReactNode }) {
  return (
    <h2
      className="cv-section-title mb-[0.7em] inline-block rounded-r-full py-[0.25em] pr-[1.1em] pl-[16mm] text-[1em] font-bold tracking-[0.1em] text-white uppercase"
      style={{ background: 'var(--cv-accent)' }}
    >
      {children}
    </h2>
  );
}

/** Five dots, `level` of them filled. */
export function Dots({ level }: { level: number }) {
  return (
    <span className="flex gap-[0.25em]" role="img" aria-label={`${level} of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className="size-[0.6em] rounded-full"
          style={{ background: i <= level ? 'var(--cv-accent)' : 'color-mix(in srgb, var(--cv-accent) 18%, #fff)' }}
        />
      ))}
    </span>
  );
}

const BODIES = {
  experience: ({ cv, t }: BodyProps) =>
    filledItems.experience(cv).map((e) => {
      const highlights = cleanList(e.highlights);
      return (
        <article key={e.id} className="avoid-break mb-[0.9em] last:mb-0">
          <div className="flex items-baseline justify-between gap-[1em]">
            <h3 className="font-bold text-neutral-900">{e.position}</h3>
            <span className="shrink-0 text-[0.92em] font-medium text-neutral-500">{formatDateRange(e.startDate, e.endDate, e.current, t)}</span>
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
  education: ({ cv, t }: BodyProps) =>
    filledItems.education(cv).map((e) => (
      <article key={e.id} className="avoid-break mb-[0.7em] last:mb-0">
        <div className="flex items-baseline justify-between gap-[1em]">
          <h3 className="font-bold text-neutral-900">{[e.degree, e.field].filter(Boolean).join(', ')}</h3>
          <span className="shrink-0 text-[0.92em] font-medium text-neutral-500">{formatDateRange(e.startDate, e.endDate, false, t)}</span>
        </div>
        <p style={{ color: 'var(--cv-accent)' }}>{[e.institution, e.gpa && `${t.gpa} ${e.gpa}`].filter(Boolean).join(' · ')}</p>
      </article>
    )),
  skills: ({ cv }: BodyProps) => (
    <div className="grid grid-cols-2 gap-x-[8mm] gap-y-[0.6em]">
      {filledItems.skills(cv).map((s) => (
        <div key={s.id} className="avoid-break">
          <div className="flex items-center justify-between gap-[0.8em]">
            <span className="font-semibold text-neutral-900">{s.name}</span>
            {s.level > 0 && <Dots level={s.level} />}
          </div>
          {cleanList(s.keywords).length > 0 && <p className="text-[0.92em]">{cleanList(s.keywords).join(', ')}</p>}
        </div>
      ))}
    </div>
  ),
  certifications: ({ cv, t }: BodyProps) =>
    filledItems.certifications(cv).map((c) => (
      <div key={c.id} className="avoid-break mb-[0.4em] flex items-baseline justify-between gap-[1em] last:mb-0">
        <p>
          <span className="font-bold text-neutral-900">{c.url ? <a href={c.url}>{c.name}</a> : c.name}</span>
          {c.issuer && ` — ${c.issuer}`}
        </p>
        <span className="shrink-0 text-[0.92em] text-neutral-500">{formatYearMonth(c.date, t)}</span>
      </div>
    )),
  languages: ({ cv }: BodyProps) => (
    <div className="grid grid-cols-2 gap-x-[8mm]">
      {filledItems.languages(cv).map((l) => (
        <p key={l.id} className="flex justify-between gap-[1em]">
          <span className="font-semibold text-neutral-900">{l.name}</span>
          <span className="text-neutral-500">{l.fluency}</span>
        </p>
      ))}
    </div>
  ),
};
