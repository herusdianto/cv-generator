import type { ReactElement, ReactNode } from 'react';
import { Image, Link, Page, Text, View } from '@react-pdf/renderer';
import { cleanList, displayUrl, formatDateRange, formatYearMonth, slugify } from '../../../lib/format';
import type { SectionKey, TemplateKey } from '../../../types/cv';
import { contactIcon } from '../../templates/icons';
import { contactEntries, filledItems, SIDEBAR_SECTIONS, visibleSections } from '../../templates/sections';
import { TERM } from '../../templates/Terminal';
import { Bullets, link, mix, MM, PdfIcon, SectionBody, type Ctx } from './common';

/*
 * PDF versions of the Ribbon, Executive, Tiles, and Terminal templates (units are pt).
 * They mirror the HTML templates in features/templates; when you change one, change the other.
 * Spacing goes between items only (react-pdf counts trailing margins when deciding page breaks).
 */

type PageSize = 'A4' | 'LETTER';
type PageStyle = Record<string, unknown>;

const gap = (i: number, count: number, size: number) => (i < count - 1 ? size : 0);
const SERIF = 'Lora';
const MONO = 'JetBrains Mono';

function Contact({ href, text, color }: { href?: string; text: string; color: string }) {
  return href ? (
    <Link src={href} style={{ ...link, color }}>
      {text}
    </Link>
  ) : (
    <Text>{text}</Text>
  );
}

/** Returns the page for one of these templates, or null for templates handled elsewhere. */
export function renderExtraPage(template: TemplateKey, c: Ctx, size: PageSize, pageStyle: PageStyle): ReactElement | null {
  switch (template) {
    case 'executive':
      return (
        <Page size={size} style={{ ...pageStyle, paddingVertical: 16 * MM, paddingHorizontal: 18 * MM, color: '#262626' }}>
          <Executive c={c} />
        </Page>
      );
    case 'tiles':
      return (
        <Page size={size} style={{ ...pageStyle, padding: 10 * MM, color: '#404040' }}>
          <View fixed style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: mix(c.accent, '#eef0f3', 0.05) }} />
          <Tiles c={c} />
        </Page>
      );
    case 'ribbon':
      return (
        <Page size={size} style={{ ...pageStyle, paddingTop: 14 * MM, paddingBottom: 14 * MM, paddingRight: 16 * MM, color: '#404040' }}>
          <Ribbon c={c} />
        </Page>
      );
    case 'terminal':
      return (
        <Page size={size} style={{ ...pageStyle, fontFamily: MONO, fontSize: c.F * 0.95, paddingVertical: 10 * MM, paddingHorizontal: 12 * MM, color: TERM.text }}>
          <View fixed style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: mix(c.accent, '#0d1117', 0.06) }} />
          <Terminal c={c} />
        </Page>
      );
    default:
      return null;
  }
}

/* ---------- Ribbon ---------- */

function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  const letters = words.length > 1 ? [words[0], words[words.length - 1]] : [words[0]];
  return letters.map((w) => w[0]!.toUpperCase()).join('');
}

function Ribbon({ c }: { c: Ctx }) {
  const { basics } = c.cv;
  const { F, t } = c;
  const contacts = contactEntries(c.cv);
  const name = basics.fullName || t.yourName;
  const ink = '#171717';
  const pale = mix(c.accent, '#ffffff', 0.18);
  const muted = { fontSize: F * 0.92, fontWeight: 500, color: '#737373' };
  const indent = 16 * MM;

  const dots = (level: number) => (
    <View style={{ flexDirection: 'row' }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <View key={i} style={{ width: F * 0.6, height: F * 0.6, borderRadius: F * 0.3, marginLeft: F * 0.25, backgroundColor: i <= level ? c.accent : pale }} />
      ))}
    </View>
  );

  const titleRow = (title: string, date: string) => (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <Text style={{ flex: 1, fontWeight: 700, color: ink, paddingRight: F }}>{title}</Text>
      {date ? <Text style={muted}>{date}</Text> : null}
    </View>
  );

  const body = (key: SectionKey): ReactNode => {
    const { cv } = c;
    switch (key) {
      case 'experience': {
        const items = filledItems.experience(cv);
        return items.map((e, i) => (
          <View key={e.id} wrap={false} style={{ marginBottom: gap(i, items.length, F * 0.9) }}>
            {titleRow(e.position, formatDateRange(e.startDate, e.endDate, e.current, t))}
            {e.company || e.location ? <Text style={{ fontWeight: 500, color: c.accent }}>{[e.company, e.location].filter(Boolean).join(' · ')}</Text> : null}
            {cleanList(e.highlights).length > 0 && <Bullets c={c} items={cleanList(e.highlights)} />}
          </View>
        ));
      }
      case 'education': {
        const items = filledItems.education(cv);
        return items.map((e, i) => (
          <View key={e.id} wrap={false} style={{ marginBottom: gap(i, items.length, F * 0.7) }}>
            {titleRow([e.degree, e.field].filter(Boolean).join(', '), formatDateRange(e.startDate, e.endDate, false, t))}
            <Text style={{ color: c.accent }}>{[e.institution, e.gpa && `${t.gpa} ${e.gpa}`].filter(Boolean).join(' · ')}</Text>
          </View>
        ));
      }
      case 'skills': {
        const items = filledItems.skills(cv);
        return (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {items.map((s, i) => (
              <View key={s.id} wrap={false} style={{ width: '50%', paddingRight: i % 2 === 0 ? 4 * MM : 0, paddingLeft: i % 2 === 1 ? 4 * MM : 0, marginBottom: F * 0.6 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ fontWeight: 600, color: ink }}>{s.name}</Text>
                  {s.level > 0 ? dots(s.level) : null}
                </View>
                {cleanList(s.keywords).length > 0 ? <Text style={{ fontSize: F * 0.92 }}>{cleanList(s.keywords).join(', ')}</Text> : null}
              </View>
            ))}
          </View>
        );
      }
      case 'certifications': {
        const items = filledItems.certifications(cv);
        return items.map((cert, i) => (
          <View key={cert.id} wrap={false} style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: gap(i, items.length, F * 0.4) }}>
            <Text style={{ flex: 1, paddingRight: F }}>
              <Text style={{ fontWeight: 700, color: ink }}>{cert.name}</Text>
              {cert.issuer ? ` — ${cert.issuer}` : ''}
            </Text>
            <Text style={muted}>{formatYearMonth(cert.date, t)}</Text>
          </View>
        ));
      }
      case 'languages':
        return (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {filledItems.languages(cv).map((l, i) => (
              <View key={l.id} style={{ width: '50%', flexDirection: 'row', justifyContent: 'space-between', paddingRight: i % 2 === 0 ? 4 * MM : 0, paddingLeft: i % 2 === 1 ? 4 * MM : 0 }}>
                <Text style={{ fontWeight: 600, color: ink }}>{l.name}</Text>
                <Text style={{ color: '#737373' }}>{l.fluency}</Text>
              </View>
            ))}
          </View>
        );
      default:
        return <SectionBody c={c} section={key} />;
    }
  };

  return (
    <View>
      {/* Full-width bar: pulled over the page's top and right padding (first page only). */}
      <View style={{ marginTop: -14 * MM, marginRight: -16 * MM, height: 3.5 * MM, backgroundColor: c.accent, marginBottom: 9 * MM }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingLeft: indent }}>
        {basics.photo ? (
          <View style={{ padding: MM, borderWidth: 1.2 * MM, borderColor: c.accent, borderRadius: 20 * MM, marginRight: 5 * MM }}>
            <Image src={basics.photo} style={{ width: 21.6 * MM, height: 21.6 * MM, borderRadius: 10.8 * MM, objectFit: 'cover' }} />
          </View>
        ) : (
          <View style={{ width: 26 * MM, height: 26 * MM, borderRadius: 13 * MM, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center', marginRight: 5 * MM }}>
            <Text style={{ fontSize: F * 2.2, fontWeight: 800, color: '#ffffff', lineHeight: 1 }}>{initials(name)}</Text>
          </View>
        )}
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: F * 2.4, fontWeight: 800, color: ink, lineHeight: 1.25 }}>{name}</Text>
          {basics.headline ? <Text style={{ fontSize: F * 1.15, fontWeight: 600, color: c.accent }}>{basics.headline}</Text> : null}
          {contacts.length > 0 ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: F * 0.5 }}>
              {contacts.map((entry) => (
                <View key={entry.key} style={{ flexDirection: 'row', alignItems: 'center', marginRight: F * 1.1, marginBottom: F * 0.3 }}>
                  <View style={{ marginRight: F * 0.4 }}>
                    <PdfIcon name={contactIcon(entry.key)} size={F} color={c.accent} />
                  </View>
                  <Text style={{ fontSize: F * 0.92 }}>
                    <Contact href={entry.href} text={entry.text} color="#404040" />
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      </View>

      {visibleSections(c.cv).map((key) => (
        <View key={key} style={{ marginTop: F * 1.3 }}>
          <View minPresenceAhead={F * 4} style={{ flexDirection: 'row', marginBottom: F * 0.7 }}>
            <Text
              style={{ backgroundColor: c.accent, color: '#ffffff', fontWeight: 700, textTransform: 'uppercase', paddingVertical: F * 0.25, paddingLeft: indent, paddingRight: F * 1.1, borderTopRightRadius: F * 2, borderBottomRightRadius: F * 2 }}
            >
              {t.sections[key]}
            </Text>
          </View>
          <View style={{ paddingLeft: indent }}>{body(key)}</View>
        </View>
      ))}
    </View>
  );
}

/* ---------- Executive ---------- */

function Executive({ c }: { c: Ctx }) {
  const { basics } = c.cv;
  const { F, t } = c;
  const contacts = contactEntries(c.cv);
  const ink = '#171717';

  const entry = (key: string, title: string, date: string, sub: string, i: number, count: number, children?: ReactNode) => (
    <View key={key} wrap={false} style={{ marginBottom: gap(i, count, F * 0.9) }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ flex: 1, fontFamily: SERIF, fontSize: F * 1.08, fontWeight: 600, color: ink, paddingRight: F }}>{title}</Text>
        {date ? <Text style={{ color: '#525252' }}>{date}</Text> : null}
      </View>
      {sub ? <Text style={{ color: '#525252' }}>{sub}</Text> : null}
      {children}
    </View>
  );

  const body = (key: SectionKey): ReactNode => {
    const { cv } = c;
    switch (key) {
      case 'summary':
        return <Text style={{ textAlign: 'center' }}>{basics.summary.trim()}</Text>;
      case 'experience': {
        const items = filledItems.experience(cv);
        return items.map((e, i) =>
          entry(e.id, e.position, formatDateRange(e.startDate, e.endDate, e.current, t), [e.company, e.location].filter(Boolean).join(', '), i, items.length,
            cleanList(e.highlights).length > 0 ? <Bullets c={c} items={cleanList(e.highlights)} /> : null),
        );
      }
      case 'education': {
        const items = filledItems.education(cv);
        return items.map((e, i) =>
          entry(e.id, [e.degree, e.field].filter(Boolean).join(', '), formatDateRange(e.startDate, e.endDate, false, t),
            [e.institution, e.gpa && `${t.gpa} ${e.gpa}`].filter(Boolean).join(' · '), i, items.length),
        );
      }
      case 'certifications': {
        const items = filledItems.certifications(cv);
        return items.map((cert, i) => entry(cert.id, cert.name, formatYearMonth(cert.date, t), cert.issuer, i, items.length));
      }
      default:
        return <SectionBody c={c} section={key} />;
    }
  };

  return (
    <View>
      <View style={{ alignItems: 'center' }}>
        {basics.photo ? <Image src={basics.photo} style={{ width: 22 * MM, height: 22 * MM, borderRadius: 11 * MM, objectFit: 'cover', marginBottom: F * 0.8 }} /> : null}
        <Text style={{ fontFamily: SERIF, fontSize: F * 2.4, fontWeight: 600, textTransform: 'uppercase', color: ink, lineHeight: 1.25, textAlign: 'center' }}>
          {basics.fullName || t.yourName}
        </Text>
        {basics.headline ? (
          <Text style={{ fontSize: F * 1.05, textTransform: 'uppercase', color: c.accent, marginTop: F * 0.2, textAlign: 'center' }}>{basics.headline}</Text>
        ) : null}
        {contacts.length > 0 ? (
          <Text style={{ marginTop: F * 0.6, fontSize: F * 0.95, color: '#525252', textAlign: 'center' }}>
            {contacts.map((entry, i) => (
              <Text key={entry.key}>
                {i > 0 ? <Text style={{ color: '#a3a3a3' }}>{'  |  '}</Text> : null}
                <Contact href={entry.href} text={entry.text} color="#525252" />
              </Text>
            ))}
          </Text>
        ) : null}
      </View>
      <View style={{ marginTop: F, borderTopWidth: 1.1, borderBottomWidth: 1.1, borderColor: c.accent, paddingVertical: 1.4 }}>
        <View style={{ height: 0.6, backgroundColor: c.accent }} />
      </View>

      {visibleSections(c.cv).map((key) => (
        <View key={key} style={{ marginTop: F * 1.3 }}>
          <View minPresenceAhead={F * 4} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: F * 0.7 }}>
            <View style={{ flex: 1, height: 0.6, backgroundColor: '#d4d4d4' }} />
            <Text style={{ fontFamily: SERIF, fontSize: F * 1.1, fontWeight: 600, textTransform: 'uppercase', color: ink, marginHorizontal: F * 0.8 }}>
              {t.sections[key]}
            </Text>
            <View style={{ flex: 1, height: 0.6, backgroundColor: '#d4d4d4' }} />
          </View>
          {body(key)}
        </View>
      ))}
    </View>
  );
}

/* ---------- Tiles ---------- */

function Tiles({ c }: { c: Ctx }) {
  const { basics } = c.cv;
  const { F, t } = c;
  const tint = mix(c.accent, '#ffffff', 0.12);
  const sections = visibleSections(c.cv);
  const sideKeys = SIDEBAR_SECTIONS.tiles ?? [];
  const side = sections.filter((k) => sideKeys.includes(k));
  const main = sections.filter((k) => !sideKeys.includes(k));
  const contacts = contactEntries(c.cv);
  const ink = '#171717';
  const muted = { fontSize: F * 0.92, color: '#737373' };
  const cardStyle = { backgroundColor: '#ffffff', borderRadius: 3 * MM, padding: 5 * MM };

  const pills = (items: string[]) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
      {items.map((k, i) => (
        <Text key={i} style={{ backgroundColor: tint, color: c.accent, fontSize: F * 0.9, borderRadius: F, paddingHorizontal: F * 0.65, paddingVertical: F * 0.1, marginRight: F * 0.35, marginBottom: F * 0.35 }}>
          {k}
        </Text>
      ))}
    </View>
  );

  const card = (key: string, title: string, content: ReactNode, first: boolean) => (
    <View key={key} style={{ ...cardStyle, marginTop: first ? 0 : 4 * MM }}>
      <View minPresenceAhead={F * 3} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: F * 0.7 }}>
        <View style={{ width: F * 0.55, height: F * 0.55, borderRadius: F * 0.3, backgroundColor: c.accent, marginRight: F * 0.5 }} />
        <Text style={{ fontSize: F * 0.95, fontWeight: 700, textTransform: 'uppercase', color: c.accent }}>{title}</Text>
      </View>
      {content}
    </View>
  );

  const body = (key: SectionKey): ReactNode => {
    const { cv } = c;
    switch (key) {
      case 'experience': {
        const items = filledItems.experience(cv);
        return items.map((e, i) => (
          <View
            key={e.id}
            wrap={false}
            style={i < items.length - 1 ? { marginBottom: F * 0.9, paddingBottom: F * 0.9, borderBottomWidth: 0.6, borderBottomColor: '#f0f0f0' } : {}}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ flex: 1, fontWeight: 700, color: ink, paddingRight: F }}>{e.position}</Text>
              <Text style={muted}>{formatDateRange(e.startDate, e.endDate, e.current, t)}</Text>
            </View>
            {e.company || e.location ? <Text style={{ fontWeight: 500, color: c.accent }}>{[e.company, e.location].filter(Boolean).join(' · ')}</Text> : null}
            {cleanList(e.highlights).length > 0 && <Bullets c={c} items={cleanList(e.highlights)} />}
          </View>
        ));
      }
      case 'skills': {
        const items = filledItems.skills(cv);
        return items.map((s, i) => (
          <View key={s.id} wrap={false} style={{ marginBottom: gap(i, items.length, F * 0.35) }}>
            {s.name ? <Text style={{ fontWeight: 600, color: ink, marginBottom: F * 0.3 }}>{s.name}</Text> : null}
            {pills(cleanList(s.keywords))}
          </View>
        ));
      }
      case 'languages':
        return filledItems.languages(cv).map((l) => (
          <View key={l.id} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontWeight: 600, color: ink }}>{l.name}</Text>
            <Text style={{ color: '#737373' }}>{l.fluency}</Text>
          </View>
        ));
      case 'education': {
        const items = filledItems.education(cv);
        return items.map((e, i) => (
          <View key={e.id} wrap={false} style={{ marginBottom: gap(i, items.length, F * 0.7) }}>
            <Text style={{ fontWeight: 600, color: ink }}>{[e.degree, e.field].filter(Boolean).join(', ')}</Text>
            {e.institution ? <Text>{e.institution}</Text> : null}
            <Text style={muted}>{[formatDateRange(e.startDate, e.endDate, false, t), e.gpa && `${t.gpa} ${e.gpa}`].filter(Boolean).join(' · ')}</Text>
          </View>
        ));
      }
      case 'certifications': {
        const items = filledItems.certifications(cv);
        return items.map((cert, i) => (
          <View key={cert.id} wrap={false} style={{ marginBottom: gap(i, items.length, F * 0.6) }}>
            <Text style={{ fontWeight: 600, color: ink }}>{cert.name}</Text>
            <Text style={muted}>{[cert.issuer, formatYearMonth(cert.date, t)].filter(Boolean).join(' · ')}</Text>
          </View>
        ));
      }
      default:
        return <SectionBody c={c} section={key} />;
    }
  };

  return (
    <View>
      <View style={{ ...cardStyle, flexDirection: 'row', alignItems: 'center', marginBottom: 4 * MM }}>
        {basics.photo ? (
          <Image src={basics.photo} style={{ width: 26 * MM, height: 26 * MM, borderRadius: 2.5 * MM, objectFit: 'cover', marginRight: 5 * MM }} />
        ) : null}
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: F * 2.2, fontWeight: 800, color: ink, lineHeight: 1.25 }}>{basics.fullName || t.yourName}</Text>
          {basics.headline ? <Text style={{ fontSize: F * 1.1, fontWeight: 600, color: c.accent }}>{basics.headline}</Text> : null}
          {contacts.length > 0 ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: F * 0.6 }}>
              {contacts.map((entry) => (
                <View
                  key={entry.key}
                  style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: tint, borderRadius: F, paddingHorizontal: F * 0.7, paddingVertical: F * 0.15, marginRight: F * 0.4, marginBottom: F * 0.4 }}
                >
                  <View style={{ marginRight: F * 0.4 }}>
                    <PdfIcon name={contactIcon(entry.key)} size={F * 0.95} color={c.accent} />
                  </View>
                  <Text style={{ fontSize: F * 0.9, color: c.accent }}>
                    <Contact href={entry.href} text={entry.text} color={c.accent} />
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
        <View style={{ flex: 1, marginRight: 4 * MM }}>{main.map((key, i) => card(key, t.sections[key], body(key), i === 0))}</View>
        <View style={{ width: '36%' }}>{side.map((key, i) => card(key, t.sections[key], body(key), i === 0))}</View>
      </View>
    </View>
  );
}

/* ---------- Terminal ---------- */

function Terminal({ c }: { c: Ctx }) {
  const { basics } = c.cv;
  const { F, t } = c;
  const hi = mix(c.accent, '#9cdcfe', 0.45);
  const contacts = contactEntries(c.cv);
  const file = `~/cv/${slugify(basics.fullName || 'cv').toLowerCase() || 'cv'}.md`;

  const comment = (text: string) => <Text style={{ color: TERM.comment }}>{`// ${text}`}</Text>;
  const kv = (key: string, k: string, value: ReactNode) => (
    <View key={key} style={{ flexDirection: 'row' }}>
      <Text style={{ color: hi, width: F * 7 }}>{`${k}:`}</Text>
      <Text style={{ flex: 1, color: TERM.string }}>{value}</Text>
    </View>
  );
  const bullets = (items: string[]) => (
    <View style={{ marginTop: F * 0.2 }}>
      {items.map((h, i) => (
        <View key={i} style={{ flexDirection: 'row' }}>
          <Text style={{ width: F * 1.4, color: TERM.prompt }}>{'>'}</Text>
          <Text style={{ flex: 1 }}>{h}</Text>
        </View>
      ))}
    </View>
  );

  const body = (key: SectionKey): ReactNode => {
    const { cv } = c;
    switch (key) {
      case 'summary':
        return <Text>{basics.summary.trim()}</Text>;
      case 'experience': {
        const items = filledItems.experience(cv);
        return items.map((e, i) => (
          <View key={e.id} wrap={false} style={{ marginBottom: gap(i, items.length, F * 0.9) }}>
            <Text style={{ fontWeight: 700, color: '#ffffff' }}>
              {e.position}
              {e.company ? <Text>{' '}<Text style={{ color: hi }}>@</Text>{` ${e.company}`}</Text> : null}
            </Text>
            {comment([formatDateRange(e.startDate, e.endDate, e.current, t), e.location].filter(Boolean).join(' · '))}
            {cleanList(e.highlights).length > 0 && bullets(cleanList(e.highlights))}
          </View>
        ));
      }
      case 'education': {
        const items = filledItems.education(cv);
        return items.map((e, i) => (
          <View key={e.id} wrap={false} style={{ marginBottom: gap(i, items.length, F * 0.7) }}>
            <Text style={{ fontWeight: 700, color: '#ffffff' }}>{[e.degree, e.field].filter(Boolean).join(', ')}</Text>
            {comment([e.institution, formatDateRange(e.startDate, e.endDate, false, t), e.gpa && `${t.gpa} ${e.gpa}`].filter(Boolean).join(' · '))}
          </View>
        ));
      }
      case 'skills':
        return filledItems.skills(cv).map((s) => (
          <Text key={s.id} style={{ marginBottom: F * 0.2 }}>
            <Text style={{ color: hi }}>{slugify(s.name || 'skills').toLowerCase()}</Text>
            <Text style={{ color: TERM.comment }}>: [</Text>
            {cleanList(s.keywords).map((k, i, all) => (
              <Text key={i}>
                <Text style={{ color: TERM.string }}>{`"${k}"`}</Text>
                {i < all.length - 1 ? <Text style={{ color: TERM.comment }}>, </Text> : null}
              </Text>
            ))}
            <Text style={{ color: TERM.comment }}>]</Text>
          </Text>
        ));
      case 'projects': {
        const items = filledItems.projects(cv);
        return items.map((p, i) => (
          <View key={p.id} wrap={false} style={{ marginBottom: gap(i, items.length, F * 0.7) }}>
            <Text style={{ fontWeight: 700, color: '#ffffff' }}>
              {p.name}
              {p.url ? <Text style={{ color: TERM.comment }}>{` -> ${displayUrl(p.url)}`}</Text> : null}
            </Text>
            {p.description ? <Text>{p.description}</Text> : null}
            {cleanList(p.tech).length > 0 ? comment(`${t.tech}: ${cleanList(p.tech).join(', ')}`) : null}
          </View>
        ));
      }
      case 'certifications': {
        const items = filledItems.certifications(cv);
        return items.map((cert, i) => (
          <View key={cert.id} wrap={false} style={{ marginBottom: gap(i, items.length, F * 0.6) }}>
            <Text style={{ fontWeight: 700, color: '#ffffff' }}>{cert.name}</Text>
            {comment([cert.issuer, formatYearMonth(cert.date, t)].filter(Boolean).join(' · '))}
          </View>
        ));
      }
      case 'languages':
        return filledItems.languages(cv).map((l) => kv(l.id, l.name.toLowerCase(), `"${l.fluency}"`));
      default:
        return <SectionBody c={c} section={key} />;
    }
  };

  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: TERM.bar, borderRadius: 2 * MM, paddingHorizontal: F * 0.9, paddingVertical: F * 0.55, marginBottom: F * 1.4 }}>
        {['#ff5f57', '#febc2e', '#28c840'].map((color) => (
          <View key={color} style={{ width: F * 0.75, height: F * 0.75, borderRadius: F * 0.4, backgroundColor: color, marginRight: F * 0.5 }} />
        ))}
        <Text style={{ color: TERM.comment, marginLeft: F * 0.3 }}>{file}</Text>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: TERM.comment }}>
            <Text style={{ color: TERM.prompt }}>$</Text> whoami
          </Text>
          <Text style={{ fontSize: F * 2.1, fontWeight: 700, color: '#ffffff', lineHeight: 1.25 }}>{basics.fullName || t.yourName}</Text>
          {basics.headline ? <Text style={{ color: hi }}>{`# ${basics.headline}`}</Text> : null}
          {contacts.length > 0 ? (
            <View style={{ marginTop: F * 0.7 }}>
              {contacts.map((entry) =>
                kv(entry.key, entry.key === 'phone' || entry.key === 'email' || entry.key === 'location' ? entry.key : 'link', (
                  <Contact href={entry.href} text={`"${entry.text}"`} color={TERM.string} />
                )),
              )}
            </View>
          ) : null}
        </View>
        {basics.photo ? (
          <Image src={basics.photo} style={{ width: 26 * MM, height: 26 * MM, borderRadius: 2 * MM, objectFit: 'cover', marginLeft: 5 * MM }} />
        ) : null}
      </View>

      {visibleSections(c.cv).map((key) => (
        <View key={key} style={{ marginTop: F * 1.4 }}>
          <Text
            minPresenceAhead={F * 4}
            style={{ fontSize: F * 1.1, fontWeight: 700, color: '#ffffff', borderBottomWidth: 0.6, borderBottomColor: TERM.rule, paddingBottom: F * 0.25, marginBottom: F * 0.6 }}
          >
            <Text style={{ color: hi }}>##</Text>
            {` ${t.sections[key].toLowerCase()}`}
          </Text>
          {body(key)}
        </View>
      ))}
    </View>
  );
}
