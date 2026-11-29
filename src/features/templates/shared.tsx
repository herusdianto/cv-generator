import type { ReactNode } from 'react';
import type { CvDictionary } from '../../i18n';
import { cleanList, displayUrl, formatDateRange, formatYearMonth } from '../../lib/format';
import type { CV } from '../../types/cv';
import { filledItems } from './sections';

/** Props every template body component receives. */
export interface BodyProps {
  cv: CV;
  t: CvDictionary;
}

/** Contact details as separate nodes, so a template can join them inline or stack them. */
export function contactItems(cv: CV): ReactNode[] {
  const { basics } = cv;
  const items: ReactNode[] = [];
  if (basics.email)
    items.push(
      <a key="email" href={`mailto:${basics.email}`}>
        {basics.email}
      </a>,
    );
  if (basics.phone)
    items.push(
      <a key="phone" href={`tel:${basics.phone.replace(/\s+/g, '')}`}>
        {basics.phone}
      </a>,
    );
  if (basics.location) items.push(<span key="location">{basics.location}</span>);
  for (const link of basics.links) {
    if (link.url)
      items.push(
        <a key={link.id} href={link.url}>
          {displayUrl(link.url)}
        </a>,
      );
    else if (link.label) items.push(<span key={link.id}>{link.label}</span>);
  }
  return items;
}

export function InlineList({ items, separator = '·' }: { items: ReactNode[]; separator?: string }) {
  return items.map((item, i) => (
    <span key={i}>
      {i > 0 && <span className="px-[0.45em] opacity-50">{separator}</span>}
      {item}
    </span>
  ));
}

export function ItemHeader({ title, date }: { title: ReactNode; date: string }) {
  return (
    <div className="flex items-baseline justify-between gap-[1em]">
      <h3 className="font-semibold">{title}</h3>
      {date && <span className="shrink-0 whitespace-nowrap text-neutral-600">{date}</span>}
    </div>
  );
}

export function Summary({ cv }: BodyProps) {
  return <p className="whitespace-pre-line">{cv.basics.summary.trim()}</p>;
}

export function ExperienceList({ cv, t }: BodyProps) {
  return filledItems.experience(cv).map((e) => {
    const highlights = cleanList(e.highlights);
    return (
      <article key={e.id} className="avoid-break mb-[0.8em] last:mb-0">
        <ItemHeader
          title={[e.position, e.company].filter(Boolean).join(' — ')}
          date={formatDateRange(e.startDate, e.endDate, e.current, t)}
        />
        {e.location && <p className="text-neutral-600">{e.location}</p>}
        {highlights.length > 0 && (
          <ul className="mt-[0.25em] list-disc pl-[1.3em]">
            {highlights.map((h, i) => (
              <li key={i}>{h}</li>
            ))}
          </ul>
        )}
      </article>
    );
  });
}

export function EducationList({ cv, t }: BodyProps) {
  return filledItems.education(cv).map((e) => (
    <article key={e.id} className="avoid-break mb-[0.6em] last:mb-0">
      <ItemHeader
        title={[[e.degree, e.field].filter(Boolean).join(', '), e.institution].filter(Boolean).join(' — ')}
        date={formatDateRange(e.startDate, e.endDate, false, t)}
      />
      {e.gpa && (
        <p className="text-neutral-600">
          {t.gpa}: {e.gpa}
        </p>
      )}
    </article>
  ));
}

export function SkillLines({ cv }: BodyProps) {
  return (
    <ul>
      {filledItems.skills(cv).map((s) => (
        <li key={s.id}>
          {s.name && <span className="font-semibold">{s.name}: </span>}
          {cleanList(s.keywords).join(', ')}
        </li>
      ))}
    </ul>
  );
}

export function ProjectList({ cv, t }: BodyProps) {
  return filledItems.projects(cv).map((p) => {
    const tech = cleanList(p.tech);
    return (
      <article key={p.id} className="avoid-break mb-[0.6em] last:mb-0">
        <p>
          <span className="font-semibold">{p.name}</span>
          {p.url && (
            <>
              <span className="px-[0.45em] opacity-50">·</span>
              <a href={p.url} className="text-neutral-600">
                {displayUrl(p.url)}
              </a>
            </>
          )}
        </p>
        {p.description && <p className="whitespace-pre-line">{p.description}</p>}
        {tech.length > 0 && (
          <p className="text-neutral-600">
            {t.tech}: {tech.join(', ')}
          </p>
        )}
      </article>
    );
  });
}

export function CertificationList({ cv, t }: BodyProps) {
  return filledItems.certifications(cv).map((c) => (
    <article key={c.id} className="avoid-break mb-[0.3em] last:mb-0">
      <ItemHeader
        title={
          <>
            {c.url ? <a href={c.url}>{c.name}</a> : c.name}
            {c.issuer && <span className="font-normal"> — {c.issuer}</span>}
          </>
        }
        date={formatYearMonth(c.date, t)}
      />
    </article>
  ));
}

export function LanguageLine({ cv }: BodyProps) {
  return (
    <p>
      {filledItems
        .languages(cv)
        .map((l) => (l.fluency ? `${l.name} (${l.fluency})` : l.name))
        .join(' · ')}
    </p>
  );
}

/** Default body for each section; templates can override individual ones. */
export const SECTION_BODIES = {
  summary: Summary,
  experience: ExperienceList,
  education: EducationList,
  skills: SkillLines,
  projects: ProjectList,
  certifications: CertificationList,
  languages: LanguageLine,
} as const;
