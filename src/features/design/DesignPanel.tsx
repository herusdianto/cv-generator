import { useId } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import { Check, Eye, EyeOff, GripVertical } from 'lucide-react';
import { LOCALES, type Locale } from '../../i18n';
import { PAPER_SIZES } from '../../schema/cv.schema';
import { useCvStore } from '../../store/useCvStore';
import { useUi } from '../../i18n/ui';
import type { CVMeta, PaperSize, SectionKey, TemplateKey } from '../../types/cv';
import { SortableItem, SortableList } from '../editor/SortableList';
import { FONTS, TEMPLATES } from '../templates';
import { orderedSections, SIDEBAR_SECTIONS } from '../templates/sections';

const ACCENTS = ['#1f4e79', '#0f766e', '#4338ca', '#7e22ce', '#b91c1c', '#c2410c', '#334155', '#111111'];

/** Layout and theme settings. These live in `meta` and go straight to the store (not the content form). */
export function DesignPanel({ meta }: { meta: CVMeta }) {
  const setMeta = useCvStore((s) => s.setMeta);
  const t = useUi();
  const setTheme = (theme: Partial<CVMeta['theme']>) => setMeta({ theme: { ...meta.theme, ...theme } });
  const ids = { title: useId(), color: useId(), font: useId(), size: useId(), spacing: useId(), paper: useId(), locale: useId() };

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor={ids.title} className="label">
          {t.design.cvName}
        </label>
        <input
          id={ids.title}
          className="input"
          value={meta.title}
          placeholder={t.design.cvNamePh}
          onChange={(e) => setMeta({ title: e.target.value })}
        />
        <p className="mt-1 text-xs text-neutral-500">{t.design.cvNameHint}</p>
      </div>

      <fieldset>
        <legend className="label">{t.design.template}</legend>
        <div className="grid grid-cols-3 gap-2">
          {TEMPLATES.map((tpl) => {
            const active = tpl.key === meta.template;
            return (
              <button
                key={tpl.key}
                type="button"
                aria-pressed={active}
                onClick={() => setMeta({ template: tpl.key })}
                className={`rounded-lg border p-2 text-left transition ${
                  active ? 'border-indigo-500 ring-2 ring-indigo-500/20' : 'border-neutral-200 hover:border-neutral-300'
                }`}
              >
                <TemplateThumb template={tpl.key} accent={meta.theme.accent} />
                <span className="mt-1.5 block text-xs font-semibold text-neutral-800">{tpl.name}</span>
                <span className="block text-[11px] leading-snug text-neutral-500">{t.templates[tpl.key]}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="label">{t.design.accent}</legend>
        <div className="flex flex-wrap items-center gap-2">
          {ACCENTS.map((color) => {
            const active = color.toLowerCase() === meta.theme.accent.toLowerCase();
            return (
              <button
                key={color}
                type="button"
                aria-label={t.design.accentLabel(color)}
                aria-pressed={active}
                onClick={() => setTheme({ accent: color })}
                className="grid size-7 place-items-center rounded-full ring-offset-2 transition hover:scale-110 aria-pressed:ring-2 aria-pressed:ring-neutral-400"
                style={{ background: color }}
              >
                {active && <Check className="size-3.5 text-white" />}
              </button>
            );
          })}
          <label htmlFor={ids.color} className="ml-1 flex items-center gap-1.5 text-xs text-neutral-600">
            <input
              id={ids.color}
              type="color"
              value={meta.theme.accent}
              onChange={(e) => setTheme({ accent: e.target.value })}
              className="size-7 cursor-pointer rounded border border-neutral-300 bg-white p-0.5"
            />
            {t.design.custom}
          </label>
        </div>
      </fieldset>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor={ids.font} className="label">
            {t.design.font}
          </label>
          <select
            id={ids.font}
            className="input"
            value={meta.theme.font}
            onChange={(e) => setTheme({ font: e.target.value })}
          >
            {FONTS.map((f) => (
              <option key={f.key} value={f.key}>
                {f.key}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={ids.paper} className="label">
            {t.design.paper}
          </label>
          <select
            id={ids.paper}
            className="input"
            value={meta.paperSize}
            onChange={(e) => setMeta({ paperSize: e.target.value as PaperSize })}
          >
            {PAPER_SIZES.map((size) => (
              <option key={size}>{size}</option>
            ))}
          </select>
        </div>
        <Slider
          id={ids.size}
          label={t.design.fontSize}
          value={meta.theme.fontSize}
          display={`${meta.theme.fontSize} pt`}
          min={8}
          max={12}
          step={0.5}
          onChange={(v) => setTheme({ fontSize: v })}
        />
        <Slider
          id={ids.spacing}
          label={t.design.lineSpacing}
          value={meta.theme.lineHeight}
          display={meta.theme.lineHeight.toFixed(2)}
          min={1.2}
          max={1.8}
          step={0.05}
          onChange={(v) => setTheme({ lineHeight: v })}
        />
        <div className="col-span-2">
          <label htmlFor={ids.locale} className="label">
            {t.design.cvLanguage}
          </label>
          <select
            id={ids.locale}
            className="input"
            value={meta.locale}
            onChange={(e) => setMeta({ locale: e.target.value as Locale })}
          >
            {LOCALES.map((l) => (
              <option key={l.key} value={l.key}>
                {l.label}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-neutral-500">{t.design.cvLanguageHint}</p>
        </div>
      </div>

      <SectionOrder meta={meta} onChange={setMeta} />
    </div>
  );
}

function Slider(props: {
  id: string;
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <label htmlFor={props.id} className="label flex justify-between">
        {props.label}
        <span className="tabular-nums text-neutral-500">{props.display}</span>
      </label>
      <input
        id={props.id}
        type="range"
        min={props.min}
        max={props.max}
        step={props.step}
        value={props.value}
        onChange={(e) => props.onChange(Number(e.target.value))}
        className="w-full accent-indigo-600"
      />
    </div>
  );
}

function SectionOrder({ meta, onChange }: { meta: CVMeta; onChange: (meta: Partial<CVMeta>) => void }) {
  const t = useUi();
  const labels = t.sections;
  const order = orderedSections(meta.sectionOrder);
  const sidebar = SIDEBAR_SECTIONS[meta.template] ?? [];
  const toggle = (key: SectionKey) =>
    onChange({
      hiddenSections: meta.hiddenSections.includes(key)
        ? meta.hiddenSections.filter((k) => k !== key)
        : [...meta.hiddenSections, key],
    });

  return (
    <fieldset>
      <legend className="label">{t.design.sections}</legend>
      <p className="mb-2 text-xs text-neutral-500">
        {t.design.sectionsHint}
        {sidebar.length > 0 && t.design.sidebarHint}
      </p>
      <div className="divide-y divide-neutral-100 rounded-lg border border-neutral-200">
        <SortableList ids={order} onMove={(from, to) => onChange({ sectionOrder: arrayMove(order, from, to) })}>
          {order.map((key) => {
            const hidden = meta.hiddenSections.includes(key);
            return (
              <SortableItem key={key} id={key}>
                {(handle) => (
                  <div className="flex items-center gap-1 bg-white px-1.5 py-1">
                    <button
                      type="button"
                      aria-label={t.design.drag(labels[key])}
                      className="cursor-grab touch-none rounded p-1 text-neutral-400 hover:bg-neutral-100 active:cursor-grabbing"
                      {...handle}
                    >
                      <GripVertical className="size-4" />
                    </button>
                    <span className={`flex-1 text-sm ${hidden ? 'text-neutral-400 line-through' : 'text-neutral-800'}`}>
                      {labels[key]}
                      {sidebar.includes(key) && <span className="ml-1.5 text-xs text-neutral-400">{t.design.side}</span>}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggle(key)}
                      aria-pressed={hidden}
                      aria-label={hidden ? t.design.show(labels[key]) : t.design.hide(labels[key])}
                      className="rounded p-1 text-neutral-500 hover:bg-neutral-100"
                    >
                      {hidden ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                )}
              </SortableItem>
            );
          })}
        </SortableList>
      </div>
    </fieldset>
  );
}

/** Tiny schematic of each layout for the template picker. */
function TemplateThumb({ template, accent }: { template: TemplateKey; accent: string }) {
  const line = (w: string, dark = false) => (
    <div className={`h-[3px] rounded-full ${dark ? 'bg-neutral-500' : 'bg-neutral-200'}`} style={{ width: w }} />
  );
  return (
    <div aria-hidden className="cv-light aspect-[4/3] overflow-hidden rounded border border-neutral-200 bg-white">
      {template === 'ribbon' ? (
        <div className="h-full space-y-1">
          <div className="h-[3px]" style={{ background: accent }} />
          <div className="flex items-center gap-1 px-1.5">
            <div className="size-3 rounded-full" style={{ background: accent }} />
            <div className="flex-1 space-y-0.5">
              {line('70%', true)}
              <div className="h-[2px] w-2/5 rounded-full" style={{ background: accent }} />
            </div>
          </div>
          {[0, 1].map((i) => (
            <div key={i} className="space-y-1">
              <div className="h-[4px] w-2/5 rounded-r-full" style={{ background: accent }} />
              <div className="space-y-1 pl-1.5">
                {line('85%')}
                {line('70%')}
              </div>
            </div>
          ))}
        </div>
      ) : template === 'executive' ? (
        <div className="flex h-full flex-col items-center space-y-1 p-2">
          <div className="h-[4px] w-3/5 rounded-sm bg-neutral-700" />
          <div className="h-[2px] w-2/5" style={{ background: accent }} />
          <div className="w-full border-y py-px" style={{ borderColor: accent }} />
          {[0, 1].map((i) => (
            <div key={i} className="w-full space-y-1">
              <div className="flex items-center gap-1">
                <div className="h-px flex-1 bg-neutral-300" />
                <div className="h-[3px] w-1/4 rounded-full bg-neutral-600" />
                <div className="h-px flex-1 bg-neutral-300" />
              </div>
              {line('95%')}
              {line('80%')}
            </div>
          ))}
        </div>
      ) : template === 'tiles' ? (
        <div className="h-full space-y-1 p-1" style={{ background: `color-mix(in srgb, ${accent} 5%, #eef0f3)` }}>
          <div className="flex items-center gap-1 rounded-sm bg-white p-1">
            <div className="size-2.5 rounded-sm bg-neutral-300" />
            <div className="flex-1 space-y-0.5">
              {line('70%', true)}
              <div className="h-[3px] w-2/5 rounded-full" style={{ background: accent }} />
            </div>
          </div>
          <div className="grid grid-cols-[60%_40%] gap-1">
            <div className="space-y-1 rounded-sm bg-white p-1">
              {line('90%')}
              {line('80%')}
              {line('85%')}
            </div>
            <div className="flex flex-wrap content-start gap-0.5 rounded-sm bg-white p-1">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-[4px] w-[40%] rounded-full" style={{ background: `color-mix(in srgb, ${accent} 25%, #fff)` }} />
              ))}
            </div>
          </div>
        </div>
      ) : template === 'terminal' ? (
        <div className="h-full space-y-1 p-1" style={{ background: `color-mix(in srgb, ${accent} 6%, #0d1117)` }}>
          <div className="flex gap-0.5 rounded-sm bg-[#161b22] p-0.5">
            {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
              <div key={c} className="size-1 rounded-full" style={{ background: c }} />
            ))}
          </div>
          <div className="h-[2px] w-1/4 rounded-full bg-[#7ee787]" />
          <div className="h-[4px] w-3/5 rounded-sm bg-white/90" />
          <div className="h-[2px] w-2/5 rounded-full" style={{ background: `color-mix(in srgb, ${accent} 45%, #9cdcfe)` }} />
          <div className="h-[3px] w-3/4 rounded-full bg-white/30" />
          <div className="flex gap-0.5">
            <div className="h-[3px] w-1/5 rounded-full" style={{ background: `color-mix(in srgb, ${accent} 45%, #9cdcfe)` }} />
            <div className="h-[3px] w-2/5 rounded-full bg-[#e3b341]" />
          </div>
        </div>
      ) : template === 'creative' ? (
        <div className="grid h-full grid-cols-[62%_38%]">
          <div className="space-y-1 p-1.5">
            <div className="h-[6px] w-4/5 rounded-sm bg-neutral-700" />
            <div className="h-[4px] w-1/2" style={{ background: accent }} />
            {line('90%')}
            <div className="-ml-1.5 space-y-1 px-1.5 py-1" style={{ background: accent }}>
              <div className="h-[3px] w-4/5 rounded-full bg-white/80" />
              <div className="h-[3px] w-3/5 rounded-full bg-white/60" />
            </div>
            {line('85%')}
          </div>
          <div className="space-y-1 bg-neutral-800 p-1.5">
            <div className="mx-auto size-4" style={{ background: accent, clipPath: 'polygon(25% 4%, 75% 4%, 100% 50%, 75% 96%, 25% 96%, 0% 50%)' }} />
            <div className="h-[3px] w-3/4 rounded-full" style={{ background: accent }} />
            <div className="h-[3px] w-4/5 rounded-full bg-white/40" />
          </div>
        </div>
      ) : template === 'frame' ? (
        <div className="h-full p-1" style={{ background: `color-mix(in srgb, ${accent} 55%, #0f172a)` }}>
          <div className="grid h-full grid-cols-[38%_62%] rounded-sm bg-white">
            <div className="space-y-1 p-1">
              <div className="mx-auto size-3.5 rounded-full bg-neutral-300" />
              {line('80%')}
              <div className="h-[2px] w-3/5" style={{ background: `color-mix(in srgb, ${accent} 45%, #fff)` }} />
            </div>
            <div className="space-y-1 border-l border-neutral-400 p-1">
              {line('70%', true)}
              <div className="h-[4px] w-4/5 rounded-r-full" style={{ background: `color-mix(in srgb, ${accent} 55%, #0f172a)` }} />
              {line('90%')}
              <div className="h-[4px] w-4/5 rounded-r-full" style={{ background: `color-mix(in srgb, ${accent} 55%, #0f172a)` }} />
              {line('85%')}
            </div>
          </div>
        </div>
      ) : template === 'slate' ? (
        <div className="grid h-full grid-cols-[36%_64%]">
          <div className="relative space-y-1 bg-neutral-800 p-1.5">
            <div className="absolute top-0 left-0 h-1/3 w-full" style={{ background: accent, clipPath: 'polygon(0 0,100% 0,0 100%)' }} />
            <div className="relative mx-auto h-4 w-3.5 rounded-t-full bg-neutral-300" />
            <div className="h-[3px] w-3/4 rounded-full bg-white/40" />
            <div className="h-[3px] w-3/5 rounded-full bg-white/40" />
          </div>
          <div className="space-y-1 py-1.5">
            <div className="bg-neutral-100 px-1.5 py-1">
              <div className="h-[4px] w-3/4 rounded-sm" style={{ background: `linear-gradient(to right, #404040 60%, ${accent} 60%)` }} />
            </div>
            <div className="space-y-1 px-1.5">
              {line('90%')}
              {line('80%')}
            </div>
          </div>
        </div>
      ) : template === 'studio' ? (
        <div className="grid h-full grid-cols-[45%_55%]" style={{ background: `color-mix(in srgb, ${accent} 5%, #ebe5d9)` }}>
          <div style={{ background: `color-mix(in srgb, ${accent} 25%, #232a36)` }}>
            <div className="h-[40%] bg-neutral-400/80" />
            <div className="space-y-1 p-1">
              <div className="h-[4px] w-4/5 rounded-full bg-white/80" />
              <div className="h-px w-full bg-white/40" />
              <div className="h-[3px] w-3/5 rounded-full bg-white/40" />
            </div>
          </div>
          <div className="space-y-1 p-1">
            <div className="h-[5px] border-y border-neutral-400" />
            <div className="flex gap-1">
              <div className="h-[8px] w-[5px] rounded-sm bg-neutral-700" />
              <div className="flex-1 space-y-1">
                {line('90%')}
                {line('70%')}
              </div>
            </div>
          </div>
        </div>
      ) : template === 'arch' ? (
        <div className="relative h-full overflow-hidden" style={{ background: `color-mix(in srgb, ${accent} 4%, #f2ede5)` }}>
          <div className="absolute -top-3 -left-3 size-12 rounded-full" style={{ background: `color-mix(in srgb, ${accent} 14%, #d3c9b6)` }} />
          <div className="absolute top-1 left-1 size-7 rounded-full bg-neutral-400" />
          <div className="absolute bottom-0 left-1 h-[42%] w-[40%] rounded-t-full" style={{ background: `color-mix(in srgb, ${accent} 14%, #d3c9b6)` }} />
          <div className="absolute top-2 right-1.5 w-[45%] space-y-1">
            {line('70%', true)}
            {line('90%')}
            {line('80%')}
            {line('60%', true)}
            {line('85%')}
          </div>
        </div>
      ) : template === 'wave' ? (
        <div className="relative h-full" style={{ background: `color-mix(in srgb, ${accent} 22%, #0f1a1f)` }}>
          <div className="h-[30%] rounded-b-[50%_20%]" style={{ background: accent }}>
            <div className="h-[55%] rounded-b-[50%_35%] pt-1.5" style={{ background: `color-mix(in srgb, ${accent} 72%, #fff)` }}>
              <div className="mx-auto h-[3px] w-1/2 rounded-full bg-white/90" />
            </div>
          </div>
          <div className="absolute top-[24%] left-1/2 size-3 -translate-x-1/2 rounded-full bg-white/70" style={{ boxShadow: `0 0 0 2px ${accent}` }} />
          <div className="grid grid-cols-[62%_38%] gap-1 p-1.5 pt-3">
            <div className="space-y-1">
              <div className="h-[3px] w-1/2 rounded-full" style={{ background: `color-mix(in srgb, ${accent} 50%, #fff)` }} />
              <div className="h-[3px] w-11/12 rounded-full bg-white/30" />
              <div className="h-[3px] w-4/5 rounded-full bg-white/30" />
            </div>
            <div className="space-y-1">
              <div className="h-[3px] w-full rounded-full bg-white/30" />
              <div className="h-[2px] w-4/5" style={{ background: `color-mix(in srgb, ${accent} 50%, #fff)` }} />
              <div className="h-[2px] w-3/5" style={{ background: `color-mix(in srgb, ${accent} 50%, #fff)` }} />
            </div>
          </div>
        </div>
      ) : template === 'timeline' ? (
        <div className="grid h-full grid-cols-[36%_64%]">
          <div className="space-y-1 p-1.5" style={{ background: `color-mix(in srgb, ${accent} 55%, #0f172a)` }}>
            <div className="mx-auto size-3 rounded-full bg-white/80" />
            <div className="h-[3px] w-4/5 rounded-full bg-white/60" />
            <div className="h-[3px] w-3/5 rounded-full bg-white/40" />
            <div className="h-[3px] w-3/4 rounded-full bg-white/40" />
          </div>
          <div className="space-y-1 p-1.5">
            {line('75%', true)}
            {line('50%')}
            {[0, 1].map((i) => (
              <div key={i} className="flex gap-1">
                <div className="mt-px size-1.5 shrink-0 rounded-full border border-neutral-500" />
                <div className="flex-1 space-y-1">
                  {line('90%')}
                  {line('70%')}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : template === 'bold' ? (
        <div className="grid h-full grid-cols-[60%_40%] gap-1 p-1.5" style={{ background: `color-mix(in srgb, ${accent} 6%, #e2e3e6)` }}>
          <div className="space-y-1">
            <div className="h-[3px] w-3/5 rounded-full bg-neutral-500" />
            <div className="h-[7px] w-11/12 rounded-sm bg-neutral-800" />
            <div className="h-px w-full bg-neutral-700" />
            {line('95%')}
            {line('80%')}
            <div className="h-px w-full bg-neutral-700" />
            {line('90%')}
          </div>
          <div className="space-y-1">
            {line('80%')}
            {line('70%')}
            <div className="aspect-square w-full bg-neutral-400/70" />
            {line('75%')}
          </div>
        </div>
      ) : template === 'modern' ? (
        <div className="grid h-full grid-cols-[34%_66%]">
          <div className="space-y-1 p-1.5" style={{ background: `color-mix(in srgb, ${accent} 12%, white)` }}>
            <div className="mx-auto size-3 rounded-full bg-neutral-300" />
            {line('80%')}
            {line('60%')}
            {line('70%')}
          </div>
          <div className="space-y-1 p-1.5">
            {line('70%', true)}
            <div className="h-[3px] w-1/2 rounded-full" style={{ background: accent }} />
            {line('90%')}
            {line('85%')}
            {line('90%')}
          </div>
        </div>
      ) : template === 'minimal' ? (
        <div className="space-y-1.5 p-2">
          {line('55%', true)}
          {line('35%')}
          {[0, 1, 2].map((i) => (
            <div key={i} className="grid grid-cols-[25%_75%] gap-1">
              <div className="h-[3px] rounded-full" style={{ background: accent }} />
              <div className="space-y-1">
                {line('90%')}
                {line('75%')}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-1 p-2">
          {line('60%', true)}
          <div className="h-[3px] w-2/5 rounded-full" style={{ background: accent }} />
          <div className="h-px w-full" style={{ background: accent }} />
          {[0, 1].map((i) => (
            <div key={i} className="space-y-1 pt-0.5">
              <div className="h-[3px] w-1/3 rounded-full" style={{ background: accent }} />
              {line('95%')}
              {line('85%')}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
