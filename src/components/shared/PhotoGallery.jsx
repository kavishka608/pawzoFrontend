import { useState } from 'react';
import { ImageOff, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/components/ui/cn';

/**
 * Main image + thumbnail strip. photos: [{ id, url }]. If `onDelete` is
 * provided each thumbnail gets a delete button.
 */
export function PhotoGallery({ photos = [], onDelete, deleting, className, aspect = 'aspect-[4/3]' }) {
  const [index, setIndex] = useState(0);
  const current = photos[Math.min(index, photos.length - 1)];

  if (!photos.length) {
    return (
      <div className={cn('grid place-items-center rounded-2xl bg-slate-100 text-slate-400', aspect, className)}>
        <div className="flex flex-col items-center gap-2 text-sm">
          <ImageOff className="h-8 w-8" /> No photos yet
        </div>
      </div>
    );
  }

  return (
    <div className={cn('space-y-3', className)}>
      <div className={cn('group relative overflow-hidden rounded-2xl bg-slate-100', aspect)}>
        <img src={current?.url} alt="" className="h-full w-full object-cover" />
        {photos.length > 1 && (
          <>
            <button
              onClick={() => setIndex((i) => (i - 1 + photos.length) % photos.length)}
              className="absolute left-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-slate-700 opacity-0 shadow transition group-hover:opacity-100"
              aria-label="Previous photo"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => setIndex((i) => (i + 1) % photos.length)}
              className="absolute right-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-slate-700 opacity-0 shadow transition group-hover:opacity-100"
              aria-label="Next photo"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>
      {photos.length > 1 || onDelete ? (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {photos.map((p, i) => (
            <div key={p.id ?? i} className="relative shrink-0">
              <button
                onClick={() => setIndex(i)}
                className={cn('h-16 w-16 overflow-hidden rounded-lg ring-2 transition', i === index ? 'ring-primary-500' : 'ring-transparent opacity-80 hover:opacity-100')}
              >
                <img src={p.url} alt="" className="h-full w-full object-cover" />
              </button>
              {onDelete && (
                <button
                  onClick={() => onDelete(p)}
                  disabled={deleting}
                  className="absolute -right-1.5 -top-1.5 grid h-6 w-6 place-items-center rounded-full bg-white text-rose-600 shadow ring-1 ring-slate-200 hover:bg-rose-50"
                  aria-label="Delete photo"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
