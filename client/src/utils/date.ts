export interface DueDateInfo {
  text: string;
  variant: 'overdue' | 'today' | 'upcoming';
}

export function formatDueDate(dateStr: string | null | undefined): DueDateInfo | null {
  if (!dateStr) return null;

  const due = new Date(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dueDay = new Date(due);
  dueDay.setHours(0, 0, 0, 0);

  const diffDays = Math.round((dueDay.getTime() - today.getTime()) / 86_400_000);

  if (diffDays < 0) return { text: 'Overdue', variant: 'overdue' };
  if (diffDays === 0) return { text: 'Due today', variant: 'today' };
  if (diffDays === 1) return { text: 'Tomorrow', variant: 'upcoming' };

  return {
    text: due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    variant: 'upcoming',
  };
}

export function toDateInputValue(dateStr: string | null | undefined): string {
  if (!dateStr) return '';
  return dateStr.slice(0, 10);
}
