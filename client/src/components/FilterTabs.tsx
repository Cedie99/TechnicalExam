import type { FilterStatus, TaskStats } from '../types';

const TABS: { label: string; value: FilterStatus }[] = [
  { label: 'All', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' },
];

interface Props {
  active: FilterStatus;
  onChange: (value: FilterStatus) => void;
  stats: TaskStats;
}

export function FilterTabs({ active, onChange, stats }: Props) {
  const counts: Record<FilterStatus, number> = {
    all: stats.total,
    active: stats.active,
    inactive: stats.inactive,
  };

  return (
    <div className="filter-tabs" role="tablist" aria-label="Filter tasks by status">
      {TABS.map(({ label, value }) => (
        <button
          key={value}
          role="tab"
          aria-selected={active === value}
          className={`filter-tab${active === value ? ' filter-tab--active' : ''}`}
          onClick={() => onChange(value)}
        >
          {label}
          <span className="tab-count">{counts[value]}</span>
        </button>
      ))}
    </div>
  );
}
