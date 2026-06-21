import { useState, useEffect, type FormEvent } from 'react';
import type { Task, TaskPriority } from '../types';
import { toDateInputValue } from '../utils/date';

interface Props {
  task?: Task;
  onSubmit: (title: string, description: string, priority: string, dueDate: string | null) => Promise<void>;
  onCancel: () => void;
}

const PRIORITIES: { value: TaskPriority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

export function TaskForm({ task, onSubmit, onCancel }: Props) {
  const [title, setTitle] = useState(task?.title ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [priority, setPriority] = useState<TaskPriority>((task?.priority as TaskPriority) ?? 'medium');
  const [dueDate, setDueDate] = useState(toDateInputValue(task?.dueDate));
  const [submitting, setSubmitting] = useState(false);
  const [titleError, setTitleError] = useState('');
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    setTitle(task?.title ?? '');
    setDescription(task?.description ?? '');
    setPriority((task?.priority as TaskPriority) ?? 'medium');
    setDueDate(toDateInputValue(task?.dueDate));
    setTitleError('');
    setSubmitError('');
  }, [task]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) { setTitleError('Title is required'); return; }

    setSubmitting(true);
    setSubmitError('');
    try {
      await onSubmit(trimmed, description.trim(), priority, dueDate || null);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <h2 className="task-form__title">{task ? 'Edit Task' : 'New Task'}</h2>

      <div className="form-group">
        <label htmlFor="task-title" className="form-label">
          Title <span className="form-required" aria-hidden="true">*</span>
        </label>
        <input
          id="task-title"
          type="text"
          className={`form-input${titleError ? ' form-input--error' : ''}`}
          value={title}
          onChange={(e) => { setTitle(e.target.value); if (titleError) setTitleError(''); }}
          placeholder="What needs to be done?"
          maxLength={255}
          autoFocus
        />
        {titleError && <span className="form-error" role="alert">{titleError}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="task-description" className="form-label">
          Description <span className="form-optional">(optional)</span>
        </label>
        <textarea
          id="task-description"
          className="form-textarea"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Add more details..."
          rows={3}
          maxLength={1000}
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <span className="form-label" id="priority-label">Priority</span>
          <div className="priority-control" role="group" aria-labelledby="priority-label">
            {PRIORITIES.map(({ value, label }) => (
              <label
                key={value}
                className={`priority-btn priority-btn--${value}${priority === value ? ' priority-btn--active' : ''}`}
              >
                <input
                  type="radio"
                  name="priority"
                  value={value}
                  checked={priority === value}
                  onChange={() => setPriority(value)}
                  className="sr-only"
                />
                {label}
              </label>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="task-due-date" className="form-label">
            Due Date <span className="form-optional">(optional)</span>
          </label>
          <input
            id="task-due-date"
            type="date"
            className="form-input"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </div>
      </div>

      {submitError && (
        <p className="form-submit-error" role="alert">{submitError}</p>
      )}

      <div className="form-actions">
        <button type="button" className="btn btn--secondary" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting ? 'Saving...' : task ? 'Save Changes' : 'Add Task'}
        </button>
      </div>
    </form>
  );
}
