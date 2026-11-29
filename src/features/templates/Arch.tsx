import type { CSSProperties, ReactNode } from 'react';
import { getDictionary } from '../../i18n';
import { cleanList, displayUrl, formatDateRange, formatYearMonth } from '../../lib/format';
import type { CV, SectionKey } from '../../types/cv';
import { contactEntries, filledItems, SIDEBAR_SECTIONS, visibleSections } from './sections';
import { type BodyProps } from './shared';

/** Serif used for the name and headings, whatever body font is chosen. */
export const ARCH_SERIF = '"Lora Variable", Lora, Georgia, ui-serif, serif';

const SIDE: readonly SectionKey[] = SIDEBAR_SECTIONS.arch ?? [];

/** "Alex Morgan" -> "AM" (first and last word). */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  const letters = words.length > 1 ? [words[0], words[words.length - 1]] : [words[0]];
  return letters.map((w) => w[0]!.toUpperCase()).join('');
}

/**
 * Warm page. Left: a round photo (or initials) in front of an offset tan circle, a serif name,
 * and an arch-topped panel running to the bottom of the page with the profile, contact, skills,
 * and languages. Right: serif-headed sections with a short tan rule under each heading.
 */
export function ArchTemplate({ cv }: { cv: CV }) {
  const t = getDictionary(cv.meta.locale);
  const { basics } = cv;
  const sections = visibleSections(cv);
  const side = sections.filter((k) => SIDE.includes(k));
  const main = sections.filter((k) => !SIDE.includes(k) && k !== 'summary');
  const contacts = contactEntries(cv);
  const name = basics.fullName || t.yourName;

  return (
    // Pulled over the page's top padding and at least a page tall, so the panel fills page one.
    <div className="-mt-[12mm] grid min-h-[calc(var(--cv-page-h)-12mm)] grid-cols-[42%_58%] text-neutral-700">
      <div className="flex min-w-0 flex-col">
        <div className="relative px-[9mm] pt-[14mm]">
          <span aria-hidden className="absolute top-[8mm] left-[4mm] size-[56mm] rounded-full" style={{ background: 'var(--cv-arch)' }} />
          {basics.photo ? (
            <img
              src={basics.photo}
              alt=""
              className="relative ml-[5mm] size-[48mm] rounded-full object-cover ring-[1.6mm]"
              style={{ '--tw-ring-color': 'var(--cv-side-bg)' } as CSSProperties}
            />
          ) : (
            <div
              className="relative ml-[5mm] grid size-[48mm] place-items-center rounded-full text-[3.4em] font-semibold text-white ring-[1.6mm]"
              style={{ background: 'var(--cv-arch-deep)', fontFamily: ARCH_SERIF, '--tw-ring-color': 'var(--cv-side-bg)' } as CSSProperties}
            >
              {initials(name)}
            </div>
          )}
        </div>

        <div className="px-[9mm] pt-[9mm]">
          <h1 className="text-[1.95em] leading-tight font-semibold tracking-[0.02em] text-neutral-900 uppercase" style={{ fontFamily: ARCH_SERIF }}>
            {name}
          </h1>
          {basics.headline && (
            <p className="mt-[0.15em] text-[1.25em] text-neutral-700 italic" style={{ fontFamily: ARCH_SERIF }}>
              {basics.headline}
            </p>
          )}
        </div>

        <div
          className="mx-[6mm] mt-[8mm] flex-1 rounded-t-[34mm] px-[8mm] pt-[13mm] pb-[10mm] text-neutral-800 [overflow-wrap:anywhere]"
          style={{ background: 'var(--cv-arch)' }}
        >
          {sections.includes('summary') && (
            <PanelSection title={t.sections.summary}>
              <p className="leading-snug whitespace-pre-line">{basics.summary.trim()}</p>
            </PanelSection>
          )}
          {contacts.length > 0 && (
            <PanelSection title={t.contact}>
              {contacts.map((c) => (
                <p key={c.key} className="mb-[0.2em]">
                  {c.href ? <a href={c.href}>{c.text}</a> : c.text}
                </p>
              ))}
            </PanelSection>
          )}
          {side.map((key) => {
            const Body = BODIES[key as keyof typeof BODIES];
            return (
              <PanelSection key={key} title={t.sections[key]}>
                <Body cv={cv} t={t} />
              </PanelSection>
            );
          })}
        </div>
      </div>

      <div className="min-w-0 px-[9mm] pt-[16mm] pb-[16mm] [overflow-wrap:anywhere]">
        {main.map((key) => {
          const Body = BODIES[key as keyof typeof BODIES];
          return (
            <section key={key} className="mb-[1.4em] last:mb-0">
              <h2 className="cv-section-title text-[1.45em] font-bold text-neutral-900" style={{ fontFamily: ARCH_SERIF }}>
                {t.sections[key]}
              </h2>
              <div aria-hidden className="mt-[0.2em] mb-[0.7em] h-[0.6mm] w-[12mm]" style={{ background: 'var(--cv-arch-deep)' }} />
              <Body cv={cv} t={t} />
            </section>
          );
        })}
      </div>
    </div>
  );
}

function PanelSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-[1.3em] last:mb-0">
      <h2 className="cv-section-title mb-[0.4em] text-[1.3em] font-bold text-neutral-900" style={{ fontFamily: ARCH_SERIF }}>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Meta({ children }: { children: ReactNode }) {
  return <p className="text-[0.92em] text-neutral-500">{children}</p>;
}

const BODIES = {
  experience: ({ cv, t }: BodyProps) =>
    filledItems.experience(cv).map((e) => {
      const highlights = cleanList(e.highlights);
      return (
        <article key={e.id} className="avoid-break mb-[0.9em] last:mb-0">
          <h3 className="font-semibold text-neutral-900">{e.position}</h3>
          {(e.company || e.location) && <p>{[e.company, e.location].filter(Boolean).join(', ')}</p>}
          <Meta>{formatDateRange(e.startDate, e.endDate, e.current, t)}</Meta>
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
        <h3 className="font-semibold text-neutral-900">{[e.degree, e.field].filter(Boolean).join(', ')}</h3>
        {e.institution && <p>{e.institution}</p>}
        <Meta>
          {[formatDateRange(e.startDate, e.endDate, false, t), e.gpa && `${t.gpa} ${e.gpa}`].filter(Boolean).join(' · ')}
        </Meta>
      </article>
    )),
  projects: ({ cv, t }: BodyProps) =>
    filledItems.projects(cv).map((p) => (
      <article key={p.id} className="avoid-break mb-[0.7em] last:mb-0">
        <h3 className="font-semibold text-neutral-900">{p.name}</h3>
        {p.url && <Meta>{displayUrl(p.url)}</Meta>}
        {p.description && <p className="whitespace-pre-line">{p.description}</p>}
        {cleanList(p.tech).length > 0 && (
          <Meta>
            {t.tech}: {cleanList(p.tech).join(', ')}
          </Meta>
        )}
      </article>
    )),
  certifications: ({ cv, t }: BodyProps) =>
    filledItems.certifications(cv).map((c) => (
      <article key={c.id} className="avoid-break mb-[0.6em] last:mb-0">
        <h3 className="font-semibold text-neutral-900">{c.url ? <a href={c.url}>{c.name}</a> : c.name}</h3>
        <Meta>{[c.issuer, formatYearMonth(c.date, t)].filter(Boolean).join(' · ')}</Meta>
      </article>
    )),
  skills: ({ cv }: BodyProps) =>
    filledItems.skills(cv).map((s) => (
      <p key={s.id} className="mb-[0.3em] last:mb-0">
        {s.name && <span className="font-semibold text-neutral-900">{s.name}: </span>}
        {cleanList(s.keywords).join(', ')}
      </p>
    )),
  languages: ({ cv }: BodyProps) =>
    filledItems.languages(cv).map((l) => (
      <p key={l.id} className="mb-[0.2em] last:mb-0">
        <span className="font-semibold text-neutral-900">{l.name}</span>
        {l.fluency && ` — ${l.fluency}`}
      </p>
    )),
};
