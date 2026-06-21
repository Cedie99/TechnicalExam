import type { FilterStatus, PriorityFilter, TaskStats } from '../types';

interface Props {
  filter: FilterStatus;
  onFilterChange: (f: FilterStatus) => void;
  priorityFilter: PriorityFilter;
  onPriorityChange: (p: PriorityFilter) => void;
  stats: TaskStats;
}

const STATUS_ITEMS: { label: string; value: FilterStatus; countKey: keyof TaskStats }[] = [
  { label: 'All Tasks', value: 'all', countKey: 'total' },
  { label: 'Active', value: 'active', countKey: 'active' },
  { label: 'Inactive', value: 'inactive', countKey: 'inactive' },
];

const PRIORITY_ITEMS: { label: string; value: PriorityFilter; color: string; countKey: keyof TaskStats }[] = [
  { label: 'High', value: 'high', color: '#c26447', countKey: 'high' },
  { label: 'Medium', value: 'medium', color: '#c8a84b', countKey: 'medium' },
  { label: 'Low', value: 'low', color: '#5c8a72', countKey: 'low' },
];

export function Sidebar({
  filter, onFilterChange, priorityFilter, onPriorityChange, stats,
}: Props) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="sidebar-brand__gem" aria-hidden="true">◆</span>
        <span className="sidebar-brand__name">Task Manager</span>
      </div>

      <nav className="sidebar-nav" aria-label="Filter by status">
        {STATUS_ITEMS.map(({ label, value, countKey }) => {
          const active = filter === value && priorityFilter === 'all';
          return (
            <button
              key={value}
              className={`sidebar-item${active ? ' sidebar-item--active' : ''}`}
              onClick={() => { onFilterChange(value); onPriorityChange('all'); }}
              aria-pressed={active}
            >
              <span className={`sidebar-item__indicator${value !== 'all' ? ` sidebar-item__indicator--${value}` : ''}`} />
              <span className="sidebar-item__label">{label}</span>
              <span className="sidebar-item__count">{stats[countKey]}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-section">
        <p className="sidebar-section__title">PRIORITY</p>
        {PRIORITY_ITEMS.map(({ label, value, color, countKey }) => {
          const active = priorityFilter === value;
          return (
            <button
              key={value}
              className={`sidebar-item${active ? ' sidebar-item--active' : ''}`}
              onClick={() => { onPriorityChange(active ? 'all' : value); onFilterChange('all'); }}
              aria-pressed={active}
            >
              <span className="sidebar-item__dot" style={{ background: color }} />
              <span className="sidebar-item__label">{label}</span>
              <span className="sidebar-item__count">{stats[countKey]}</span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
