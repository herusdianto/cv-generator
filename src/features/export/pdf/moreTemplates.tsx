import type { ReactElement, ReactNode } from 'react';
import { Image, Link, Page, Path, Polygon, Svg, Text, View } from '@react-pdf/renderer';
import { cleanList, displayUrl, formatDateRange, formatYearMonth } from '../../../lib/format';
import type { SectionKey, TemplateKey } from '../../../types/cv';
import { contactIcon } from '../../templates/icons';
import { contactEntries, filledItems, SIDEBAR_SECTIONS, visibleSections, yearsOfExperience } from '../../templates/sections';
import { Bullets, link, mix, MM, MUTED, PdfIcon, Photo, SectionBody, type Ctx } from './common';

/*
 * PDF versions of the Creative, Frame, Slate, Studio, and Arch templates (units are pt).
 * They mirror the HTML templates in features/templates; when you change one, change the other.
 * Spacing goes *between* items only: react-pdf counts a trailing margin when deciding whether a
 * block still fits, which can push the last section onto an extra page.
 */

type PageSize = 'A4' | 'LETTER';
type PageStyle = Record<string, unknown>;

const gap = (i: number, count: number, size: number) => (i < count - 1 ? size : 0);

/** Splits visible sections into side and main columns for a template. */
function columns(c: Ctx, template: TemplateKey, mainExcludes: SectionKey[] = []) {
  const sections = visibleSections(c.cv);
  const sideKeys = SIDEBAR_SECTIONS[template] ?? [];
  return {
    sections,
    side: sections.filter((k) => sideKeys.includes(k)),
    main: sections.filter((k) => !sideKeys.includes(k) && !mainExcludes.includes(k)),
  };
}

function ContactText({ href, text, color }: { href?: string; text: string; color: string }) {
  return href ? (
    <Link src={href} style={{ ...link, color }}>
      {text}
    </Link>
  ) : (
    <Text>{text}</Text>
  );
}

/** Returns the page for one of these templates, or null for templates handled elsewhere. */
export function renderMorePage(template: TemplateKey, c: Ctx, size: PageSize, pageStyle: PageStyle): ReactElement | null {
  const pageWidth = size === 'LETTER' ? 612 : 595.28;
  switch (template) {
    case 'creative': {
      const panel = mix(c.accent, '#262626', 0.08);
      return (
        <Page size={size} style={{ ...pageStyle, paddingVertical: 12 * MM }}>
          <View fixed style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: '36%', backgroundColor: panel }} />
          <Creative c={c} />
        </Page>
      );
    }
    case 'frame': {
      const dark = mix(c.accent, '#0f172a', 0.55);
      return (
        <Page size={size} style={{ ...pageStyle, paddingTop: 16 * MM, paddingBottom: 14 * MM, paddingHorizontal: 7 * MM }}>
          <View fixed style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: dark }} />
          <View
            fixed
            style={{ position: 'absolute', top: 5 * MM, bottom: 5 * MM, left: 5 * MM, right: 5 * MM, borderRadius: 3 * MM, backgroundColor: '#ffffff' }}
          />
          <Frame c={c} pageWidth={pageWidth} />
        </Page>
      );
    }
    case 'slate':
      return (
        <Page size={size} style={{ ...pageStyle, paddingVertical: 12 * MM, color: '#525252' }}>
          <View fixed style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '35%', backgroundColor: mix(c.accent, '#2a2a2a', 0.06) }} />
          <Slate c={c} pageWidth={pageWidth} />
        </Page>
      );
    case 'studio':
      return (
        <Page size={size} style={{ ...pageStyle, paddingVertical: 12 * MM }}>
          <View fixed style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: mix(c.accent, '#ebe5d9', 0.05) }} />
          <View fixed style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '44%', backgroundColor: studioSide(c.accent) }} />
          <Studio c={c} pageWidth={pageWidth} />
        </Page>
      );
    case 'arch':
      return (
        <Page size={size} style={{ ...pageStyle, paddingVertical: 12 * MM, color: '#404040' }}>
          <View fixed style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: mix(c.accent, '#f2ede5', 0.04) }} />
          <Arch c={c} />
        </Page>
      );
    default:
      return null;
  }
}

/* ---------- Creative ---------- */

const HEXAGON = '25,4 75,4 100,50 75,96 25,96 0,50';

function Creative({ c }: { c: Ctx }) {
  const { basics } = c.cv;
  const { F, t } = c;
  const hi = mix(c.accent, '#ffffff', 0.55);
  const soft = mix('#ffffff', mix(c.accent, '#262626', 0.08), 0.85);
  const { sections, side, main } = columns(c, 'creative', ['summary']);
  const contacts = contactEntries(c.cv);
  const years = yearsOfExperience(c.cv);

  const sideTitle = (title: string) => (
    <Text minPresenceAhead={F * 3} style={{ fontSize: F * 1.3, fontWeight: 800, textTransform: 'uppercase', color: hi, marginBottom: F * 0.5 }}>
      {title}
    </Text>
  );

  return (
    <View style={{ flexDirection: 'row', color: '#404040' }}>
      <View style={{ width: '64%', paddingLeft: 12 * MM, paddingRight: 8 * MM }}>
        <Text style={{ fontSize: F * 3, fontWeight: 800, textTransform: 'uppercase', lineHeight: 1, color: '#262626' }}>
          {basics.fullName || t.yourName}
        </Text>
        {basics.headline ? (
          <View style={{ flexDirection: 'row', marginTop: F * 0.6 }}>
            <Text
              style={{ backgroundColor: c.accent, color: '#ffffff', fontSize: F * 0.95, fontWeight: 600, textTransform: 'uppercase', paddingHorizontal: F * 0.8, paddingVertical: F * 0.25 }}
            >
              {basics.headline}
            </Text>
          </View>
        ) : null}
        {sections.includes('summary') ? <Text style={{ marginTop: F * 0.9 }}>{basics.summary.trim()}</Text> : null}

        {main.map((key) => {
          const band = key === 'experience';
          const label = t.sections[key];
          const labelSize = F * 1.6;
          // The rotated title does not take up layout space, so reserve its length as a minimum height.
          const labelLength = label.length * labelSize * 0.72;
          return (
            <View
              key={key}
              style={{
                flexDirection: 'row',
                marginTop: F * 1.4,
                minHeight: labelLength,
                ...(band
                  ? { backgroundColor: c.accent, color: '#ffffff', marginLeft: -12 * MM, marginRight: -8 * MM, paddingLeft: 12 * MM, paddingRight: 8 * MM, paddingVertical: F * 1.2 }
                  : {}),
              }}
            >
              <View style={{ width: F * 2.2, marginRight: F * 0.8 }}>
                <Text
                  style={{
                    position: 'absolute',
                    width: labelLength,
                    left: (F * 2.2) / 2 - labelLength / 2,
                    top: labelLength / 2 - labelSize / 2,
                    transform: 'rotate(-90deg)',
                    textAlign: 'right',
                    fontSize: labelSize,
                    lineHeight: 1,
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    color: band ? '#ffffff' : c.accent,
                  }}
                >
                  {label}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                {key === 'experience' || key === 'education' ? <CreativeTimeline c={c} section={key} band={band} /> : <SectionBody c={c} section={key} />}
              </View>
            </View>
          );
        })}
      </View>

      <View style={{ width: '36%', paddingHorizontal: 7 * MM, color: soft }}>
        {basics.photo ? (
          <View style={{ alignSelf: 'center', width: 40 * MM, height: 40 * MM, marginBottom: F * 1.5 }}>
            <Svg viewBox="0 0 100 100" style={{ position: 'absolute', top: 0, left: 0, width: 40 * MM, height: 40 * MM }}>
              <Polygon points={HEXAGON} fill={hi} />
            </Svg>
            <Photo src={basics.photo} size={31 * MM} style={{ position: 'absolute', top: 4.5 * MM, left: 4.5 * MM }} />
          </View>
        ) : null}
        {contacts.length > 0 && (
          <View style={{ marginBottom: F * 1.4 }}>
            {sideTitle(t.contact)}
            {contacts.map((entry, i) => (
              <View
                key={entry.key}
                style={{
                  flexDirection: 'row',
                  paddingVertical: F * 0.5,
                  ...(i < contacts.length - 1 ? { borderBottomWidth: 0.6, borderBottomStyle: 'dotted', borderBottomColor: mix('#ffffff', '#262626', 0.3) } : {}),
                }}
              >
                <View style={{ marginTop: F * 0.2, marginRight: F * 0.7 }}>
                  <PdfIcon name={contactIcon(entry.key)} size={F} color={hi} />
                </View>
                <Text style={{ flex: 1 }}>
                  <ContactText href={entry.href} text={entry.text} color={soft} />
                </Text>
              </View>
            ))}
          </View>
        )}
        {side.map((key) => (
          <View key={key} style={{ marginBottom: F * 1.4 }}>
            {sideTitle(t.sections[key])}
            <DarkSideBody c={c} section={key} hi={hi} />
          </View>
        ))}
        {years > 0 ? (
          <View style={{ marginTop: F * 1.2 }}>
            <Text style={{ fontSize: F * 3.2, fontWeight: 800, color: hi, lineHeight: 1 }}>{`${years}+`}</Text>
            <Text style={{ fontSize: F * 1.2, fontWeight: 800, color: '#ffffff', textTransform: 'uppercase', lineHeight: 1.1 }}>{t.yearsOfExperience}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

function CreativeTimeline({ c, section, band }: { c: Ctx; section: 'experience' | 'education'; band: boolean }) {
  const { F, t, cv } = c;
  const rows =
    section === 'experience'
      ? filledItems.experience(cv).map((e) => ({
          id: e.id,
          start: formatYearMonth(e.startDate, t),
          end: e.current ? t.present : formatYearMonth(e.endDate, t),
          title: e.position,
          sub: [e.company, e.location].filter(Boolean).join(', '),
          bullets: cleanList(e.highlights),
          extra: '',
        }))
      : filledItems.education(cv).map((e) => ({
          id: e.id,
          start: formatYearMonth(e.startDate, t),
          end: formatYearMonth(e.endDate, t),
          title: [e.degree, e.field].filter(Boolean).join(', '),
          sub: e.institution,
          bullets: [] as string[],
          extra: e.gpa ? `${t.gpa}: ${e.gpa}` : '',
        }));

  return rows.map((r, i) => {
    const last = i === rows.length - 1;
    return (
      <View key={r.id} wrap={false} style={{ flexDirection: 'row' }}>
        <View style={{ width: F * 4.6, paddingRight: F * 0.4 }}>
          <Text style={{ textAlign: 'right', fontSize: F * 0.92, fontWeight: 700, lineHeight: 1.2 }}>{r.start}</Text>
          {r.end ? <Text style={{ textAlign: 'right', fontSize: F * 0.92, fontWeight: 700, lineHeight: 1.2 }}>{r.end}</Text> : null}
        </View>
        <View style={{ width: F * 1.2 }}>
          <View
            style={{ position: 'absolute', top: F * 0.35, left: F * 0.325, width: F * 0.55, height: F * 0.55, borderRadius: F * 0.275, backgroundColor: band ? '#ffffff' : '#a3a3a3' }}
          />
          {!last && (
            <View style={{ position: 'absolute', top: F * 0.9, bottom: 0, left: F * 0.6 - 0.3, width: 0.6, backgroundColor: band ? mix('#ffffff', c.accent, 0.6) : '#d4d4d4' }} />
          )}
        </View>
        <View style={{ flex: 1, paddingBottom: last ? 0 : F * 0.9 }}>
          <Text style={{ fontWeight: 700, textTransform: 'uppercase' }}>{r.title}</Text>
          {r.sub ? <Text style={{ color: band ? mix('#ffffff', c.accent, 0.85) : c.accent }}>{r.sub}</Text> : null}
          {r.extra ? <Text>{r.extra}</Text> : null}
          {r.bullets.length > 0 && <Bullets c={c} items={r.bullets} />}
        </View>
      </View>
    );
  });
}

/** Skills, languages, and certifications on a dark panel (Creative, Slate). */
function DarkSideBody({ c, section, hi }: { c: Ctx; section: SectionKey; hi: string }) {
  const { F, t, cv } = c;
  switch (section) {
    case 'skills': {
      const items = filledItems.skills(cv);
      return items.map((s, i) => (
        <View key={s.id} wrap={false} style={{ marginBottom: gap(i, items.length, F * 0.7) }}>
          {s.name ? <Text style={{ fontWeight: 600, color: '#ffffff' }}>{s.name}</Text> : null}
          {s.level > 0 && (
            <View style={{ marginVertical: F * 0.3, height: F * 0.3, backgroundColor: mix('#ffffff', '#262626', 0.15) }}>
              <View style={{ width: `${s.level * 20}%`, height: '100%', backgroundColor: hi }} />
            </View>
          )}
          {cleanList(s.keywords).length > 0 ? <Text>{cleanList(s.keywords).join(', ')}</Text> : null}
        </View>
      ));
    }
    case 'languages':
      return filledItems.languages(cv).map((l) => (
        <Text key={l.id}>
          <Text style={{ fontWeight: 600, color: '#ffffff' }}>{l.name}</Text>
          {l.fluency ? ` — ${l.fluency}` : ''}
        </Text>
      ));
    case 'certifications': {
      const items = filledItems.certifications(cv);
      return items.map((cert, i) => (
        <View key={cert.id} wrap={false} style={{ marginBottom: gap(i, items.length, F * 0.6) }}>
          <Text style={{ fontWeight: 600, color: '#ffffff' }}>{cert.name}</Text>
          <Text>{[cert.issuer, formatYearMonth(cert.date, t)].filter(Boolean).join(' · ')}</Text>
        </View>
      ));
    }
    case 'education': {
      const items = filledItems.education(cv);
      return items.map((e, i) => (
        <View key={e.id} wrap={false} style={{ marginBottom: gap(i, items.length, F * 0.7) }}>
          <Text style={{ fontWeight: 700, color: '#ffffff', textTransform: 'uppercase' }}>{e.institution}</Text>
          <Text style={{ fontSize: F * 0.92, textTransform: 'uppercase' }}>{[e.degree, e.field].filter(Boolean).join(', ')}</Text>
          <Text style={{ fontSize: F * 0.92 }}>{formatDateRange(e.startDate, e.endDate, false, t)}</Text>
        </View>
      ));
    }
    default:
      return <SectionBody c={c} section={section} />;
  }
}

/* ---------- Frame ---------- */

function Frame({ c, pageWidth }: { c: Ctx; pageWidth: number }) {
  const { basics } = c.cv;
  const { F, t } = c;
  const dark = mix(c.accent, '#0f172a', 0.55);
  const light = mix(c.accent, '#ffffff', 0.45);
  const { side, main } = columns(c, 'frame');
  const contacts = contactEntries(c.cv);
  const [first, ...rest] = (basics.fullName || t.yourName).trim().split(/\s+/);
  const ink = '#262626';

  const sideTitle = (title: string) => (
    <Text minPresenceAhead={F * 3} style={{ textAlign: 'center', fontSize: F * 1.05, fontWeight: 700, textTransform: 'uppercase', color: dark, marginBottom: F * 0.6 }}>
      {title}
    </Text>
  );

  const tab = (title: string) => (
    <View minPresenceAhead={F * 4} style={{ marginBottom: F * 0.7 }}>
      <Text
        style={{ width: '78%', backgroundColor: dark, color: '#ffffff', fontSize: F * 1.02, fontWeight: 700, textTransform: 'uppercase', paddingVertical: F * 0.3, paddingLeft: F * 0.8, borderTopRightRadius: F * 2, borderBottomRightRadius: F * 2 }}
      >
        {title}
      </Text>
      <View style={{ width: '88%', height: F * 0.22, marginTop: F * 0.25, backgroundColor: light, borderTopRightRadius: F, borderBottomRightRadius: F }} />
    </View>
  );

  const dated = (key: string, date: string, i: number, count: number, children: ReactNode) => (
    <View key={key} wrap={false} style={{ flexDirection: 'row', marginBottom: gap(i, count, F * 0.8) }}>
      <Text style={{ width: 21 * MM, marginRight: 3 * MM, fontSize: F * 0.9, color: '#737373' }}>{date}</Text>
      <View style={{ flex: 1 }}>{children}</View>
    </View>
  );

  const mainBody = (key: SectionKey): ReactNode => {
    const { cv } = c;
    if (key === 'experience') {
      const items = filledItems.experience(cv);
      return items.map((e, i) =>
        dated(e.id, formatDateRange(e.startDate, e.endDate, e.current, t), i, items.length, (
          <>
            <Text style={{ fontWeight: 700, color: ink }}>{e.position}</Text>
            {e.company || e.location ? <Text>{[e.company, e.location].filter(Boolean).join(', ')}</Text> : null}
            {cleanList(e.highlights).length > 0 && <Bullets c={c} items={cleanList(e.highlights)} />}
          </>
        )),
      );
    }
    if (key === 'education') {
      const items = filledItems.education(cv);
      return items.map((e, i) =>
        dated(e.id, formatDateRange(e.startDate, e.endDate, false, t), i, items.length, (
          <>
            <Text style={{ fontWeight: 700, color: ink }}>{[e.degree, e.field].filter(Boolean).join(', ')}</Text>
            {e.institution ? <Text>{e.institution}</Text> : null}
            {e.gpa ? <Text>{`${t.gpa}: ${e.gpa}`}</Text> : null}
          </>
        )),
      );
    }
    if (key === 'projects') {
      const items = filledItems.projects(cv);
      return items.map((p, i) =>
        dated(p.id, '', i, items.length, (
          <>
            <Text style={{ fontWeight: 700, color: ink }}>{p.name}</Text>
            {p.url ? <Text style={{ color: '#737373' }}>{displayUrl(p.url)}</Text> : null}
            {p.description ? <Text>{p.description}</Text> : null}
            {cleanList(p.tech).length > 0 ? <Text style={{ color: '#737373' }}>{`${t.tech}: ${cleanList(p.tech).join(', ')}`}</Text> : null}
          </>
        )),
      );
    }
    return <SectionBody c={c} section={key} />;
  };

  const sideBody = (key: SectionKey): ReactNode => {
    const { cv } = c;
    if (key === 'skills') {
      const items = filledItems.skills(cv);
      return items.map((s, i) => (
        <View key={s.id} wrap={false} style={{ marginBottom: gap(i, items.length, F * 0.7) }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={{ width: '45%', fontWeight: 600, color: ink }}>{s.name}</Text>
            {s.level > 0 && (
              <View style={{ flex: 1, height: F * 0.35, borderRadius: F, backgroundColor: '#e5e5e5', marginLeft: F * 0.6 }}>
                <View style={{ width: `${s.level * 20}%`, height: '100%', borderRadius: F, backgroundColor: light }} />
              </View>
            )}
          </View>
          {cleanList(s.keywords).length > 0 ? <Text style={{ fontSize: F * 0.92 }}>{cleanList(s.keywords).join(', ')}</Text> : null}
        </View>
      ));
    }
    if (key === 'languages')
      return filledItems.languages(cv).map((l) => (
        <Text key={l.id}>
          <Text style={{ fontWeight: 600, color: ink }}>{l.name}</Text>
          {l.fluency ? ` — ${l.fluency}` : ''}
        </Text>
      ));
    if (key === 'certifications') {
      const items = filledItems.certifications(cv);
      return items.map((cert, i) => (
        <View key={cert.id} wrap={false} style={{ marginBottom: gap(i, items.length, F * 0.6) }}>
          <Text style={{ fontWeight: 600, color: ink }}>{cert.name}</Text>
          <Text>{[cert.issuer, formatYearMonth(cert.date, t)].filter(Boolean).join(' · ')}</Text>
        </View>
      ));
    }
    return <SectionBody c={c} section={key} />;
  };

  const ring = 1.4 * MM;
  const photo = 34 * MM;

  return (
    <View style={{ color: '#404040' }}>
      {/* Decorative curve in the card's top-right corner (first page only). */}
      <Svg
        viewBox="0 0 200 60"
        preserveAspectRatio="none"
        style={{ position: 'absolute', top: -11 * MM, right: -2 * MM, width: (pageWidth - 10 * MM) * 0.62, height: 24 * MM }}
      >
        <Path d="M0 0 C60 0 90 46 200 30 V0 Z" fill={light} fillOpacity={0.35} />
        <Path d="M40 0 C90 0 120 30 200 16 V0 Z" fill={dark} />
      </Svg>
      <View style={{ flexDirection: 'row' }}>
        <View style={{ width: '34%', paddingHorizontal: 6 * MM }}>
          {basics.photo ? (
            <View style={{ alignSelf: 'center', marginBottom: F * 1.4, padding: MM, borderWidth: ring, borderColor: light, borderRadius: photo }}>
              <Photo src={basics.photo} size={photo - 2 * MM - 2 * ring} />
            </View>
          ) : null}
          {contacts.length > 0 && (
            <View style={{ marginBottom: F * 1.3 }}>
              {sideTitle(t.contact)}
              {contacts.map((entry, i) => (
                <View key={entry.key} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: gap(i, contacts.length, F * 0.55) }}>
                  <View
                    style={{ width: F * 1.8, height: F * 1.8, borderRadius: F * 0.9, backgroundColor: light, alignItems: 'center', justifyContent: 'center', marginRight: F * 0.6 }}
                  >
                    <PdfIcon name={contactIcon(entry.key)} size={F * 0.95} color="#ffffff" />
                  </View>
                  <Text style={{ flex: 1 }}>
                    <ContactText href={entry.href} text={entry.text} color="#404040" />
                  </Text>
                </View>
              ))}
            </View>
          )}
          {side.map((key) => (
            <View key={key} style={{ marginBottom: F * 1.3 }}>
              {sideTitle(t.sections[key])}
              {sideBody(key)}
            </View>
          ))}
        </View>
        <View style={{ width: 0.6 * MM, backgroundColor: dark }} />
        <View style={{ flex: 1, paddingHorizontal: 7 * MM }}>
          <View style={{ marginBottom: F * 1.4 }}>
            <Text style={{ fontSize: F * 2.3, fontWeight: 800, textTransform: 'uppercase', color: dark, lineHeight: 1.25 }}>
              <Text style={{ color: light }}>{first}</Text>
              {rest.length > 0 ? ` ${rest.join(' ')}` : ''}
            </Text>
            {basics.headline ? <Text style={{ fontSize: F * 1.05, fontWeight: 500, textTransform: 'uppercase', color: MUTED }}>{basics.headline}</Text> : null}
          </View>
          {main.map((key, i) => (
            <View key={key} style={{ marginTop: i > 0 ? F * 1.3 : 0 }}>
              {tab(t.sections[key])}
              {mainBody(key)}
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

/* ---------- Slate ---------- */

function Slate({ c, pageWidth }: { c: Ctx; pageWidth: number }) {
  const { basics } = c.cv;
  const { F, t } = c;
  const hi = mix(c.accent, '#ffffff', 0.55);
  const soft = mix('#ffffff', '#2a2a2a', 0.8);
  const { side, main } = columns(c, 'slate');
  const contacts = contactEntries(c.cv);
  const words = (basics.fullName || t.yourName).trim().split(/\s+/);
  const last = words.length > 1 ? words.pop()! : '';
  const ink = '#262626';

  const heading = (title: string, dark: boolean) => (
    <View minPresenceAhead={F * 4} style={{ marginBottom: F * 0.6 }}>
      <View style={{ position: 'absolute', left: -5.6 * MM - 0.65 * MM, top: F * 0.12, width: 1.3 * MM, height: F * 1.1, borderRadius: MM, backgroundColor: dark ? hi : c.accent }} />
      <Text style={{ fontSize: F * 1.15, fontWeight: 800, textTransform: 'uppercase', color: dark ? '#ffffff' : ink }}>{title}</Text>
    </View>
  );

  const mainBody = (key: SectionKey): ReactNode => {
    const { cv } = c;
    if (key === 'summary') return <Text>{basics.summary.trim()}</Text>;
    if (key === 'experience') {
      const items = filledItems.experience(cv);
      return items.map((e, i) => (
        <View key={e.id} wrap={false} style={{ marginBottom: gap(i, items.length, F * 0.9) }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ flex: 1, fontWeight: 700, color: ink, textTransform: 'uppercase', paddingRight: F }}>{e.position}</Text>
            <Text style={{ fontWeight: 600, color: '#404040' }}>{formatDateRange(e.startDate, e.endDate, e.current, t)}</Text>
          </View>
          {e.company || e.location ? <Text style={{ color: '#737373' }}>{[e.company, e.location].filter(Boolean).join(' / ')}</Text> : null}
          {cleanList(e.highlights).length > 0 && <Bullets c={c} items={cleanList(e.highlights)} />}
        </View>
      ));
    }
    if (key === 'skills') {
      const items = filledItems.skills(cv);
      return (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {items.map((s, i) => (
            <View key={s.id} wrap={false} style={{ width: '50%', paddingRight: i % 2 === 0 ? 3 * MM : 0, paddingLeft: i % 2 === 1 ? 3 * MM : 0, marginBottom: F * 0.6 }}>
              <Text style={{ fontWeight: 600, color: ink }}>{s.name}</Text>
              {s.level > 0 && (
                <View style={{ marginVertical: F * 0.25, height: F * 0.3, backgroundColor: '#e5e5e5' }}>
                  <View style={{ width: `${s.level * 20}%`, height: '100%', backgroundColor: c.accent }} />
                </View>
              )}
              {cleanList(s.keywords).length > 0 ? <Text style={{ fontSize: F * 0.92 }}>{cleanList(s.keywords).join(', ')}</Text> : null}
            </View>
          ))}
        </View>
      );
    }
    return <SectionBody c={c} section={key} />;
  };

  const sideWidth = pageWidth * 0.35;

  return (
    // Pulled up over the page's top padding so the diagonal and the name band start at the page edge.
    <View style={{ flexDirection: 'row', marginTop: -12 * MM }}>
      <View style={{ width: '35%', color: soft }}>
        <Svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', top: 0, left: 0, width: sideWidth, height: 46 * MM }}>
          <Polygon points="0,0 100,0 0,100" fill={c.accent} />
        </Svg>
        <View style={{ paddingTop: 12 * MM, paddingHorizontal: 6 * MM, paddingBottom: 2 * MM, alignItems: 'center' }}>
          {basics.photo ? (
            // react-pdf ignores borders on images, so the white edge is a backing shape.
            <View
              style={{ padding: 1.2 * MM, backgroundColor: '#ffffff', borderTopLeftRadius: 16.5 * MM, borderTopRightRadius: 16.5 * MM, borderBottomLeftRadius: 5 * MM, borderBottomRightRadius: 5 * MM }}
            >
              <Image
                src={basics.photo}
                style={{ width: 30.6 * MM, height: 35.6 * MM, objectFit: 'cover', borderTopLeftRadius: 15.3 * MM, borderTopRightRadius: 15.3 * MM, borderBottomLeftRadius: 4 * MM, borderBottomRightRadius: 4 * MM }}
              />
            </View>
          ) : (
            <View style={{ height: 20 * MM }} />
          )}
        </View>
        <View style={{ paddingTop: 6 * MM, paddingRight: 6 * MM, paddingLeft: 13 * MM }}>
          <View style={{ position: 'absolute', top: 0, bottom: 0, left: 8 * MM, width: 0.6, backgroundColor: mix('#ffffff', '#2a2a2a', 0.25) }} />
          {contacts.length > 0 && (
            <View style={{ marginBottom: F * 1.4 }}>
              {heading(t.contact, true)}
              {contacts.map((entry, i) => (
                <View key={entry.key} style={{ flexDirection: 'row', marginBottom: gap(i, contacts.length, F * 0.45) }}>
                  <View style={{ marginTop: F * 0.2, marginRight: F * 0.6 }}>
                    <PdfIcon name={contactIcon(entry.key)} size={F * 0.95} color={hi} />
                  </View>
                  <Text style={{ flex: 1 }}>
                    <ContactText href={entry.href} text={entry.text} color={soft} />
                  </Text>
                </View>
              ))}
            </View>
          )}
          {side.map((key) => (
            <View key={key} style={{ marginBottom: F * 1.4 }}>
              {heading(t.sections[key], true)}
              <DarkSideBody c={c} section={key} hi={hi} />
            </View>
          ))}
        </View>
      </View>

      <View style={{ width: '65%' }}>
        <View style={{ marginTop: 12 * MM, backgroundColor: '#f5f5f5', paddingVertical: 7 * MM, paddingRight: 8 * MM, paddingLeft: 11 * MM }}>
          <View style={{ position: 'absolute', top: '25%', left: 5 * MM, height: '50%', width: 1.3 * MM, borderRadius: MM, backgroundColor: c.accent }} />
          <Text style={{ fontSize: F * 2.2, fontWeight: 800, textTransform: 'uppercase', color: ink, lineHeight: 1.25 }}>
            {words.join(' ')}
            {last ? <Text style={{ color: c.accent }}>{` ${last}`}</Text> : null}
          </Text>
          {basics.headline ? <Text style={{ textTransform: 'uppercase', color: '#737373' }}>{basics.headline}</Text> : null}
        </View>
        <View style={{ paddingTop: 7 * MM, paddingRight: 8 * MM, paddingLeft: 11 * MM }}>
          <View style={{ position: 'absolute', top: 0, bottom: 0, left: 5.6 * MM, width: 0.6, backgroundColor: '#d4d4d4' }} />
          {main.map((key, i) => (
            <View key={key} style={{ marginTop: i > 0 ? F * 1.4 : 0 }}>
              {heading(t.sections[key], false)}
              {mainBody(key)}
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

/* ---------- Studio ---------- */

const studioSide = (accent: string) => mix(accent, '#232a36', 0.25);

function Studio({ c, pageWidth }: { c: Ctx; pageWidth: number }) {
  const { basics } = c.cv;
  const { F, t } = c;
  const sideBg = studioSide(c.accent);
  const soft = mix('#ffffff', sideBg, 0.8);
  const { sections, side, main } = columns(c, 'studio', ['summary']);
  const contacts = contactEntries(c.cv);
  const ink = '#262626';

  const dots = (key: string) => (
    <View key={key} style={{ height: F * 0.7, marginVertical: F * 1.1 }}>
      <View style={{ position: 'absolute', top: F * 0.35, left: 0, right: 0, height: 0.6, backgroundColor: mix('#ffffff', sideBg, 0.45) }} />
      {['0%', '33.3%', '66.6%', '100%'].map((x) => (
        <View
          key={x}
          style={{ position: 'absolute', top: 0, left: x, marginLeft: -F * 0.35, width: F * 0.7, height: F * 0.7, borderRadius: F * 0.35, borderWidth: 0.6, borderColor: mix('#ffffff', sideBg, 0.7), backgroundColor: sideBg }}
        />
      ))}
    </View>
  );

  const ruled = (title: string) => (
    <View
      minPresenceAhead={F * 4}
      style={{ flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 0.6, borderBottomWidth: 0.6, borderColor: '#a3a3a3', paddingVertical: F * 0.35, marginBottom: F * 0.8 }}
    >
      <Text style={{ fontSize: F * 1.15, fontWeight: 500, textTransform: 'uppercase', color: '#404040' }}>{title}</Text>
      <Text style={{ fontSize: F * 1.15, color: '#737373' }}>•••••</Text>
    </View>
  );

  const mainBody = (key: SectionKey): ReactNode => {
    const { cv } = c;
    if (key === 'experience') {
      const items = filledItems.experience(cv);
      return items.map((e, i) => {
        const year = /^\d{4}/.exec(e.startDate)?.[0] ?? '';
        return (
          <View key={e.id} wrap={false} style={{ flexDirection: 'row', marginBottom: gap(i, items.length, F * 0.9) }}>
            <View style={{ width: F * 1.6 * 1.65, marginRight: F * 0.7 }}>
              <Text style={{ fontSize: F * 1.6, fontWeight: 700, lineHeight: 0.95, color: ink }}>{year.slice(0, 2)}</Text>
              <Text style={{ fontSize: F * 1.6, fontWeight: 700, lineHeight: 0.95, color: ink }}>{year.slice(2)}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: 700, color: ink }}>{[e.company, e.position].filter(Boolean).join(' — ')}</Text>
              <Text style={{ fontSize: F * 0.92, color: '#737373' }}>
                {[formatDateRange(e.startDate, e.endDate, e.current, t), e.location].filter(Boolean).join(' · ')}
              </Text>
              {cleanList(e.highlights).length > 0 && <Bullets c={c} items={cleanList(e.highlights)} />}
            </View>
          </View>
        );
      });
    }
    if (key === 'skills')
      return filledItems.skills(cv).map((s) => (
        <Text key={s.id} style={{ marginBottom: F * 0.3 }}>
          {s.name ? <Text style={{ fontWeight: 600, color: ink }}>{`${s.name}: `}</Text> : null}
          {cleanList(s.keywords).join(', ')}
        </Text>
      ));
    return <SectionBody c={c} section={key} />;
  };

  const sideBody = (key: SectionKey): ReactNode => {
    const { cv } = c;
    if (key === 'education') {
      const items = filledItems.education(cv);
      return items.map((e, i) => (
        <View key={e.id} wrap={false} style={{ marginBottom: gap(i, items.length, F * 0.5) }}>
          <Text>{formatDateRange(e.startDate, e.endDate, false, t)}</Text>
          <Text style={{ color: '#ffffff' }}>{[e.degree, e.field].filter(Boolean).join(', ')}</Text>
          <Text>{e.institution}</Text>
        </View>
      ));
    }
    if (key === 'certifications') {
      const items = filledItems.certifications(cv);
      return items.map((cert, i) => (
        <View key={cert.id} wrap={false} style={{ marginBottom: gap(i, items.length, F * 0.5) }}>
          <Text style={{ color: '#ffffff' }}>{cert.name}</Text>
          <Text>{[cert.issuer, formatYearMonth(cert.date, t)].filter(Boolean).join(' · ')}</Text>
        </View>
      ));
    }
    return <SectionBody c={c} section={key} />;
  };

  return (
    <View style={{ flexDirection: 'row', color: '#404040' }}>
      <View style={{ width: '44%', color: soft }}>
        {basics.photo ? (
          // Pulled up over the page's top padding so the photo reaches the page edge.
          <Image src={basics.photo} style={{ width: pageWidth * 0.44, height: 78 * MM, objectFit: 'cover', marginTop: -12 * MM, marginBottom: 5 * MM }} />
        ) : (
          <View style={{ height: 6 * MM }} />
        )}
        <View style={{ paddingHorizontal: 8 * MM }}>
          <Text style={{ fontSize: F * 2.4, fontWeight: 500, textTransform: 'uppercase', color: '#ffffff', lineHeight: 1.05 }}>{basics.fullName || t.yourName}</Text>
          {basics.headline ? <Text style={{ fontSize: F * 1.05, textTransform: 'uppercase', marginTop: F * 0.2 }}>{basics.headline}</Text> : null}
          {sections.includes('summary') ? (
            <>
              {dots('d-summary')}
              <Text style={{ fontSize: F * 1.4, fontWeight: 500, color: '#ffffff', marginBottom: F * 0.4 }}>{t.sections.summary}</Text>
              <Text>{basics.summary.trim()}</Text>
            </>
          ) : null}
          {contacts.length > 0 ? (
            <>
              {dots('d-contact')}
              {contacts.map((entry, i) => (
                <Text key={entry.key} style={{ marginBottom: gap(i, contacts.length, F * 0.25) }}>
                  <ContactText href={entry.href} text={entry.text} color={soft} />
                </Text>
              ))}
            </>
          ) : null}
          {side.map((key) => (
            <View key={key}>
              {dots(`d-${key}`)}
              <Text minPresenceAhead={F * 3} style={{ fontSize: F * 1.25, fontWeight: 500, color: '#ffffff', marginBottom: F * 0.4 }}>
                {t.sections[key]}
              </Text>
              {sideBody(key)}
            </View>
          ))}
        </View>
      </View>
      <View style={{ width: '56%', paddingHorizontal: 7 * MM }}>
        {main.map((key, i) => (
          <View key={key} style={{ marginTop: i > 0 ? F * 1.4 : 0 }}>
            {ruled(t.sections[key])}
            {mainBody(key)}
          </View>
        ))}
      </View>
    </View>
  );
}

/* ---------- Arch ---------- */

const SERIF = 'Lora';

function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  const letters = words.length > 1 ? [words[0], words[words.length - 1]] : [words[0]];
  return letters.map((w) => w[0]!.toUpperCase()).join('');
}

function Arch({ c }: { c: Ctx }) {
  const { basics } = c.cv;
  const { F, t } = c;
  const page = mix(c.accent, '#f2ede5', 0.04);
  const tan = mix(c.accent, '#d3c9b6', 0.14);
  const deep = mix(c.accent, '#9c8f78', 0.22);
  const { sections, side, main } = columns(c, 'arch', ['summary']);
  const contacts = contactEntries(c.cv);
  const name = basics.fullName || t.yourName;
  const ink = '#171717';
  const meta = { fontSize: F * 0.92, color: '#737373' };

  const body = (key: SectionKey): ReactNode => {
    const { cv } = c;
    switch (key) {
      case 'experience': {
        const items = filledItems.experience(cv);
        return items.map((e, i) => (
          <View key={e.id} wrap={false} style={{ marginBottom: gap(i, items.length, F * 0.9) }}>
            <Text style={{ fontWeight: 600, color: ink }}>{e.position}</Text>
            {e.company || e.location ? <Text>{[e.company, e.location].filter(Boolean).join(', ')}</Text> : null}
            <Text style={meta}>{formatDateRange(e.startDate, e.endDate, e.current, t)}</Text>
            {cleanList(e.highlights).length > 0 && <Bullets c={c} items={cleanList(e.highlights)} />}
          </View>
        ));
      }
      case 'education': {
        const items = filledItems.education(cv);
        return items.map((e, i) => (
          <View key={e.id} wrap={false} style={{ marginBottom: gap(i, items.length, F * 0.7) }}>
            <Text style={{ fontWeight: 600, color: ink }}>{[e.degree, e.field].filter(Boolean).join(', ')}</Text>
            {e.institution ? <Text>{e.institution}</Text> : null}
            <Text style={meta}>
              {[formatDateRange(e.startDate, e.endDate, false, t), e.gpa && `${t.gpa} ${e.gpa}`].filter(Boolean).join(' · ')}
            </Text>
          </View>
        ));
      }
      case 'projects': {
        const items = filledItems.projects(cv);
        return items.map((p, i) => (
          <View key={p.id} wrap={false} style={{ marginBottom: gap(i, items.length, F * 0.7) }}>
            <Text style={{ fontWeight: 600, color: ink }}>{p.name}</Text>
            {p.url ? <Text style={meta}>{displayUrl(p.url)}</Text> : null}
            {p.description ? <Text>{p.description}</Text> : null}
            {cleanList(p.tech).length > 0 ? <Text style={meta}>{`${t.tech}: ${cleanList(p.tech).join(', ')}`}</Text> : null}
          </View>
        ));
      }
      case 'certifications': {
        const items = filledItems.certifications(cv);
        return items.map((cert, i) => (
          <View key={cert.id} wrap={false} style={{ marginBottom: gap(i, items.length, F * 0.6) }}>
            <Text style={{ fontWeight: 600, color: ink }}>{cert.name}</Text>
            <Text style={meta}>{[cert.issuer, formatYearMonth(cert.date, t)].filter(Boolean).join(' · ')}</Text>
          </View>
        ));
      }
      case 'skills':
        return filledItems.skills(cv).map((s) => (
          <Text key={s.id} style={{ marginBottom: F * 0.3 }}>
            {s.name ? <Text style={{ fontWeight: 600, color: ink }}>{`${s.name}: `}</Text> : null}
            {cleanList(s.keywords).join(', ')}
          </Text>
        ));
      case 'languages':
        return filledItems.languages(cv).map((l) => (
          <Text key={l.id} style={{ marginBottom: F * 0.2 }}>
            <Text style={{ fontWeight: 600, color: ink }}>{l.name}</Text>
            {l.fluency ? ` — ${l.fluency}` : ''}
          </Text>
        ));
      default:
        return <SectionBody c={c} section={key} />;
    }
  };

  const panelBlocks = [
    ...(sections.includes('summary') ? [{ key: 'summary', title: t.sections.summary, content: <Text>{basics.summary.trim()}</Text> }] : []),
    ...(contacts.length
      ? [
          {
            key: 'contact',
            title: t.contact,
            content: contacts.map((entry) => (
              <Text key={entry.key} style={{ marginBottom: F * 0.2 }}>
                <ContactText href={entry.href} text={entry.text} color="#262626" />
              </Text>
            )),
          },
        ]
      : []),
    ...side.map((key) => ({ key, title: t.sections[key], content: body(key) })),
  ];

  const photo = 48 * MM;
  const ring = 1.6 * MM;

  return (
    // Pulled over the page's top padding. The panel is as tall as its content: making it fill the
    // page (minHeight + flexGrow) sends react-pdf into an endless page-break loop on multi-page CVs.
    <View style={{ flexDirection: 'row', marginTop: -12 * MM, color: '#404040' }}>
      <View style={{ width: '42%', flexDirection: 'column' }}>
        <View style={{ paddingTop: 14 * MM, paddingLeft: 9 * MM }}>
          <View style={{ position: 'absolute', top: 8 * MM, left: 4 * MM, width: 56 * MM, height: 56 * MM, borderRadius: 28 * MM, backgroundColor: tan }} />
          <View style={{ marginLeft: 5 * MM - ring, width: photo + 2 * ring, height: photo + 2 * ring, borderRadius: photo, backgroundColor: page, alignItems: 'center', justifyContent: 'center' }}>
            {basics.photo ? (
              <Photo src={basics.photo} size={photo} />
            ) : (
              <View style={{ width: photo, height: photo, borderRadius: photo / 2, backgroundColor: deep, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: SERIF, fontSize: F * 3.4, fontWeight: 600, color: '#ffffff', lineHeight: 1 }}>{initials(name)}</Text>
              </View>
            )}
          </View>
        </View>
        <View style={{ paddingHorizontal: 9 * MM, paddingTop: 9 * MM }}>
          <Text style={{ fontFamily: SERIF, fontSize: F * 1.95, fontWeight: 600, textTransform: 'uppercase', color: ink, lineHeight: 1.25 }}>{name}</Text>
          {basics.headline ? (
            <Text style={{ fontFamily: SERIF, fontSize: F * 1.25, color: '#404040', marginTop: F * 0.15 }}>{basics.headline}</Text>
          ) : null}
        </View>
        <View
          style={{ marginHorizontal: 6 * MM, marginTop: 8 * MM, backgroundColor: tan, borderTopLeftRadius: 34 * MM, borderTopRightRadius: 34 * MM, paddingHorizontal: 8 * MM, paddingTop: 13 * MM, paddingBottom: 10 * MM, color: '#262626' }}
        >
          {panelBlocks.map((b, i) => (
            <View key={b.key} style={{ marginTop: i > 0 ? F * 1.3 : 0 }}>
              <Text minPresenceAhead={F * 3} style={{ fontFamily: SERIF, fontSize: F * 1.3, fontWeight: 700, color: ink, marginBottom: F * 0.4 }}>
                {b.title}
              </Text>
              {b.content}
            </View>
          ))}
        </View>
      </View>
      <View style={{ width: '58%', paddingHorizontal: 9 * MM, paddingTop: 16 * MM, paddingBottom: 16 * MM }}>
        {main.map((key, i) => (
          <View key={key} style={{ marginTop: i > 0 ? F * 1.4 : 0 }}>
            <View minPresenceAhead={F * 4}>
              <Text style={{ fontFamily: SERIF, fontSize: F * 1.45, fontWeight: 700, color: ink }}>{t.sections[key]}</Text>
              <View style={{ width: 12 * MM, height: 0.6 * MM, backgroundColor: deep, marginTop: F * 0.45, marginBottom: F * 0.7 }} />
            </View>
            {body(key)}
          </View>
        ))}
      </View>
    </View>
  );
}
