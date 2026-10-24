import { Link } from 'react-router-dom';
import { ImageOff, MapPin } from 'lucide-react';
import { cn } from '@/components/ui/cn';

/** Generic image card used by every browse grid. */
export function ListingCard({ to, image, title, subtitle, badges, meta, footer, location, className }) {
  const Comp = to ? Link : 'div';
  return (
    <Comp
      to={to}
      className={cn(
        'group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft transition',
        to && 'hover:-translate-y-0.5 hover:shadow-lift',
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        {image ? (
          <img src={image} alt="" loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]" />
        ) : (
          <div className="grid h-full place-items-center text-slate-300">
            <ImageOff className="h-9 w-9" />
          </div>
        )}
        {badges && <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">{badges}</div>}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <h3 className="line-clamp-1 text-[15px] font-semibold text-slate-900">{title}</h3>
        {subtitle && <p className="line-clamp-2 text-sm text-slate-500">{subtitle}</p>}
        {location && (
          <p className="flex items-center gap-1 text-xs text-slate-500">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{location}</span>
          </p>
        )}
        {meta && <div className="mt-auto pt-2">{meta}</div>}
      </div>
      {footer && <div className="border-t border-slate-100 px-4 py-3">{footer}</div>}
    </Comp>
  );
}
