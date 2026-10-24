import { useRef } from 'react';
import { cn } from '@/components/ui/cn';

/** Six-box numeric code input with paste support. */
export function OtpInput({ value, onChange, error, length = 6 }) {
  const refs = useRef([]);
  const digits = value.padEnd(length, ' ').slice(0, length).split('');

  const setAt = (i, d) => {
    const arr = value.padEnd(length, ' ').split('');
    arr[i] = d;
    onChange(arr.join('').replace(/\s/g, ''));
  };

  return (
    <div>
      <div className="flex justify-between gap-2" onPaste={(e) => {
        const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
        if (text) {
          e.preventDefault();
          onChange(text);
          refs.current[Math.min(text.length, length - 1)]?.focus();
        }
      }}>
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => (refs.current[i] = el)}
            inputMode="numeric"
            maxLength={1}
            aria-label={`Digit ${i + 1}`}
            value={d.trim()}
            onChange={(e) => {
              const v = e.target.value.replace(/\D/g, '').slice(-1);
              setAt(i, v || ' ');
              if (v && i < length - 1) refs.current[i + 1]?.focus();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Backspace' && !d.trim() && i > 0) refs.current[i - 1]?.focus();
            }}
            className={cn(
              'h-14 w-full rounded-xl border bg-white text-center text-xl font-bold text-slate-900 shadow-sm focus:outline-none focus:ring-4',
              error ? 'border-rose-300 focus:ring-rose-500/15' : 'border-slate-200 focus:border-primary-500 focus:ring-primary-500/15',
            )}
          />
        ))}
      </div>
      {error && <p className="mt-2 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}
