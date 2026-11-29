import { useState, type ReactNode } from 'react';
import {
  useFieldArray,
  useFormContext,
  useWatch,
  type ArrayPath,
  type FieldArray,
  type FieldPath,
} from 'react-hook-form';
import { ChevronDown, GripVertical, Plus, Trash2 } from 'lucide-react';
import { useUi } from '../../i18n/ui';
import type { CV } from '../../types/cv';
import { SortableItem, SortableList, type DragHandleProps } from './SortableList';

interface ArraySectionProps<N extends ArrayPath<CV>> {
  name: N;
  addLabel: string;
  createItem: () => FieldArray<CV, N> & { id: string };
  /** Fields for item `index`; paths look like `${name}.${index}.field`. */
  renderFields: (index: number) => ReactNode;
  /** Collapsible cards with a live title (default), or compact rows for small items like links. */
  variant?: 'card' | 'row';
  getTitle?: (value: Record<string, unknown>) => string;
  getSubtitle?: (value: Record<string, unknown>) => string;
  emptyText?: string;
}

export function ArraySection<N extends ArrayPath<CV>>({
  name,
  addLabel,
  createItem,
  renderFields,
  variant = 'card',
  getTitle,
  getSubtitle,
  emptyText,
}: ArraySectionProps<N>) {
  const { control } = useFormContext<CV>();
  // keyName avoids clashing with our own `id` field on each item.
  const { fields, append, remove, move } = useFieldArray<CV, N, 'fieldKey'>({ control, name, keyName: 'fieldKey' });
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set());

  const toggle = (id: string) =>
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const add = () => {
    const item = createItem();
    append(item);
    setOpenIds((prev) => new Set(prev).add(item.id));
  };

  return (
    <div className="space-y-2">
      {fields.length === 0 && emptyText && <p className="text-sm text-neutral-500">{emptyText}</p>}
      <SortableList ids={fields.map((f) => f.fieldKey)} onMove={move}>
        {fields.map((field, index) => {
          const itemId = (field as unknown as { id: string }).id;
          return (
            <SortableItem key={field.fieldKey} id={field.fieldKey}>
              {(handle) =>
                variant === 'row' ? (
                  <div className="flex items-start gap-2">
                    <Handle handle={handle} />
                    <div className="min-w-0 flex-1">{renderFields(index)}</div>
                    <RemoveButton onClick={() => remove(index)} />
                  </div>
                ) : (
                  <div className="rounded-lg border border-neutral-200 bg-white">
                    <div className="flex items-center gap-1 px-1.5 py-1.5">
                      <Handle handle={handle} />
                      <button
                        type="button"
                        onClick={() => toggle(itemId)}
                        aria-expanded={openIds.has(itemId)}
                        className="flex min-w-0 flex-1 items-center gap-2 rounded px-1 py-0.5 text-left hover:bg-neutral-50"
                      >
                        <ItemTitle
                          path={`${name}.${index}` as FieldPath<CV>}
                          getTitle={getTitle}
                          getSubtitle={getSubtitle}
                        />
                        <ChevronDown
                          className={`ml-auto size-4 shrink-0 text-neutral-400 transition ${openIds.has(itemId) ? 'rotate-180' : ''}`}
                        />
                      </button>
                      <RemoveButton onClick={() => remove(index)} />
                    </div>
                    {openIds.has(itemId) && (
                      <div className="border-t border-neutral-100 px-3 pt-3 pb-4">{renderFields(index)}</div>
                    )}
                  </div>
                )
              }
            </SortableItem>
          );
        })}
      </SortableList>
      <button type="button" onClick={add} className="btn btn-ghost w-full justify-center border border-dashed border-neutral-300">
        <Plus className="size-4" />
        {addLabel}
      </button>
    </div>
  );
}

function ItemTitle({
  path,
  getTitle,
  getSubtitle,
}: {
  path: FieldPath<CV>;
  getTitle?: (value: Record<string, unknown>) => string;
  getSubtitle?: (value: Record<string, unknown>) => string;
}) {
  const value = (useWatch<CV>({ name: path }) ?? {}) as Record<string, unknown>;
  const t = useUi();
  const title = getTitle?.(value) || t.list.untitled;
  const subtitle = getSubtitle?.(value);
  return (
    <span className="min-w-0">
      <span className="block truncate text-sm font-medium text-neutral-800">{title}</span>
      {subtitle && <span className="block truncate text-xs text-neutral-500">{subtitle}</span>}
    </span>
  );
}

function Handle({ handle }: { handle: DragHandleProps }) {
  const t = useUi();
  return (
    <button
      type="button"
      aria-label={t.list.drag}
      className="mt-0.5 cursor-grab touch-none rounded p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 active:cursor-grabbing"
      {...handle}
    >
      <GripVertical className="size-4" />
    </button>
  );
}

function RemoveButton({ onClick }: { onClick: () => void }) {
  const t = useUi();
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={t.list.remove}
      title={t.list.remove}
      className="mt-0.5 rounded p-1 text-neutral-400 hover:bg-red-50 hover:text-red-600"
    >
      <Trash2 className="size-4" />
    </button>
  );
}
