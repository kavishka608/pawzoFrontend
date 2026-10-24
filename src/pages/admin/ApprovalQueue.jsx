import { Segmented } from '@/components/ui';

/** Small "pending / approved / rejected / all" switcher with optional counts. */
export function ApprovalTabs({ value, onChange, stats, options = ['pending', 'approved', 'rejected', 'all'] }) {
  return (
    <Segmented
      value={value}
      onChange={onChange}
      options={options.map((o) => ({
        value: o,
        label: `${o[0].toUpperCase()}${o.slice(1)}${stats && stats[o === 'all' ? 'total' : o] !== undefined ? ` (${stats[o === 'all' ? 'total' : o]})` : ''}`,
      }))}
    />
  );
}
