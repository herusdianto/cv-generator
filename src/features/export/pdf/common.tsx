import type { ReactNode } from 'react';
import { Circle, Image, Link, Path, Rect, Svg, Text, View } from '@react-pdf/renderer';
import type { CvDictionary } from '../../../i18n';
import { cleanList, displayUrl, formatDateRange, formatYearMonth } from '../../../lib/format';
import type { CV, SectionKey } from '../../../types/cv';
import { ICONS, type IconName } from '../../templates/icons';
import { contactEntries, filledItems } from '../../templates/sections';

/* Shared building blocks for the PDF templates (units are pt). */
export const MM = 72 / 25.4;
export const TEXT = '#171717';
export const MUTED = '#525252';
export const FAINT = '#a3a3a3';

/** Mixes two hex colors like CSS color-mix(in srgb, a amount, b). */
export function mix(a: string, b: string, amount: number): string {
  const [x, y] = [parseInt(a.slice(1), 16), parseInt(b.slice(1), 16)];
  const channel = (shift: number) => Math.round(((x >> shift) & 0xff) * amount + ((y >> shift) & 0xff) * (1 - amount));
  return `#${((1 << 24) | (channel(16) << 16) | (channel(8) << 8) | channel(0)).toString(16).slice(1)}`;
}
export const tint = (hex: string, amount: number) => mix(hex, '#ffffff', amount);

export interface Ctx {
  cv: CV;
  t: CvDictionary;
  /** Base font size in pt; other sizes are multiples of it (like `em` in the HTML templates). */
  F: number;
  accent: string;
}

/** react-pdf links don't inherit color from the surrounding Text, so set it explicitly. */
export const link = { color: TEXT, textDecoration: 'none' } as const;

export function PdfIcon({ name, size, color }: { name: IconName; size: number; color: string }) {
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


export function Photo({ src, size, style }: { src: string; size: number; style?: object }) {
  return <Image src={src} style={{ width: size, height: size, borderRadius: size / 2, objectFit: 'cover', ...style }} />;
}

export function InlineContacts({ c, separator }: { c: Ctx; separator: string }) {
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

export function ItemHeader({ c, title, date }: { c: Ctx; title: ReactNode; date: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <Text style={{ flex: 1, fontWeight: 600, paddingRight: c.F }}>{title}</Text>
      {date ? <Text style={{ color: MUTED }}>{date}</Text> : null}
    </View>
  );
}

export function Bullets({ c, items, color, gap = 0 }: { c: Ctx; items: string[]; color?: string; gap?: number }) {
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

export function SectionBody({ c, section }: { c: Ctx; section: SectionKey }) {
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
