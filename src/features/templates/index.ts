import type { ComponentType } from 'react';
import type { CV, TemplateKey } from '../../types/cv';
import { BoldTemplate } from './Bold';
import { ClassicTemplate } from './Classic';
import { MinimalTemplate } from './Minimal';
import { ModernTemplate } from './Modern';
import { TimelineTemplate } from './Timeline';
import { WaveTemplate } from './Wave';

export interface TemplateDefinition {
  key: TemplateKey;
  name: string;
  description: string;
  Component: ComponentType<{ cv: CV }>;
  /** Classes for the paper element: page padding and any full-page background. */
  paperClassName: string;
}

export const TEMPLATES: TemplateDefinition[] = [
  {
    key: 'classic',
    name: 'Classic',
    description: 'Single column, safest for ATS',
    Component: ClassicTemplate,
    paperClassName: 'cv-pad',
  },
  {
    key: 'modern',
    name: 'Modern',
    description: 'Two columns with a tinted sidebar',
    Component: ModernTemplate,
    paperClassName: 'cv-pad-y cv-sidebar cv-modern',
  },
  {
    key: 'minimal',
    name: 'Minimal',
    description: 'Light type, labels in the margin',
    Component: MinimalTemplate,
    paperClassName: 'cv-pad',
  },
  {
    key: 'timeline',
    name: 'Timeline',
    description: 'Dark sidebar, experience as a timeline',
    Component: TimelineTemplate,
    paperClassName: 'cv-pad-y cv-sidebar cv-timeline',
  },
  {
    key: 'bold',
    name: 'Bold',
    description: 'Big name and headings on a tinted page',
    Component: BoldTemplate,
    paperClassName: 'cv-pad cv-sidebar cv-bold',
  },
  {
    key: 'wave',
    name: 'Wave',
    description: 'Dark page, curved header, skill bars',
    Component: WaveTemplate,
    paperClassName: 'cv-sidebar cv-wave',
  },
];

export function getTemplate(key: TemplateKey): TemplateDefinition {
  return TEMPLATES.find((t) => t.key === key) ?? TEMPLATES[0];
}

/** Self-hosted fonts (loaded in main.tsx), so the PDF looks the same everywhere and nothing is fetched. */
export const FONTS = [
  { key: 'Inter', stack: '"Inter Variable", Inter, ui-sans-serif, system-ui, sans-serif' },
  { key: 'Roboto', stack: '"Roboto Variable", Roboto, ui-sans-serif, system-ui, sans-serif' },
  { key: 'Source Sans 3', stack: '"Source Sans 3 Variable", ui-sans-serif, system-ui, sans-serif' },
  { key: 'Source Serif 4', stack: '"Source Serif 4 Variable", Georgia, ui-serif, serif' },
  { key: 'Lora', stack: '"Lora Variable", Georgia, ui-serif, serif' },
] as const;

export function fontStack(font: string): string {
  return (FONTS.find((f) => f.key === font) ?? FONTS[0]).stack;
}
