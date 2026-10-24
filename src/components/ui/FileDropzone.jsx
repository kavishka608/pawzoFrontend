import { useEffect, useMemo, useRef, useState } from 'react';
import { UploadCloud, X, FileText } from 'lucide-react';
import { cn } from './cn';
import { formatBytes } from '@/utils/format';

/**
 * Multi-file picker with drag & drop, previews and client-side limits.
 * value: File[]; onChange(File[])
 */
export function FileDropzone({
  label,
  value = [],
  onChange,
  accept = 'image/jpeg,image/png,image/webp',
  maxFiles = 5,
  maxSizeMb = 5,
  multiple = true,
  error,
  hint,
  required,
}) {
  const inputRef = useRef(null);
  const [drag, setDrag] = useState(false);
  const [localError, setLocalError] = useState('');

  const previews = useMemo(
    () => value.map((f) => ({ file: f, url: f.type?.startsWith('image/') ? URL.createObjectURL(f) : null })),
    [value],
  );
  useEffect(() => () => previews.forEach((p) => p.url && URL.revokeObjectURL(p.url)), [previews]);

  const addFiles = (list) => {
    const incoming = Array.from(list || []);
    const tooBig = incoming.find((f) => f.size > maxSizeMb * 1024 * 1024);
    if (tooBig) {
      setLocalError(`"${tooBig.name}" is larger than ${maxSizeMb} MB.`);
      return;
    }
    const next = multiple ? [...value, ...incoming].slice(0, maxFiles) : incoming.slice(0, 1);
    if (multiple && value.length + incoming.length > maxFiles) setLocalError(`You can upload up to ${maxFiles} files.`);
    else setLocalError('');
    onChange(next);
  };

  const shownError = error || localError;

  return (
    <div className="space-y-1.5">
      {label && (
        <p className="text-sm font-medium text-slate-700">
          {label}
          {required && <span className="ml-0.5 text-rose-500">*</span>}
        </p>
      )}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          addFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && inputRef.current?.click()}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition',
          drag ? 'border-primary-400 bg-primary-50/60' : shownError ? 'border-rose-300 bg-rose-50/30' : 'border-slate-200 bg-slate-50/50 hover:border-primary-300 hover:bg-primary-50/30',
        )}
      >
        <UploadCloud className="mb-2 h-7 w-7 text-primary-500" />
        <p className="text-sm font-semibold text-slate-700">Click to upload or drag & drop</p>
        <p className="mt-0.5 text-xs text-slate-500">
          {hint || `Up to ${maxFiles} file${maxFiles > 1 ? 's' : ''}, ${maxSizeMb} MB each`}
        </p>
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept={accept}
          multiple={multiple}
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = '';
          }}
        />
      </div>
      {shownError && <p className="text-xs font-medium text-rose-600">{shownError}</p>}
      {previews.length > 0 && (
        <ul className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
          {previews.map((p, i) => (
            <li key={`${p.file.name}-${i}`} className="group relative overflow-hidden rounded-lg border border-slate-200 bg-white">
              {p.url ? (
                <img src={p.url} alt={p.file.name} className="aspect-square w-full object-cover" />
              ) : (
                <div className="flex aspect-square flex-col items-center justify-center gap-1 p-2 text-center">
                  <FileText className="h-6 w-6 text-slate-400" />
                  <span className="line-clamp-2 text-[10px] text-slate-500">{p.file.name}</span>
                  <span className="text-[10px] text-slate-400">{formatBytes(p.file.size)}</span>
                </div>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange(value.filter((_, idx) => idx !== i));
                }}
                className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-white/90 text-slate-600 shadow hover:text-rose-600"
                aria-label={`Remove ${p.file.name}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
