import type { TaskStats } from '../types';

interface Props {
  stats: TaskStats;
  loading: boolean;
}

const CARDS = [
  { key: 'total' as const, label: 'Total Tasks', cls: 'stat-card--total' },
  { key: 'active' as const, label: 'Active', cls: 'stat-card--active' },
  { key: 'inactive' as const, label: 'Inactive', cls: 'stat-card--inactive' },
];

export function StatsBar({ stats, loading }: Props) {
  return (
    <div className="stats-bar">
      {CARDS.map(({ key, label, cls }) => (
        <div key={key} className={`stat-card ${cls}`}>
          <span className="stat-card__value">{loading ? '–' : stats[key]}</span>
          <span className="stat-card__label">{label}</span>
        </div>
      ))}
    </div>
  );
}
