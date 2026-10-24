import { useEffect, useRef, useState } from 'react';
import { cn } from './cn';

/** Click-to-open menu. items: [{ label, icon?, onClick, danger?, hidden? }] */
export function Dropdown({ trigger, items, align = 'right', className }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  return (
    <div className={cn('relative', className)} ref={ref}>
      <div onClick={() => setOpen((v) => !v)}>{trigger}</div>
      {open && (
        <div
          className={cn(
            'absolute z-40 mt-2 min-w-[12rem] animate-pop-in overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lift',
            align === 'right' ? 'right-0' : 'left-0',
          )}
          role="menu"
        >
          {items
            .filter((i) => !i.hidden)
            .map((item, idx) =>
              item.divider ? (
                <div key={`d${idx}`} className="my-1 border-t border-slate-100" />
              ) : (
                <button
                  key={item.label}
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    item.onClick?.();
                  }}
                  className={cn(
                    'flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm font-medium transition',
                    item.danger ? 'text-rose-600 hover:bg-rose-50' : 'text-slate-700 hover:bg-slate-50',
                  )}
                >
                  {item.icon && <item.icon className="h-4 w-4" />}
                  {item.label}
                </button>
              ),
            )}
        </div>
      )}
    </div>
  );
}
