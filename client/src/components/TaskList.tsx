import type { Task, FilterStatus, PriorityFilter } from '../types';
import { TaskItem } from './TaskItem';

interface Props {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  filter: FilterStatus;
  priorityFilter: PriorityFilter;
  onToggle: (id: number) => Promise<void>;
  onEdit: (task: Task) => void;
  onDelete: (id: number) => Promise<void>;
}

export function TaskList({ tasks, loading, error, filter, priorityFilter, onToggle, onEdit, onDelete }: Props) {
  if (loading) {
    return (
      <div className="list-state">
        <span className="spinner" role="status" aria-label="Loading tasks" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="list-state list-state--error" role="alert">
        <p>{error}</p>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="list-state">
        <p>No tasks</p>
        <span>Add one above or adjust your filters</span>
      </div>
    );
  }

  if (filter === 'all' && priorityFilter === 'all') {
    const active = tasks.filter(t => t.status === 'active');
    const inactive = tasks.filter(t => t.status === 'inactive');
    return (
      <>
        {active.length > 0 && (
          <div className="task-group">
            <p className="task-group__label">ACTIVE</p>
            <ul className="task-list" aria-label="Active tasks">
              {active.map(task => (
                <TaskItem key={task.id} task={task} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} />
              ))}
            </ul>
          </div>
        )}
        {inactive.length > 0 && (
          <div className="task-group">
            <p className="task-group__label">INACTIVE</p>
            <ul className="task-list" aria-label="Inactive tasks">
              {inactive.map(task => (
                <TaskItem key={task.id} task={task} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} />
              ))}
            </ul>
          </div>
        )}
      </>
    );
  }

  return (
    <ul className="task-list" aria-label="Task list">
      {tasks.map(task => (
        <TaskItem key={task.id} task={task} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </ul>
  );
}
