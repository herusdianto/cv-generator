import type { ReactNode } from 'react';
import { Circle, Document, Image, Link, Page, Path, Rect, Svg, Text, View } from '@react-pdf/renderer';
import { getDictionary, type CvDictionary } from '../../../i18n';
import { cleanList, displayUrl, formatDateRange, formatYearMonth } from '../../../lib/format';
import type { CV, SectionKey } from '../../../types/cv';
import { contactIcon, ICONS, type IconName } from '../../templates/icons';
import { contactEntries, filledItems, isLongContact, SIDEBAR_SECTIONS, visibleSections } from '../../templates/sections';
import { PDF_FONT_PACKAGES } from './fonts';

/*
 * The PDF version of the three templates, drawn with react-pdf primitives (units are pt).
 * It mirrors the HTML templates in features/templates; when you change one, change the other.
 * Headings have no letter spacing: in a PDF it splits words for text extraction ("S K I L L S"),
 * which hurts ATS parsing.
 */

const MM = 72 / 25.4;
const TEXT = '#171717';
const MUTED = '#525252';
const FAINT = '#a3a3a3';

/** Mixes two hex colors like CSS color-mix(in srgb, a amount, b). */
function mix(a: string, b: string, amount: number): string {
  const [x, y] = [parseInt(a.slice(1), 16), parseInt(b.slice(1), 16)];
  const channel = (shift: number) => Math.round(((x >> shift) & 0xff) * amount + ((y >> shift) & 0xff) * (1 - amount));
  return `#${((1 << 24) | (channel(16) << 16) | (channel(8) << 8) | channel(0)).toString(16).slice(1)}`;
}
const tint = (hex: string, amount: number) => mix(hex, '#ffffff', amount);

interface Ctx {
  cv: CV;
  t: CvDictionary;
  /** Base font size in pt; other sizes are multiples of it (like `em` in the HTML templates). */
  F: number;
  accent: string;
}

/** react-pdf links don't inherit color from the surrounding Text, so set it explicitly. */
const link = { color: TEXT, textDecoration: 'none' } as const;

export function CvPdfDocument({ cv }: { cv: CV }) {
  const { theme, paperSize, template } = cv.meta;
  const c: Ctx = { cv, t: getDictionary(cv.meta.locale), F: theme.fontSize, accent: theme.accent };
  const pageStyle = {
    fontFamily: theme.font in PDF_FONT_PACKAGES ? theme.font : 'Inter',
    fontSize: theme.fontSize,
    lineHeight: theme.lineHeight,
    color: TEXT,
    // Ligatures ("fi", "fl") break text extraction ("Springfield" -> "Springfeld"), which hurts ATS parsing.
    fontFeatureSettings: { liga: false, clig: false },
  };
  const size = paperSize === 'Letter' ? 'LETTER' : 'A4';

  return (
    <Document
      title={cv.basics.fullName ? `CV - ${cv.basics.fullName}` : 'CV'}
      author={cv.basics.fullName || undefined}
      creator="CV Generator"
      producer="CV Generator"
      language={cv.meta.locale}
    >
      {template === 'wave' ? (
        <Page size={size} style={{ ...pageStyle, paddingVertical: 12 * MM }}>
          <View fixed style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: waveColors(c.accent).page }} />
          <Wave c={c} pageWidth={size === 'LETTER' ? 612 : 595.28} />
        </Page>
      ) : template === 'timeline' ? (
        <Page size={size} style={{ ...pageStyle, paddingVertical: 12 * MM }}>
          <View
            fixed
            style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '35%', backgroundColor: timelineSide(c.accent) }}
          />
          <Timeline c={c} />
        </Page>
      ) : template === 'bold' ? (
        <Page
          size={size}
          style={{ ...pageStyle, paddingVertical: 14 * MM, paddingHorizontal: 16 * MM, color: '#262626' }}
        >
          <View fixed style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: mix(c.accent, '#e2e3e6', 0.06) }} />
          <Bold c={c} />
        </Page>
      ) : template === 'modern' ? (
        <Page size={size} style={{ ...pageStyle, paddingVertical: 12 * MM }}>
          {/* Fixed elements repeat on every page, so the sidebar tint runs the full height of each one. */}
          <View
            fixed
            style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '33%', backgroundColor: tint(c.accent, 0.09) }}
          />
          <Modern c={c} />
        </Page>
      ) : (
        <Page size={size} style={{ ...pageStyle, paddingVertical: 14 * MM, paddingHorizontal: 16 * MM }}>
          {template === 'minimal' ? <Minimal c={c} /> : <Classic c={c} />}
        </Page>
      )}
    </Document>
  );
}

/* ---------- Templates ---------- */

function Classic({ c }: { c: Ctx }) {
  const { basics } = c.cv;
  const contacts = contactEntries(c.cv);
  return (
    <>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-start',
          borderBottomWidth: 1.5,
          borderBottomColor: c.accent,
          paddingBottom: c.F * 0.9,
        }}
      >
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: c.F * 2.3, fontWeight: 700, lineHeight: 1.25 }}>{basics.fullName || c.t.yourName}</Text>
          {basics.headline ? (
            <Text style={{ fontSize: c.F * 1.2, fontWeight: 500, color: c.accent }}>{basics.headline}</Text>
          ) : null}
          {contacts.length > 0 && (
            <Text style={{ marginTop: c.F * 0.4, color: MUTED }}>
              <InlineContacts c={c} separator="·" />
            </Text>
          )}
        </View>
        {basics.photo ? <Photo src={basics.photo} size={26 * MM} style={{ marginLeft: c.F * 1.5 }} /> : null}
      </View>

      {visibleSections(c.cv).map((key) => (
        <View key={key} style={{ marginTop: c.F * 1.1 }}>
          <View
            minPresenceAhead={c.F * 4}
            style={{ borderBottomWidth: 0.75, borderBottomColor: c.accent, paddingBottom: c.F * 0.15, marginBottom: c.F * 0.5 }}
          >
            <Text
              style={{
                fontSize: c.F * 1.05,
                fontWeight: 700,
                textTransform: 'uppercase',
                color: c.accent,
              }}
            >
              {c.t.sections[key]}
            </Text>
          </View>
          <SectionBody c={c} section={key} />
        </View>
      ))}
    </>
  );
}

function Modern({ c }: { c: Ctx }) {
  const { basics } = c.cv;
  const sections = visibleSections(c.cv);
  const sidebar = SIDEBAR_SECTIONS.modern ?? [];
  const side = sections.filter((k) => sidebar.includes(k));
  const main = sections.filter((k) => !sidebar.includes(k));
  const contacts = contactEntries(c.cv);

  const sideTitle = (title: string) => (
    <Text
      minPresenceAhead={c.F * 3}
      style={{
        fontSize: c.F * 0.85,
        fontWeight: 700,
        textTransform: 'uppercase',
        color: c.accent,
        marginBottom: c.F * 0.45,
      }}
    >
      {title}
    </Text>
  );

  return (
    <View style={{ flexDirection: 'row' }}>
      <View style={{ width: '33%', paddingHorizontal: 7 * MM }}>
        {basics.photo ? (
          <Photo src={basics.photo} size={32 * MM} style={{ alignSelf: 'center', marginBottom: c.F * 1.4 }} />
        ) : null}
        {contacts.length > 0 && (
          <View style={{ marginBottom: c.F * 1.3 }}>
            {sideTitle(c.t.contact)}
            {contacts.map((entry) => (
              <Text key={entry.key} style={{ marginBottom: c.F * 0.3 }}>
                {entry.href ? (
                  <Link src={entry.href} style={link}>
                    {entry.text}
                  </Link>
                ) : (
                  entry.text
                )}
              </Text>
            ))}
          </View>
        )}
        {side.map((key) => (
          <View key={key} style={{ marginBottom: c.F * 1.3 }}>
            {sideTitle(c.t.sections[key])}
            <ModernSideBody c={c} section={key} />
          </View>
        ))}
      </View>

      <View style={{ width: '67%', paddingHorizontal: 9 * MM }}>
        <View style={{ marginBottom: c.F * 0.6 }}>
          <Text style={{ fontSize: c.F * 2.4, fontWeight: 700, lineHeight: 1.25 }}>{basics.fullName || c.t.yourName}</Text>
          {basics.headline ? (
            <Text style={{ fontSize: c.F * 1.25, fontWeight: 500, color: c.accent }}>{basics.headline}</Text>
          ) : null}
        </View>
        {main.map((key) => (
          <View key={key} style={{ marginTop: c.F * 1.2 }}>
            <View minPresenceAhead={c.F * 4} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: c.F * 0.5 }}>
              <View
                style={{ width: c.F * 0.25, height: c.F * 0.9, borderRadius: c.F * 0.15, backgroundColor: c.accent, marginRight: c.F * 0.6 }}
              />
              <Text style={{ fontSize: c.F * 1.1, fontWeight: 700 }}>{c.t.sections[key]}</Text>
            </View>
            <SectionBody c={c} section={key} />
          </View>
        ))}
      </View>
    </View>
  );
}

function Minimal({ c }: { c: Ctx }) {
  const { basics } = c.cv;
  const contacts = contactEntries(c.cv);
  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: c.F * 1.8 }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: c.F * 2.6, fontWeight: 300, lineHeight: 1.25 }}>{basics.fullName || c.t.yourName}</Text>
          {basics.headline ? (
            <Text style={{ fontSize: c.F * 1.15, color: MUTED, marginTop: c.F * 0.1 }}>{basics.headline}</Text>
          ) : null}
          {contacts.length > 0 && (
            <Text style={{ marginTop: c.F * 0.6, fontSize: c.F * 0.95, color: MUTED }}>
              <InlineContacts c={c} separator="/" />
            </Text>
          )}
        </View>
        {basics.photo ? <Photo src={basics.photo} size={22 * MM} style={{ marginLeft: c.F * 1.5 }} /> : null}
      </View>

      {visibleSections(c.cv).map((key) => (
        <View key={key} style={{ flexDirection: 'row', marginTop: c.F * 1.3 }}>
          <Text
            minPresenceAhead={c.F * 3}
            style={{
              width: 27 * MM,
              marginRight: 6 * MM,
              paddingTop: c.F * 0.2,
              fontSize: c.F * 0.8,
              fontWeight: 600,
              textTransform: 'uppercase',
              color: c.accent,
            }}
          >
            {c.t.sections[key]}
          </Text>
          <View style={{ flex: 1 }}>
            <SectionBody c={c} section={key} />
          </View>
        </View>
      ))}
    </>
  );
}

const waveColors = (accent: string) => {
  const page = mix(accent, '#0f1a1f', 0.22);
  return {
    page,
    band1: mix(accent, '#ffffff', 0.72),
    band2: accent,
    hi: mix(accent, '#ffffff', 0.5),
    text: mix('#ffffff', page, 0.75),
    faint: mix('#ffffff', page, 0.55),
  };
};

function Wave({ c, pageWidth }: { c: Ctx; pageWidth: number }) {
  const { basics } = c.cv;
  const { F, t } = c;
  const col = waveColors(c.accent);
  const sections = visibleSections(c.cv);
  const sideKeys = SIDEBAR_SECTIONS.wave ?? [];
  const side = sections.filter((k) => sideKeys.includes(k));
  const main = sections.filter((k) => !sideKeys.includes(k) && k !== 'summary');
  const contacts = contactEntries(c.cv);
  const photo = 26 * MM;
  const ring = 2 * MM;

  // The strips overlap the bands by 1pt and paint their own background, so no hairline seam shows.
  const curve = (d: string, height: number, background?: string) => (
    <Svg viewBox="0 0 210 10" preserveAspectRatio="none" style={{ width: pageWidth, height, marginVertical: -1 }}>
      {background ? <Rect x={0} y={-1} width={210} height={12} fill={background} /> : null}
      <Path d={d} fill={col.band2} />
    </Svg>
  );

  const section = (key: string, title: string, body: ReactNode) => (
    <View key={key} style={{ marginBottom: F * 1.5 }}>
      <Text minPresenceAhead={F * 3} style={{ fontSize: F * 1.05, fontWeight: 700, textTransform: 'uppercase', color: col.hi, marginBottom: F * 0.8 }}>
        {title}
      </Text>
      {body}
    </View>
  );

  const itemTitle = (parts: string[]) => (
    <Text style={{ fontSize: F * 0.95, fontWeight: 600, textTransform: 'uppercase', color: '#ffffff' }}>{parts.filter(Boolean).join(' – ')}</Text>
  );

  const mainBody = (key: SectionKey): ReactNode => {
    const { cv } = c;
    switch (key) {
      case 'experience':
        return filledItems.experience(cv).map((e) => {
          const dates = formatDateRange(e.startDate, e.endDate, e.current, t);
          return (
            <View key={e.id} wrap={false} style={{ marginBottom: F * 1.1 }}>
              {itemTitle([e.position, dates && `(${dates})`, [e.company, e.location].filter(Boolean).join(', ')])}
              {cleanList(e.highlights).length > 0 && <Bullets c={c} items={cleanList(e.highlights)} />}
            </View>
          );
        });
      case 'education':
        return filledItems.education(cv).map((e) => {
          const dates = formatDateRange(e.startDate, e.endDate, false, t);
          return (
            <View key={e.id} wrap={false} style={{ marginBottom: F * 0.9 }}>
              {itemTitle([[e.degree, e.field].filter(Boolean).join(', '), dates && `(${dates})`, e.institution])}
              {e.gpa ? <Text style={{ marginTop: F * 0.2 }}>{`${t.gpa}: ${e.gpa}`}</Text> : null}
            </View>
          );
        });
      case 'projects':
        return filledItems.projects(cv).map((p) => (
          <View key={p.id} wrap={false} style={{ marginBottom: F * 0.9 }}>
            {itemTitle([p.name, p.url ? displayUrl(p.url) : ''])}
            {p.description ? <Text style={{ marginTop: F * 0.2 }}>{p.description}</Text> : null}
            {cleanList(p.tech).length > 0 && <Text style={{ color: col.faint }}>{`${t.tech}: ${cleanList(p.tech).join(', ')}`}</Text>}
          </View>
        ));
      default:
        return <SectionBody c={c} section={key} />;
    }
  };

  const sideBody = (key: SectionKey): ReactNode => {
    const { cv } = c;
    switch (key) {
      case 'skills':
        return filledItems.skills(cv).map((s) => (
          <View key={s.id} wrap={false} style={{ marginBottom: F * 0.9 }}>
            {s.name ? <Text style={{ fontSize: F * 0.85, fontWeight: 600, textTransform: 'uppercase', color: '#ffffff' }}>{s.name}</Text> : null}
            {s.level > 0 && (
              <View style={{ marginTop: F * 0.3, height: F * 0.3, backgroundColor: mix('#000000', col.page, 0.4) }}>
                <View style={{ width: `${s.level * 20}%`, height: '100%', backgroundColor: col.hi }} />
              </View>
            )}
            {cleanList(s.keywords).length > 0 && (
              <Text style={{ marginTop: F * 0.3, fontSize: F * 0.92 }}>{cleanList(s.keywords).join(', ')}</Text>
            )}
          </View>
        ));
      case 'languages':
        return filledItems.languages(cv).map((l) => (
          <Text key={l.id} style={{ marginBottom: F * 0.25 }}>
            <Text style={{ fontWeight: 600, color: '#ffffff' }}>{l.name}</Text>
            {l.fluency ? ` — ${l.fluency}` : ''}
          </Text>
        ));
      case 'certifications':
        return filledItems.certifications(cv).map((cert) => (
          <View key={cert.id} wrap={false} style={{ marginBottom: F * 0.7 }}>
            <Text style={{ fontWeight: 600, color: '#ffffff' }}>{cert.name}</Text>
            <Text>{[cert.issuer, formatYearMonth(cert.date, t)].filter(Boolean).join(' · ')}</Text>
          </View>
        ));
      default:
        return <SectionBody c={c} section={key} />;
    }
  };

  return (
    <View style={{ color: col.text }}>
      {/* Pulled up over the page's top padding so the header reaches the page edge. */}
      <View style={{ marginTop: -12 * MM, color: '#ffffff' }}>
        <View style={{ backgroundColor: col.band1, paddingTop: 10 * MM, paddingBottom: 3 * MM, paddingHorizontal: 12 * MM, alignItems: 'center' }}>
          <Text style={{ fontSize: F * 2.4, fontWeight: 700, textTransform: 'uppercase', lineHeight: 1.25, textAlign: 'center' }}>
            {basics.fullName || t.yourName}
          </Text>
          {basics.headline ? (
            <Text style={{ fontSize: F * 0.95, textTransform: 'uppercase', marginTop: F * 0.2, textAlign: 'center' }}>{basics.headline}</Text>
          ) : null}
        </View>
        {curve('M0 10 Q105 -6 210 10 Z', 7 * MM, col.band1)}
        <View
          style={{
            flexDirection: 'row',
            backgroundColor: col.band2,
            paddingHorizontal: 12 * MM,
            paddingTop: 1 * MM,
            paddingBottom: (basics.photo ? 7 : 4) * MM,
            fontSize: F * 0.92,
          }}
        >
          <View style={{ flex: 1, justifyContent: 'center' }}>
            {sections.includes('summary') ? <Text>{basics.summary.trim()}</Text> : null}
          </View>
          <View style={{ width: 0.75, backgroundColor: mix('#ffffff', col.band2, 0.5), marginHorizontal: 6 * MM }} />
          <View style={{ flex: 1.1, flexDirection: 'row', flexWrap: 'wrap', alignContent: 'center' }}>
            {contacts.map((entry) => (
              <View
                key={entry.key}
                style={{ width: isLongContact(entry) ? '100%' : '50%', flexDirection: 'row', marginVertical: F * 0.35, paddingRight: 2 * MM }}
              >
                <View style={{ marginTop: F * 0.15, marginRight: F * 0.6 }}>
                  <PdfIcon name={contactIcon(entry.key)} size={F * 1.05} color="#ffffff" />
                </View>
                <Text style={{ flex: 1 }}>
                  {entry.href ? (
                    <Link src={entry.href} style={{ ...link, color: '#ffffff' }}>
                      {entry.text}
                    </Link>
                  ) : (
                    entry.text
                  )}
                </Text>
              </View>
            ))}
          </View>
        </View>
        {curve('M0 -1 H210 V9 Q105 -3 0 9 Z', 8 * MM)}
        {basics.photo ? (
          <View style={{ alignSelf: 'center', marginTop: -0.4 * (photo + 2 * ring), borderRadius: photo / 2 + ring, borderWidth: ring, borderColor: col.band2 }}>
            <Photo src={basics.photo} size={photo} />
          </View>
        ) : null}
      </View>

      <View style={{ flexDirection: 'row', paddingHorizontal: 12 * MM, paddingTop: basics.photo ? 4 * MM : 6 * MM }}>
        <View style={{ flex: 1, marginRight: 9 * MM }}>{main.map((key) => section(key, t.sections[key], mainBody(key)))}</View>
        <View style={{ width: '31%' }}>{side.map((key) => section(key, t.sections[key], sideBody(key)))}</View>
      </View>
    </View>
  );
}

const timelineSide = (accent: string) => mix(accent, '#0f172a', 0.55);

function Timeline({ c }: { c: Ctx }) {
  const { basics } = c.cv;
  const dark = timelineSide(c.accent);
  const soft = mix('#ffffff', dark, 0.8);
  const sections = visibleSections(c.cv);
  const sidebar = SIDEBAR_SECTIONS.timeline ?? [];
  const side = sections.filter((k) => sidebar.includes(k));
  const main = sections.filter((k) => !sidebar.includes(k) && k !== 'summary');
  const [first, ...rest] = (basics.fullName || c.t.yourName).trim().split(/\s+/);

  const contacts: { label: string; text: string; href?: string }[] = [];
  if (basics.phone) contacts.push({ label: c.t.phone, text: basics.phone, href: `tel:${basics.phone.replace(/\s+/g, '')}` });
  if (basics.email) contacts.push({ label: c.t.email, text: basics.email, href: `mailto:${basics.email}` });
  if (basics.location) contacts.push({ label: c.t.address, text: basics.location });
  for (const l of basics.links) if (l.url) contacts.push({ label: l.label || 'Web', text: displayUrl(l.url), href: l.url });

  const sideSection = (key: string, title: string, body: ReactNode) => (
    <View key={key} style={{ marginBottom: c.F * 1.5 }}>
      <Text
        minPresenceAhead={c.F * 3}
        style={{
          fontSize: c.F * 1.25,
          fontWeight: 700,
          borderBottomWidth: 0.75,
          borderBottomColor: mix('#ffffff', dark, 0.5),
          paddingBottom: c.F * 0.25,
          marginBottom: c.F * 0.6,
        }}
      >
        {title}
      </Text>
      {body}
    </View>
  );

  const sideBody = (key: SectionKey): ReactNode => {
    const { cv, t, F } = c;
    switch (key) {
      case 'education':
        return filledItems.education(cv).map((e) => (
          <View key={e.id} wrap={false} style={{ marginBottom: F * 0.7 }}>
            <Text style={{ color: soft }}>{formatDateRange(e.startDate, e.endDate, false, t)}</Text>
            <Text style={{ fontWeight: 600 }}>{[e.degree, e.field].filter(Boolean).join(', ')}</Text>
            {e.institution ? <Text style={{ color: soft }}>{e.institution}</Text> : null}
            {e.gpa ? <Text style={{ color: soft }}>{`${t.gpa}: ${e.gpa}`}</Text> : null}
          </View>
        ));
      case 'skills':
        return filledItems.skills(cv).map((s) => (
          <View key={s.id} wrap={false} style={{ marginBottom: F * 0.6 }}>
            {s.name ? <Text style={{ fontWeight: 600 }}>{s.name}</Text> : null}
            <Bullets c={c} items={cleanList(s.keywords)} color={soft} />
          </View>
        ));
      case 'languages':
        return filledItems.languages(cv).map((l) => (
          <Text key={l.id} style={{ marginBottom: F * 0.2 }}>
            <Text style={{ fontWeight: 600 }}>{l.name}</Text>
            {l.fluency ? <Text style={{ color: soft }}>{` — ${l.fluency}`}</Text> : null}
          </Text>
        ));
      case 'certifications':
        return filledItems.certifications(cv).map((cert) => (
          <View key={cert.id} wrap={false} style={{ marginBottom: F * 0.6 }}>
            <Text style={{ fontWeight: 600 }}>{cert.name}</Text>
            <Text style={{ color: soft }}>{[cert.issuer, formatYearMonth(cert.date, t)].filter(Boolean).join(' · ')}</Text>
          </View>
        ));
      default:
        return null;
    }
  };

  return (
    <View style={{ flexDirection: 'row' }}>
      <View style={{ width: '35%', paddingHorizontal: 7 * MM, color: '#ffffff' }}>
        {basics.photo ? (
          <Photo
            src={basics.photo}
            size={36 * MM}
            style={{ alignSelf: 'center', marginBottom: c.F * 1.6, borderWidth: 3, borderColor: '#ffffff' }}
          />
        ) : null}
        {contacts.length > 0 &&
          sideSection(
            'contact',
            c.t.contact,
            contacts.map((entry, i) => (
              <View key={i} style={{ marginBottom: c.F * 0.55 }}>
                <Text style={{ fontWeight: 600 }}>{entry.label}</Text>
                <Text style={{ color: soft }}>
                  {entry.href ? (
                    <Link src={entry.href} style={{ ...link, color: soft }}>
                      {entry.text}
                    </Link>
                  ) : (
                    entry.text
                  )}
                </Text>
              </View>
            )),
          )}
        {side.map((key) => sideSection(key, c.t.sections[key], sideBody(key)))}
      </View>

      <View style={{ width: '65%', paddingHorizontal: 9 * MM }}>
        <View style={{ marginBottom: c.F * 1.2 }}>
          <Text style={{ fontSize: c.F * 2.5, lineHeight: 1.25, color: dark }}>
            <Text style={{ fontWeight: 700 }}>{first}</Text>
            {rest.length > 0 ? ` ${rest.join(' ')}` : ''}
          </Text>
          {basics.headline ? <Text style={{ fontSize: c.F * 1.2, color: MUTED, marginTop: c.F * 0.1 }}>{basics.headline}</Text> : null}
          {sections.includes('summary') ? (
            <Text style={{ marginTop: c.F * 0.8, color: '#404040' }}>{basics.summary.trim()}</Text>
          ) : null}
        </View>
        {main.map((key) => (
          <View key={key} style={{ marginTop: c.F * 1.2 }}>
            <Text
              minPresenceAhead={c.F * 4}
              style={{
                fontSize: c.F * 1.35,
                fontWeight: 700,
                color: dark,
                borderBottomWidth: 1.5,
                borderBottomColor: dark,
                paddingBottom: c.F * 0.2,
                marginBottom: c.F * 0.7,
              }}
            >
              {c.t.sections[key]}
            </Text>
            {key === 'experience' ? <ExperienceTimeline c={c} dark={dark} /> : <SectionBody c={c} section={key} />}
          </View>
        ))}
      </View>
    </View>
  );
}

function ExperienceTimeline({ c, dark }: { c: Ctx; dark: string }) {
  const items = filledItems.experience(c.cv);
  const { F, t } = c;
  return items.map((e, i) => {
    const highlights = cleanList(e.highlights);
    const isLast = i === items.length - 1;
    return (
      <View key={e.id} wrap={false} style={{ paddingLeft: F * 1.7, paddingBottom: isLast ? 0 : F }}>
        {!isLast && (
          <View style={{ position: 'absolute', left: F * 0.38, top: F * 1.05, bottom: 0, width: 0.75, backgroundColor: '#d4d4d4' }} />
        )}
        <View
          style={{
            position: 'absolute',
            left: 0,
            top: F * 0.3,
            width: F * 0.85,
            height: F * 0.85,
            borderRadius: F * 0.425,
            borderWidth: 1.5,
            borderColor: dark,
            backgroundColor: '#ffffff',
          }}
        />
        <Text style={{ fontWeight: 600 }}>{formatDateRange(e.startDate, e.endDate, e.current, t)}</Text>
        {e.company || e.location ? <Text style={{ color: MUTED }}>{[e.company, e.location].filter(Boolean).join(' | ')}</Text> : null}
        {e.position ? <Text style={{ fontWeight: 700 }}>{e.position}</Text> : null}
        {highlights.length > 0 && <Bullets c={c} items={highlights} color="#404040" />}
      </View>
    );
  });
}

const INK = '#1c1c1c';

function Bold({ c }: { c: Ctx }) {
  const { basics } = c.cv;
  const { F, t } = c;
  const sections = visibleSections(c.cv);
  const sideKeys = SIDEBAR_SECTIONS.bold ?? [];
  const side = sections.filter((k) => sideKeys.includes(k));
  const main = sections.filter((k) => !sideKeys.includes(k) && k !== 'summary');
  const words = (basics.fullName || t.yourName).trim().split(/\s+/);
  const last = words.length > 1 ? words.pop()! : words[0];
  const first = words.length > 0 && words[0] !== last ? words.join(' ') : '';
  const contacts = contactEntries(c.cv);
  /** Space only *between* items: react-pdf counts a trailing margin when deciding whether a block still fits on the page. */
  const gap = (i: number, count: number, size: number) => (i < count - 1 ? size : 0);

  const heading = (text: string, opts: { rule?: boolean; sparkle?: boolean } = {}) => (
    <View
      minPresenceAhead={F * 4}
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: F * 0.8,
        ...(opts.rule ? { borderBottomWidth: 1.5, borderBottomColor: '#262626', paddingBottom: F * 0.45 } : {}),
      }}
    >
      <Text style={{ fontSize: F * 1.2, fontWeight: 800, textTransform: 'uppercase', color: INK }}>{text}</Text>
      {opts.sparkle ? <PdfIcon name="sparkle" size={F * 1.1} color={c.accent} /> : null}
    </View>
  );

  const titleLine = (title: string, sub: string, date: string) => (
    <>
      {title ? <Text style={{ fontWeight: 600, color: INK }}>{title}</Text> : null}
      {sub || date ? (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={{ flex: 1, paddingRight: F }}>{sub}</Text>
          {date ? <Text>{date}</Text> : null}
        </View>
      ) : null}
    </>
  );

  const mainBody = (key: SectionKey): ReactNode => {
    const { cv } = c;
    switch (key) {
      case 'experience':
        return filledItems.experience(cv).map((e, i, all) => (
          <View key={e.id} wrap={false} style={{ marginBottom: gap(i, all.length, F) }}>
            {titleLine(e.position, [e.company, e.location].filter(Boolean).join(', '), formatDateRange(e.startDate, e.endDate, e.current, t))}
            {cleanList(e.highlights).length > 0 && <Bullets c={c} items={cleanList(e.highlights)} />}
          </View>
        ));
      case 'education':
        return filledItems.education(cv).map((e, i, all) => (
          <View key={e.id} wrap={false} style={{ marginBottom: gap(i, all.length, F * 0.8) }}>
            {titleLine(
              [e.degree, e.field].filter(Boolean).join(', '),
              [e.institution, e.gpa && `${t.gpa} ${e.gpa}`].filter(Boolean).join(', '),
              formatDateRange(e.startDate, e.endDate, false, t),
            )}
          </View>
        ));
      case 'certifications':
        return filledItems.certifications(cv).map((cert, i, all) => (
          <View key={cert.id} wrap={false} style={{ marginBottom: gap(i, all.length, F * 0.8) }}>
            {titleLine(cert.name, cert.issuer, formatYearMonth(cert.date, t))}
          </View>
        ));
      case 'projects':
        return filledItems.projects(cv).map((p, i, all) => (
          <View key={p.id} wrap={false} style={{ marginBottom: gap(i, all.length, F * 0.8) }}>
            {titleLine(p.name, p.url ? displayUrl(p.url) : '', '')}
            {p.description ? <Text>{p.description}</Text> : null}
            {cleanList(p.tech).length > 0 && <Text style={{ color: MUTED }}>{`${t.tech}: ${cleanList(p.tech).join(', ')}`}</Text>}
          </View>
        ));
      default:
        return <SectionBody c={c} section={key} />;
    }
  };

  const sideBody = (key: SectionKey): ReactNode => {
    if (key === 'skills') return <Bullets c={c} items={filledItems.skills(c.cv).flatMap((s) => cleanList(s.keywords))} gap={F * 0.35} />;
    if (key === 'languages')
      return <Bullets c={c} items={filledItems.languages(c.cv).map((l) => (l.fluency ? `${l.name} (${l.fluency})` : l.name))} gap={F * 0.2} />;
    return <SectionBody c={c} section={key} />;
  };

  return (
    <View style={{ flexDirection: 'row' }}>
      <View style={{ flex: 1, marginRight: 9 * MM }}>
        <View style={{ marginBottom: F * 1.1 }}>
          {first ? <Text style={{ fontSize: F * 2.1, fontWeight: 300, textTransform: 'uppercase', color: INK, lineHeight: 1.25 }}>{first}</Text> : null}
          <Text style={{ fontSize: F * 4.3, fontWeight: 800, textTransform: 'uppercase', color: INK, lineHeight: 1 }}>{last}</Text>
        </View>
        {basics.headline ? heading(basics.headline) : null}
        {sections.includes('summary') ? (
          <Text style={{ marginBottom: F * 1.6, textAlign: 'justify' }}>{basics.summary.trim()}</Text>
        ) : null}
        {main.map((key, i) => (
          <View key={key} style={{ marginTop: i > 0 ? F * 1.6 : 0 }}>
            {heading(t.sections[key], { rule: true, sparkle: true })}
            {mainBody(key)}
          </View>
        ))}
      </View>

      <View style={{ width: '33%' }}>
        {contacts.length > 0 && (
          <View style={{ marginBottom: F * 1.6, paddingTop: F * 0.4 }}>
            {contacts.map((entry) => (
              <View key={entry.key} style={{ flexDirection: 'row', marginBottom: F * 0.7 }}>
                <View style={{ marginTop: F * 0.15, marginRight: F * 0.9 }}>
                  <PdfIcon name={contactIcon(entry.key)} size={F * 1.1} color={c.accent} />
                </View>
                <Text style={{ flex: 1 }}>
                  {entry.href ? (
                    <Link src={entry.href} style={{ ...link, color: '#262626' }}>
                      {entry.text}
                    </Link>
                  ) : (
                    entry.text
                  )}
                </Text>
              </View>
            ))}
          </View>
        )}
        {basics.photo ? <Image src={basics.photo} style={{ width: '100%', objectFit: 'cover', marginBottom: F * 1.8 }} /> : null}
        {side.map((key, i) => (
          <View key={key} style={{ marginTop: i > 0 ? F * 1.6 : 0 }}>
            {heading(t.sections[key], { rule: true })}
            {sideBody(key)}
          </View>
        ))}
      </View>
    </View>
  );
}

function PdfIcon({ name, size, color }: { name: IconName; size: number; color: string }) {
  const icon = ICONS[name];
  const filled = 'filled' in icon && icon.filled;
  const paint = filled ? { fill: color } : { stroke: color, strokeWidth: 2, fill: 'none' };
  return (
    <Svg viewBox="0 0 24 24" style={{ width: size, height: size }}>
      {icon.shapes.map((s, i) =>
        s.kind === 'path' ? (
          <Path key={i} d={s.d} {...paint} strokeLinecap="round" strokeLinejoin="round" />
        ) : s.kind === 'circle' ? (
          <Circle key={i} cx={s.cx} cy={s.cy} r={s.r} {...paint} />
        ) : (
          <Rect key={i} x={s.x} y={s.y} width={s.width} height={s.height} rx={s.rx} {...paint} />
        ),
      )}
    </Svg>
  );
}

/* ---------- Shared pieces ---------- */

function Photo({ src, size, style }: { src: string; size: number; style?: object }) {
  return <Image src={src} style={{ width: size, height: size, borderRadius: size / 2, objectFit: 'cover', ...style }} />;
}

function InlineContacts({ c, separator }: { c: Ctx; separator: string }) {
  return contactEntries(c.cv).map((entry, i) => (
    <Text key={entry.key}>
      {i > 0 ? <Text style={{ color: FAINT }}>{`  ${separator}  `}</Text> : null}
      {entry.href ? (
        <Link src={entry.href} style={{ ...link, color: MUTED }}>
          {entry.text}
        </Link>
      ) : (
        entry.text
      )}
    </Text>
  ));
}

function ItemHeader({ c, title, date }: { c: Ctx; title: ReactNode; date: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <Text style={{ flex: 1, fontWeight: 600, paddingRight: c.F }}>{title}</Text>
      {date ? <Text style={{ color: MUTED }}>{date}</Text> : null}
    </View>
  );
}

function Bullets({ c, items, color, gap = 0 }: { c: Ctx; items: string[]; color?: string; gap?: number }) {
  return (
    <View style={{ marginTop: c.F * 0.25, ...(color ? { color } : {}) }}>
      {items.map((item, i) => (
        <View key={i} style={{ flexDirection: 'row', marginBottom: i < items.length - 1 ? gap : 0 }}>
          <Text style={{ width: c.F * 1.3, paddingLeft: c.F * 0.35 }}>•</Text>
          <Text style={{ flex: 1 }}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

function SectionBody({ c, section }: { c: Ctx; section: SectionKey }) {
  const { cv, t, F } = c;
  switch (section) {
    case 'summary':
      return <Text>{cv.basics.summary.trim()}</Text>;

    case 'experience':
      return filledItems.experience(cv).map((e) => {
        const highlights = cleanList(e.highlights);
        return (
          <View key={e.id} wrap={false} style={{ marginBottom: F * 0.8 }}>
            <ItemHeader
              c={c}
              title={[e.position, e.company].filter(Boolean).join(' — ')}
              date={formatDateRange(e.startDate, e.endDate, e.current, t)}
            />
            {e.location ? <Text style={{ color: MUTED }}>{e.location}</Text> : null}
            {highlights.length > 0 && <Bullets c={c} items={highlights} />}
          </View>
        );
      });

    case 'education':
      return filledItems.education(cv).map((e) => (
        <View key={e.id} wrap={false} style={{ marginBottom: F * 0.6 }}>
          <ItemHeader
            c={c}
            title={[[e.degree, e.field].filter(Boolean).join(', '), e.institution].filter(Boolean).join(' — ')}
            date={formatDateRange(e.startDate, e.endDate, false, t)}
          />
          {e.gpa ? <Text style={{ color: MUTED }}>{`${t.gpa}: ${e.gpa}`}</Text> : null}
        </View>
      ));

    case 'skills':
      return filledItems.skills(cv).map((s) => (
        <Text key={s.id}>
          {s.name ? <Text style={{ fontWeight: 600 }}>{`${s.name}: `}</Text> : null}
          {cleanList(s.keywords).join(', ')}
        </Text>
      ));

    case 'projects':
      return filledItems.projects(cv).map((p) => {
        const tech = cleanList(p.tech);
        return (
          <View key={p.id} wrap={false} style={{ marginBottom: F * 0.6 }}>
            <Text>
              <Text style={{ fontWeight: 600 }}>{p.name}</Text>
              {p.url ? (
                <>
                  <Text style={{ color: FAINT }}>{'  ·  '}</Text>
                  <Link src={p.url} style={{ ...link, color: MUTED }}>
                    {displayUrl(p.url)}
                  </Link>
                </>
              ) : null}
            </Text>
            {p.description ? <Text>{p.description}</Text> : null}
            {tech.length > 0 && <Text style={{ color: MUTED }}>{`${t.tech}: ${tech.join(', ')}`}</Text>}
          </View>
        );
      });

    case 'certifications':
      return filledItems.certifications(cv).map((cert) => (
        <View key={cert.id} wrap={false} style={{ marginBottom: F * 0.3 }}>
          <ItemHeader
            c={c}
            title={
              <>
                {cert.url ? (
                  <Link src={cert.url} style={link}>
                    {cert.name}
                  </Link>
                ) : (
                  cert.name
                )}
                {cert.issuer ? <Text style={{ fontWeight: 400 }}>{` — ${cert.issuer}`}</Text> : null}
              </>
            }
            date={formatYearMonth(cert.date, t)}
          />
        </View>
      ));

    case 'languages':
      return (
        <Text>
          {filledItems
            .languages(cv)
            .map((l) => (l.fluency ? `${l.name} (${l.fluency})` : l.name))
            .join(' · ')}
        </Text>
      );
  }
}

/** Sidebar versions of skills, languages, and certifications for the Modern template. */
function ModernSideBody({ c, section }: { c: Ctx; section: SectionKey }) {
  const { cv, t, F } = c;
  switch (section) {
    case 'skills':
      return filledItems.skills(cv).map((s) => (
        <View key={s.id} wrap={false} style={{ marginBottom: F * 0.55 }}>
          {s.name ? <Text style={{ fontWeight: 600 }}>{s.name}</Text> : null}
          <Text>{cleanList(s.keywords).join(', ')}</Text>
        </View>
      ));
    case 'languages':
      return filledItems.languages(cv).map((l) => (
        <Text key={l.id} style={{ marginBottom: F * 0.2 }}>
          <Text style={{ fontWeight: 600 }}>{l.name}</Text>
          {l.fluency ? <Text style={{ color: MUTED }}>{` — ${l.fluency}`}</Text> : null}
        </Text>
      ));
    case 'certifications':
      return filledItems.certifications(cv).map((cert) => (
        <View key={cert.id} wrap={false} style={{ marginBottom: F * 0.55 }}>
          <Text style={{ fontWeight: 600 }}>
            {cert.url ? (
              <Link src={cert.url} style={link}>
                {cert.name}
              </Link>
            ) : (
              cert.name
            )}
          </Text>
          <Text style={{ color: MUTED }}>{[cert.issuer, formatYearMonth(cert.date, t)].filter(Boolean).join(' · ')}</Text>
        </View>
      ));
    default:
      return <SectionBody c={c} section={section} />;
  }
}
