import { useId } from 'react';
import { Controller, get, useFormContext, useFormState, type FieldPath } from 'react-hook-form';
import { translateError, useUi } from '../../i18n/ui';
import type { CV } from '../../types/cv';

type CvPath = FieldPath<CV>;

function FieldError({ name, id }: { name: CvPath; id: string }) {
  const { errors } = useFormState<CV>({ name });
  const t = useUi();
  const message = translateError(t, (get(errors, name) as { message?: string } | undefined)?.message);
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1 text-xs text-red-600">
      {message}
    </p>
  );
}

function useHasError(name: CvPath): boolean {
  const { errors } = useFormState<CV>({ name });
  return Boolean(get(errors, name));
}

interface BaseProps {
  name: CvPath;
  label: string;
  placeholder?: string;
  hint?: string;
  className?: string;
}

export function TextField({ name, label, placeholder, hint, className, type = 'text' }: BaseProps & { type?: string }) {
  const { register } = useFormContext<CV>();
  const id = useId();
  const invalid = useHasError(name);
  return (
    <div className={className}>
      <label htmlFor={id} className="label">
        {label}
      </label>
      <input
        id={id}
        type={type}
        placeholder={placeholder}
        className="input"
        aria-invalid={invalid || undefined}
        aria-describedby={`${id}-error`}
        {...register(name)}
      />
      {hint && <p className="mt-1 text-xs text-neutral-500">{hint}</p>}
      <FieldError name={name} id={`${id}-error`} />
    </div>
  );
}

export function TextAreaField({ name, label, placeholder, hint, className, rows = 4 }: BaseProps & { rows?: number }) {
  const { register } = useFormContext<CV>();
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="label">
        {label}
      </label>
      <textarea id={id} rows={rows} placeholder={placeholder} className="input resize-y" {...register(name)} />
      {hint && <p className="mt-1 text-xs text-neutral-500">{hint}</p>}
    </div>
  );
}

/**
 * Edits a string[] as one text value: one entry per line, or comma-separated.
 * Entries are not trimmed while typing (that would swallow spaces); templates clean them on render.
 */
export function ListField({
  name,
  label,
  placeholder,
  hint,
  className,
  separator,
  rows = 4,
}: BaseProps & { separator: 'line' | 'comma'; rows?: number }) {
  const { control } = useFormContext<CV>();
  const id = useId();
  const sep = separator === 'line' ? '\n' : ',';
  return (
    <div className={className}>
      <label htmlFor={id} className="label">
        {label}
      </label>
      <Controller
        control={control}
        name={name}
        render={({ field }) => {
          const value = ((field.value as string[] | undefined) ?? []).join(sep);
          const onChange = (text: string) => field.onChange(text === '' ? [] : text.split(sep));
          return separator === 'line' ? (
            <textarea
              id={id}
              ref={field.ref}
              rows={rows}
              placeholder={placeholder}
              className="input resize-y"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onBlur={field.onBlur}
            />
          ) : (
            <input
              id={id}
              ref={field.ref}
              placeholder={placeholder}
              className="input"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onBlur={field.onBlur}
            />
          );
        }}
      />
      {hint && <p className="mt-1 text-xs text-neutral-500">{hint}</p>}
    </div>
  );
}

export function CheckboxField({ name, label, className }: { name: CvPath; label: string; className?: string }) {
  const { register } = useFormContext<CV>();
  return (
    <label className={`flex items-center gap-2 text-sm text-neutral-700 ${className ?? ''}`}>
      <input type="checkbox" className="size-4 rounded border-neutral-300 accent-indigo-600" {...register(name)} />
      {label}
    </label>
  );
}
