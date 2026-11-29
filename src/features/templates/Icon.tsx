import type { CSSProperties } from 'react';
import { ICONS, type IconName } from './icons';

/** Inline SVG icon for the HTML templates (sized in em so it follows the text). */
export function Icon({ name, className, style }: { name: IconName; className?: string; style?: CSSProperties }) {
  const icon = ICONS[name];
  const filled = 'filled' in icon && icon.filled;
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className={className}
      style={style}
      fill={filled ? 'currentColor' : 'none'}
      stroke={filled ? 'none' : 'currentColor'}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icon.shapes.map((s, i) =>
        s.kind === 'path' ? (
          <path key={i} d={s.d} />
        ) : s.kind === 'circle' ? (
          <circle key={i} cx={s.cx} cy={s.cy} r={s.r} />
        ) : (
          <rect key={i} x={s.x} y={s.y} width={s.width} height={s.height} rx={s.rx} />
        ),
      )}
    </svg>
  );
}
