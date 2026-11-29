import { useId, useState } from 'react';
import { useController, useFormContext } from 'react-hook-form';
import { ImagePlus, X } from 'lucide-react';
import type { CV } from '../../types/cv';

const OUTPUT_SIZE = 400;
const MAX_INPUT_BYTES = 15 * 1024 * 1024;

/** Center-crops to a square and downsizes, so the data URL stays small enough for localStorage. */
async function toSquareDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = Math.min(OUTPUT_SIZE, side);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported');
  ctx.drawImage(
    bitmap,
    (bitmap.width - side) / 2,
    (bitmap.height - side) / 2,
    side,
    side,
    0,
    0,
    canvas.width,
    canvas.height,
  );
  bitmap.close();
  return canvas.toDataURL('image/jpeg', 0.85);
}

export function PhotoField() {
  const { control } = useFormContext<CV>();
  const { field } = useController({ control, name: 'basics.photo' });
  const [error, setError] = useState<string | null>(null);
  const id = useId();

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    if (!file.type.startsWith('image/')) return setError('Choose an image file.');
    if (file.size > MAX_INPUT_BYTES) return setError('Image is too large (max 15 MB).');
    try {
      field.onChange(await toSquareDataUrl(file));
    } catch {
      setError('Could not read this image.');
    }
  };

  return (
    <div className="col-span-2">
      <span className="label">Photo (optional)</span>
      <div className="flex items-center gap-3">
        {field.value ? (
          <img src={field.value} alt="Profile" className="size-14 rounded-full object-cover ring-1 ring-neutral-200" />
        ) : (
          <div className="grid size-14 place-items-center rounded-full bg-neutral-100 text-neutral-400">
            <ImagePlus className="size-5" />
          </div>
        )}
        <label htmlFor={id} className="btn btn-secondary cursor-pointer">
          {field.value ? 'Change' : 'Upload'}
        </label>
        <input
          id={id}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            void onFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        {field.value && (
          <button type="button" className="btn btn-ghost text-red-600" onClick={() => field.onChange('')}>
            <X className="size-4" />
            Remove
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
