import { getDictionary } from '../../i18n';
import type { CV } from '../../types/cv';
import { visibleSections } from './sections';
import { contactItems, InlineList, SECTION_BODIES } from './shared';

/**
 * Single-column, ATS-friendly template: standard headings, real text, no tables.
 * Sizes are in `em` so the theme font size scales the whole page.
 */
export function ClassicTemplate({ cv }: { cv: CV }) {
  const t = getDictionary(cv.meta.locale);
  const { basics } = cv;
  const contacts = contactItems(cv);

  return (
    <div>
      <header className="flex items-start gap-[1.5em] border-b-2 pb-[0.9em]" style={{ borderColor: 'var(--cv-accent)' }}>
        <div className="min-w-0 flex-1">
          <h1 className="text-[2.3em] leading-tight font-bold tracking-tight">{basics.fullName || t.yourName}</h1>
          {basics.headline && (
            <p className="text-[1.2em] font-medium" style={{ color: 'var(--cv-accent)' }}>
              {basics.headline}
            </p>
          )}
          {contacts.length > 0 && (
            <p className="mt-[0.4em] text-neutral-600">
              <InlineList items={contacts} />
            </p>
          )}
        </div>
        {basics.photo && <img src={basics.photo} alt="" className="size-[26mm] shrink-0 rounded-full object-cover" />}
      </header>

      {visibleSections(cv).map((key) => {
        const Body = SECTION_BODIES[key];
        return (
          <section key={key} className="mt-[1.1em]">
            <h2
              className="cv-section-title mb-[0.5em] border-b pb-[0.15em] text-[1.05em] font-bold tracking-[0.08em] uppercase"
              style={{ color: 'var(--cv-accent)', borderColor: 'var(--cv-accent)' }}
            >
              {t.sections[key]}
            </h2>
            <Body cv={cv} t={t} />
          </section>
        );
      })}
    </div>
  );
}
