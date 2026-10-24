import { Star } from 'lucide-react';
import { cn } from './cn';

export function StarRating({ value = 0, onChange, size = 'md', className }) {
  const s = size === 'sm' ? 'h-3.5 w-3.5' : size === 'lg' ? 'h-7 w-7' : 'h-5 w-5';
  return (
    <div className={cn('inline-flex items-center gap-0.5', className)} role={onChange ? 'radiogroup' : undefined}>
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = n <= Math.round(value);
        const Comp = onChange ? 'button' : 'span';
        return (
          <Comp
            key={n}
            type={onChange ? 'button' : undefined}
            onClick={onChange ? () => onChange(n) : undefined}
            aria-label={onChange ? `${n} star${n > 1 ? 's' : ''}` : undefined}
            className={cn(onChange && 'transition hover:scale-110')}
          >
            <Star className={cn(s, filled ? 'fill-amber-400 text-amber-400' : 'fill-slate-100 text-slate-300')} />
          </Comp>
        );
      })}
    </div>
  );
}
