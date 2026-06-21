import { useState, type MouseEvent } from 'react';
import type { Task } from '../types';
import { formatDueDate } from '../utils/date';

interface Props {
  task: Task;
  onToggle: (id: number) => Promise<void>;
  onEdit: (task: Task) => void;
  onDelete: (id: number) => Promise<void>;
}

export function TaskItem({ task, onToggle, onEdit, onDelete }: Props) {
  const [toggling, setToggling] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleToggle = async () => {
    setToggling(true);
    try { await onToggle(task.id); } finally { setToggling(false); }
  };

  const handleDelete = async (e: MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    setDeleting(true);
    try { await onDelete(task.id); } finally { setDeleting(false); }
  };

  const isInactive = task.status === 'inactive';
  const busy = toggling || deleting;
  const priority = task.priority ?? 'medium';
  const dueInfo = formatDueDate(task.dueDate);

  return (
    <li
      className={[
        'task-item',
        isInactive ? 'task-item--inactive' : '',
        deleting ? 'task-item--deleting' : '',
      ].filter(Boolean).join(' ')}
    >
      <button
        className={[
          'task-toggle',
          isInactive ? 'task-toggle--done' : '',
          toggling ? 'task-toggle--loading' : '',
        ].filter(Boolean).join(' ')}
        onClick={handleToggle}
        disabled={busy}
        aria-label={isInactive ? 'Mark as active' : 'Mark as inactive'}
      >
        {isInactive && (
          <svg viewBox="0 0 16 16" fill="currentColor" width="8" height="8" aria-hidden>
            <path d="M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z" />
          </svg>
        )}
      </button>

      <div
        className="task-item__body"
        onClick={() => onEdit(task)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onEdit(task)}
        aria-label={`Edit "${task.title}"`}
      >
        <span className="task-item__title">{task.title}</span>
        <div className="task-item__meta">
          <span
            className={`task-item__priority-dot task-item__priority-dot--${priority}`}
            title={`Priority: ${priority}`}
          />
          {dueInfo && (
            <span className={`task-item__due task-item__due--${dueInfo.variant}`}>
              {dueInfo.text}
            </span>
          )}
        </div>
      </div>

      <div className="task-item__actions">
        <button
          className="icon-btn icon-btn--delete"
          onClick={handleDelete}
          disabled={busy}
          aria-label={`Delete "${task.title}"`}
          title="Delete"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" width="13" height="13" aria-hidden>
            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
    </li>
  );
}
