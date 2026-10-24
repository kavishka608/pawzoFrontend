import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Select, Input, Button } from '@/components/ui';
import { useDebounce } from '@/hooks/useApi';

/**
 * Search box + select/text filters.
 * filters: [{ name, label, type: 'select'|'text'|'number', options }]
 */
export function FilterBar({ values, onChange, searchKey = 'q', searchPlaceholder = 'Search…', filters = [], onReset, extra }) {
  const [search, setSearch] = useState(values[searchKey] || '');
  const debounced = useDebounce(search);
  const [showMore, setShowMore] = useState(false);

  useEffect(() => {
    if ((values[searchKey] || '') !== debounced) onChange({ [searchKey]: debounced });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const active = filters.some((f) => values[f.name]) || values[searchKey];

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        {searchKey && (
          <Input
            icon={Search}
            placeholder={searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1"
            aria-label="Search"
          />
        )}
        <div className="flex gap-2">
          {filters.length > 0 && (
            <Button variant="secondary" icon={SlidersHorizontal} onClick={() => setShowMore((v) => !v)} className="sm:hidden">
              Filters
            </Button>
          )}
          {extra}
          {active && onReset && (
            <Button
              variant="ghost"
              icon={X}
              onClick={() => {
                setSearch('');
                onReset();
              }}
            >
              Clear
            </Button>
          )}
        </div>
      </div>
      {filters.length > 0 && (
        <div className={`${showMore ? 'grid' : 'hidden'} gap-2 sm:grid sm:grid-cols-2 lg:grid-cols-4`}>
          {filters.map((f) =>
            f.type === 'select' ? (
              <Select
                key={f.name}
                aria-label={f.label}
                options={f.options}
                placeholder={`${f.label}: any`}
                value={values[f.name] || ''}
                onChange={(e) => onChange({ [f.name]: e.target.value })}
              />
            ) : (
              <DebouncedInput key={f.name} f={f} value={values[f.name] || ''} onChange={(v) => onChange({ [f.name]: v })} />
            ),
          )}
        </div>
      )}
    </div>
  );
}

function DebouncedInput({ f, value, onChange }) {
  const [v, setV] = useState(value);
  const d = useDebounce(v);
  useEffect(() => {
    if (d !== value) onChange(d);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d]);
  useEffect(() => setV(value), [value]);
  return <Input type={f.type || 'text'} placeholder={f.label} aria-label={f.label} value={v} onChange={(e) => setV(e.target.value)} min={f.min} />;
}
