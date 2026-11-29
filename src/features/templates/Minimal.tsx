import { getDictionary } from '../../i18n';
import type { CV } from '../../types/cv';
import { visibleSections } from './sections';
import { contactItems, InlineList, SECTION_BODIES } from './shared';

/** Quiet single-column layout: light name, section labels in a narrow left gutter, no rules. */
export function MinimalTemplate({ cv }: { cv: CV }) {
  const t = getDictionary(cv.meta.locale);
  const { basics } = cv;
  const contacts = contactItems(cv);

  return (
    <div>
      <header className="mb-[1.8em] flex items-center gap-[1.5em]">
        <div className="min-w-0 flex-1">
          <h1 className="text-[2.6em] leading-tight font-light tracking-tight">{basics.fullName || t.yourName}</h1>
          {basics.headline && <p className="mt-[0.1em] text-[1.15em] text-neutral-600">{basics.headline}</p>}
          {contacts.length > 0 && (
            <p className="mt-[0.6em] text-[0.95em] text-neutral-600">
              <InlineList items={contacts} separator="/" />
            </p>
          )}
        </div>
        {basics.photo && <img src={basics.photo} alt="" className="size-[22mm] shrink-0 rounded-full object-cover" />}
      </header>

      {visibleSections(cv).map((key) => {
        const Body = SECTION_BODIES[key];
        return (
          <section key={key} className="mt-[1.3em] grid grid-cols-[27mm_1fr] gap-x-[6mm]">
            <h2
              className="cv-section-title pt-[0.2em] text-[0.8em] font-semibold tracking-[0.14em] uppercase"
              style={{ color: 'var(--cv-accent)' }}
            >
              {t.sections[key]}
            </h2>
            <div className="min-w-0">
              <Body cv={cv} t={t} />
            </div>
          </section>
        );
      })}
    </div>
  );
}
