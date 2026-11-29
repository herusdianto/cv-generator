import type { CSSProperties, ReactNode } from 'react';
import { getDictionary } from '../../i18n';
import { cleanList, displayUrl, formatDateRange, formatYearMonth } from '../../lib/format';
import type { CV, SectionKey } from '../../types/cv';
import { Icon } from './Icon';
import { contactIcon } from './icons';
import { contactEntries, filledItems, SIDEBAR_SECTIONS, visibleSections } from './sections';
import { SECTION_BODIES, type BodyProps } from './shared';

const SIDE: readonly SectionKey[] = SIDEBAR_SECTIONS.frame ?? [];

/**
 * A white card inside a dark frame, with a curved accent at the top. Left: round photo, contact
 * with round icons, skill bars. Right: two-tone name and tab-shaped section headings.
 * In print the card is redrawn on every page (see .cv-frame in print.css).
 */
export function FrameTemplate({ cv }: { cv: CV }) {
  const t = getDictionary(cv.meta.locale);
  const { basics } = cv;
  const sections = visibleSections(cv);
  const side = sections.filter((k) => SIDE.includes(k));
  const main = sections.filter((k) => !SIDE.includes(k));
  const contacts = contactEntries(cv);
  const [first, ...rest] = (basics.fullName || t.yourName).trim().split(/\s+/);

  return (
    <div className="cv-frame-card relative min-h-[calc(var(--cv-page-h)-14mm)] overflow-hidden rounded-[3mm] bg-white text-neutral-700">
      <svg aria-hidden viewBox="0 0 200 60" preserveAspectRatio="none" className="pointer-events-none absolute top-0 right-0 h-[24mm] w-[62%]">
        <path d="M0 0 C60 0 90 46 200 30 V0 Z" style={{ fill: 'var(--cv-frame-light)' }} opacity="0.35" />
        <path d="M40 0 C90 0 120 30 200 16 V0 Z" style={{ fill: 'var(--cv-frame-dark)' }} />
      </svg>

      <div className="relative grid grid-cols-[34%_auto_1fr]">
        <aside className="min-w-0 px-[6mm] pt-[9mm] pb-[8mm] [overflow-wrap:anywhere]">
          {basics.photo && (
            <img
              src={basics.photo}
              alt=""
              className="mx-auto mb-[1.4em] size-[34mm] rounded-full object-cover ring-[1.4mm] ring-offset-[1mm]"
              style={{ '--tw-ring-color': 'var(--cv-frame-light)' } as CSSProperties}
            />
          )}
          {contacts.length > 0 && (
            <SideSection title={t.contact}>
              <ul className="space-y-[0.55em]">
                {contacts.map((c) => (
                  <li key={c.key} className="flex items-center gap-[0.6em]">
                    <span className="grid size-[1.8em] shrink-0 place-items-center rounded-full text-white" style={{ background: 'var(--cv-frame-light)' }}>
                      <Icon name={contactIcon(c.key)} className="size-[0.95em]" />
                    </span>
                    <span className="min-w-0">{c.href ? <a href={c.href}>{c.text}</a> : c.text}</span>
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
        </aside>

        <span aria-hidden className="my-[9mm] w-[0.6mm]" style={{ background: 'var(--cv-frame-dark)' }} />

        <div className="min-w-0 px-[7mm] pt-[9mm] pb-[8mm]">
          <header className="mb-[1.4em]">
            <h1 className="text-[2.3em] leading-tight font-extrabold uppercase" style={{ color: 'var(--cv-frame-dark)' }}>
              <span style={{ color: 'var(--cv-frame-light)' }}>{first}</span> {rest.join(' ')}
            </h1>
            {basics.headline && <p className="text-[1.05em] font-medium tracking-[0.12em] text-neutral-600 uppercase">{basics.headline}</p>}
          </header>
          {main.map((key) => {
            const Body = MAIN_BODIES[key as keyof typeof MAIN_BODIES] ?? SECTION_BODIES[key];
            return (
              <section key={key} className="mb-[1.3em]">
                <Tab>{t.sections[key]}</Tab>
                <Body cv={cv} t={t} />
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Tab({ children }: { children: ReactNode }) {
  return (
    <div className="cv-section-title mb-[0.7em]">
      <h2
        className="w-[78%] rounded-r-full py-[0.3em] pl-[0.8em] text-[1.02em] font-bold tracking-[0.06em] text-white uppercase"
        style={{ background: 'var(--cv-frame-dark)' }}
      >
        {children}
      </h2>
      <div aria-hidden className="mt-[0.25em] h-[0.22em] w-[88%] rounded-r-full" style={{ background: 'var(--cv-frame-light)' }} />
    </div>
  );
}

function SideSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-[1.3em]">
      <h2 className="cv-section-title mb-[0.6em] text-center text-[1.05em] font-bold tracking-[0.1em] uppercase" style={{ color: 'var(--cv-frame-dark)' }}>
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Date column + entry, like the reference layout. */
function Dated({ date, children }: { date: string; children: ReactNode }) {
  return (
    <article className="avoid-break mb-[0.8em] grid grid-cols-[21mm_1fr] gap-x-[3mm] last:mb-0">
      <p className="text-[0.9em] text-neutral-500">{date}</p>
      <div className="min-w-0">{children}</div>
    </article>
  );
}

const MAIN_BODIES = {
  experience: ({ cv, t }: BodyProps) =>
    filledItems.experience(cv).map((e) => {
      const highlights = cleanList(e.highlights);
      return (
        <Dated key={e.id} date={formatDateRange(e.startDate, e.endDate, e.current, t)}>
          <h3 className="font-bold text-neutral-800">{e.position}</h3>
          {(e.company || e.location) && <p>{[e.company, e.location].filter(Boolean).join(', ')}</p>}
          {highlights.length > 0 && (
            <ul className="mt-[0.2em] list-disc pl-[1.2em]">
              {highlights.map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          )}
        </Dated>
      );
    }),
  education: ({ cv, t }: BodyProps) =>
    filledItems.education(cv).map((e) => (
      <Dated key={e.id} date={formatDateRange(e.startDate, e.endDate, false, t)}>
        <h3 className="font-bold text-neutral-800">{[e.degree, e.field].filter(Boolean).join(', ')}</h3>
        {e.institution && <p>{e.institution}</p>}
        {e.gpa && (
          <p>
            {t.gpa}: {e.gpa}
          </p>
        )}
      </Dated>
    )),
  projects: ({ cv, t }: BodyProps) =>
    filledItems.projects(cv).map((p) => (
      <Dated key={p.id} date="">
        <h3 className="font-bold text-neutral-800">{p.name}</h3>
        {p.url && <p className="text-neutral-500">{displayUrl(p.url)}</p>}
        {p.description && <p className="whitespace-pre-line">{p.description}</p>}
        {cleanList(p.tech).length > 0 && (
          <p className="text-neutral-500">
            {t.tech}: {cleanList(p.tech).join(', ')}
          </p>
        )}
      </Dated>
    )),
};

const SIDE_BODIES = {
  skills: ({ cv }: BodyProps) =>
    filledItems.skills(cv).map((s) => (
      <div key={s.id} className="avoid-break mb-[0.7em] last:mb-0">
        <div className="flex items-center gap-[0.6em]">
          <span className="w-[45%] shrink-0 font-semibold text-neutral-800">{s.name}</span>
          {s.level > 0 && (
            <span className="h-[0.35em] flex-1 rounded-full bg-neutral-200">
              <span className="block h-full rounded-full" style={{ width: `${s.level * 20}%`, background: 'var(--cv-frame-light)' }} />
            </span>
          )}
        </div>
        {cleanList(s.keywords).length > 0 && <p className="text-[0.92em]">{cleanList(s.keywords).join(', ')}</p>}
      </div>
    )),
  languages: ({ cv }: BodyProps) =>
    filledItems.languages(cv).map((l) => (
      <p key={l.id}>
        <span className="font-semibold text-neutral-800">{l.name}</span>
        {l.fluency && ` — ${l.fluency}`}
      </p>
    )),
  certifications: ({ cv, t }: BodyProps) =>
    filledItems.certifications(cv).map((c) => (
      <div key={c.id} className="avoid-break mb-[0.6em] last:mb-0">
        <p className="font-semibold text-neutral-800">{c.url ? <a href={c.url}>{c.name}</a> : c.name}</p>
        <p>{[c.issuer, formatYearMonth(c.date, t)].filter(Boolean).join(' · ')}</p>
      </div>
    )),
};
