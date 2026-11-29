import type { ReactNode } from 'react';
import { getDictionary } from '../../i18n';
import { cleanList, displayUrl, formatDateRange, formatYearMonth } from '../../lib/format';
import type { CV, SectionKey } from '../../types/cv';
import { filledItems, SIDEBAR_SECTIONS, visibleSections } from './sections';
import { SECTION_BODIES, type BodyProps } from './shared';

const SIDEBAR: readonly SectionKey[] = SIDEBAR_SECTIONS.timeline ?? [];

/**
 * Dark full-height sidebar (photo, contact, education, skills, languages, certifications) and a
 * main column with the name, summary, and experience drawn as a timeline.
 * The sidebar color is drawn on the paper (see .cv-sidebar / .cv-timeline in print.css).
 */
export function TimelineTemplate({ cv }: { cv: CV }) {
  const t = getDictionary(cv.meta.locale);
  const { basics } = cv;
  const sections = visibleSections(cv);
  const side = sections.filter((k) => SIDEBAR.includes(k));
  const main = sections.filter((k) => !SIDEBAR.includes(k) && k !== 'summary');
  const showSummary = sections.includes('summary');
  const [first, ...rest] = (basics.fullName || t.yourName).trim().split(/\s+/);

  const contacts: { label: string; value: ReactNode }[] = [];
  if (basics.phone) contacts.push({ label: t.phone, value: <a href={`tel:${basics.phone.replace(/\s+/g, '')}`}>{basics.phone}</a> });
  if (basics.email) contacts.push({ label: t.email, value: <a href={`mailto:${basics.email}`}>{basics.email}</a> });
  if (basics.location) contacts.push({ label: t.address, value: basics.location });
  for (const link of basics.links) {
    if (link.url) contacts.push({ label: link.label || 'Web', value: <a href={link.url}>{displayUrl(link.url)}</a> });
  }

  return (
    <div className="grid grid-cols-[35%_65%]">
      <aside className="px-[7mm] text-white [overflow-wrap:anywhere]">
        {basics.photo && (
          <img
            src={basics.photo}
            alt=""
            className="mx-auto mb-[1.6em] size-[36mm] rounded-full object-cover ring-[1.2mm] ring-white/90"
          />
        )}
        {contacts.length > 0 && (
          <SideSection title={t.contact}>
            {contacts.map((c, i) => (
              <div key={i} className="mb-[0.55em] last:mb-0">
                <p className="font-semibold">{c.label}</p>
                <p className="text-white/80">{c.value}</p>
              </div>
            ))}
          </SideSection>
        )}
        {side.map((key) => {
          const Body = SIDE_BODIES[key as keyof typeof SIDE_BODIES];
          return (
            <SideSection key={key} title={t.sections[key]}>
              <Body cv={cv} t={t} />
            </SideSection>
          );
        })}
      </aside>

      <div className="px-[9mm]">
        <header className="mb-[1.2em]">
          <h1 className="text-[2.5em] leading-tight tracking-[0.04em]" style={{ color: 'var(--cv-dark)' }}>
            <span className="font-bold">{first}</span> {rest.length > 0 && <span className="font-normal">{rest.join(' ')}</span>}
          </h1>
          {basics.headline && <p className="mt-[0.1em] text-[1.2em] tracking-[0.12em] text-neutral-600">{basics.headline}</p>}
          {showSummary && <p className="mt-[0.8em] whitespace-pre-line text-neutral-700">{basics.summary.trim()}</p>}
        </header>

        {main.map((key) => {
          const Body = key === 'experience' ? ExperienceTimeline : SECTION_BODIES[key];
          return (
            <section key={key} className="mt-[1.2em]">
              <h2
                className="cv-section-title mb-[0.7em] border-b-[1.5px] pb-[0.2em] text-[1.35em] font-bold"
                style={{ color: 'var(--cv-dark)', borderColor: 'var(--cv-dark)' }}
              >
                {t.sections[key]}
              </h2>
              <Body cv={cv} t={t} />
            </section>
          );
        })}
      </div>
    </div>
  );
}

function SideSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-[1.5em]">
      <h2 className="cv-section-title mb-[0.6em] border-b border-white/50 pb-[0.25em] text-[1.25em] font-bold">{title}</h2>
      {children}
    </section>
  );
}

/** Experience with a vertical rail and a ring marker per role. */
function ExperienceTimeline({ cv, t }: BodyProps) {
  return filledItems.experience(cv).map((e) => {
    const highlights = cleanList(e.highlights);
    return (
      <article key={e.id} className="avoid-break group relative pb-[1em] pl-[1.7em] last:pb-0">
        <span aria-hidden className="absolute top-[1.05em] bottom-0 left-[0.38em] w-px bg-neutral-300 group-last:hidden" />
        <span
          aria-hidden
          className="absolute top-[0.3em] left-0 size-[0.85em] rounded-full border-[1.5px] bg-white"
          style={{ borderColor: 'var(--cv-dark)' }}
        />
        <p className="font-semibold">{formatDateRange(e.startDate, e.endDate, e.current, t)}</p>
        {(e.company || e.location) && <p className="text-neutral-600">{[e.company, e.location].filter(Boolean).join(' | ')}</p>}
        {e.position && <h3 className="font-bold">{e.position}</h3>}
        {highlights.length > 0 && (
          <ul className="mt-[0.2em] list-disc pl-[1.2em] text-neutral-700">
            {highlights.map((h, i) => (
              <li key={i}>{h}</li>
            ))}
          </ul>
        )}
      </article>
    );
  });
}

const SIDE_BODIES = {
  education: ({ cv, t }: BodyProps) =>
    filledItems.education(cv).map((e) => (
      <div key={e.id} className="avoid-break mb-[0.7em] last:mb-0">
        <p className="text-white/80">{formatDateRange(e.startDate, e.endDate, false, t)}</p>
        <p className="font-semibold">{[e.degree, e.field].filter(Boolean).join(', ')}</p>
        {e.institution && <p className="text-white/80">{e.institution}</p>}
        {e.gpa && (
          <p className="text-white/80">
            {t.gpa}: {e.gpa}
          </p>
        )}
      </div>
    )),
  skills: ({ cv }: BodyProps) =>
    filledItems.skills(cv).map((s) => (
      <div key={s.id} className="avoid-break mb-[0.6em] last:mb-0">
        {s.name && <p className="font-semibold">{s.name}</p>}
        <ul className="list-disc pl-[1.2em] text-white/85 marker:text-white/60">
          {cleanList(s.keywords).map((k, i) => (
            <li key={i}>{k}</li>
          ))}
        </ul>
      </div>
    )),
  languages: ({ cv }: BodyProps) => (
    <ul className="space-y-[0.2em]">
      {filledItems.languages(cv).map((l) => (
        <li key={l.id}>
          <span className="font-semibold">{l.name}</span>
          {l.fluency && <span className="text-white/80"> — {l.fluency}</span>}
        </li>
      ))}
    </ul>
  ),
  certifications: ({ cv, t }: BodyProps) =>
    filledItems.certifications(cv).map((c) => (
      <div key={c.id} className="avoid-break mb-[0.6em] last:mb-0">
        <p className="font-semibold">{c.url ? <a href={c.url}>{c.name}</a> : c.name}</p>
        <p className="text-white/80">{[c.issuer, formatYearMonth(c.date, t)].filter(Boolean).join(' · ')}</p>
      </div>
    )),
};
