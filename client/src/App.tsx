import { useState, useCallback, type FormEvent, type KeyboardEvent } from 'react';
import { useTasks } from './hooks/useTasks';
import { useToast } from './context/ToastContext';
import { Sidebar } from './components/Sidebar';
import { TaskList } from './components/TaskList';
import { TaskForm } from './components/TaskForm';
import { Modal } from './components/Modal';
import { ProgressRing } from './components/ProgressRing';
import { Toaster } from './components/Toaster';
import type { Task, TaskPriority } from './types';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning.';
  if (h < 17) return 'Good afternoon.';
  return 'Good evening.';
}

function formatDate() {
  return new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

export default function App() {
  const {
    tasks, stats, loading, error,
    search, setSearch,
    filter, setFilter,
    priorityFilter, setPriorityFilter,
    addTask, editTask, toggleTask, removeTask,
  } = useTasks();

  const toast = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const [quickTitle, setQuickTitle] = useState('');
  const [quickDescription, setQuickDescription] = useState('');
  const [quickPriority, setQuickPriority] = useState<TaskPriority>('medium');
  const [quickDueDate, setQuickDueDate] = useState('');
  const [quickExpanded, setQuickExpanded] = useState(false);
  const [quickAdding, setQuickAdding] = useState(false);

  const resetQuickForm = () => {
    setQuickTitle('');
    setQuickDescription('');
    setQuickPriority('medium');
    setQuickDueDate('');
    setQuickExpanded(false);
  };

  const openEditModal = useCallback((task: Task) => { setEditingTask(task); setModalOpen(true); }, []);
  const closeModal = () => { setModalOpen(false); setEditingTask(null); };

  const handleFormSubmit = async (
    title: string, description: string, priority: string, dueDate: string | null
  ) => {
    if (editingTask) {
      await editTask(editingTask.id, title, description, priority, dueDate);
      toast.success('Task updated');
    } else {
      await addTask(title, description, priority, dueDate);
      toast.success('Task added');
    }
    closeModal();
  };

  const handleQuickAdd = async (e: FormEvent) => {
    e.preventDefault();
    const title = quickTitle.trim();
    if (!title) return;
    setQuickAdding(true);
    try {
      await addTask(title, quickDescription.trim(), quickPriority, quickDueDate || null);
      resetQuickForm();
      toast.success('Task added');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to add task');
    } finally {
      setQuickAdding(false);
    }
  };

  const handleQuickKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') resetQuickForm();
  };

  const handleToggle = useCallback(async (id: number) => {
    try { await toggleTask(id); }
    catch (err) { toast.error(err instanceof Error ? err.message : 'Failed to update task'); }
  }, [toggleTask, toast]);

  const handleDelete = useCallback(async (id: number) => {
    try {
      await removeTask(id);
      toast.success('Task deleted');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete task');
    }
  }, [removeTask, toast]);

  return (
    <div className="app">
      <Sidebar
        filter={filter}
        onFilterChange={setFilter}
        priorityFilter={priorityFilter}
        onPriorityChange={setPriorityFilter}
        stats={stats}
      />

      <main className="main">
        <div className="main-header">
          <div>
            <h1 className="main-header__greeting">{getGreeting()}</h1>
            <p className="main-header__date">{formatDate()}</p>
          </div>
          <ProgressRing completed={stats.inactive} total={stats.total} />
        </div>

        <div className="main-search">
          <svg className="main-search__icon" viewBox="0 0 16 16" fill="currentColor" width="14" height="14" aria-hidden>
            <path fillRule="evenodd" d="M6.5 1a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM0 6.5a6.5 6.5 0 1111.749 3.799l3.727 3.726a.75.75 0 11-1.061 1.06l-3.726-3.726A6.5 6.5 0 010 6.5z" clipRule="evenodd" />
          </svg>
          <input
            type="search"
            className="main-search__input"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search tasks"
          />
          {search && (
            <button className="main-search__clear" onClick={() => setSearch('')} aria-label="Clear search">✕</button>
          )}
        </div>

        {error && (
          <div className="alert alert--error" role="alert">{error}</div>
        )}

        <form
          className={`quick-add${quickExpanded ? ' quick-add--expanded' : ''}`}
          onSubmit={handleQuickAdd}
        >
          <div className="quick-add__top">
            <input
              className="quick-add__input"
              type="text"
              placeholder="Add a task..."
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              onFocus={() => setQuickExpanded(true)}
              onKeyDown={handleQuickKeyDown}
              disabled={quickAdding}
              aria-label="Quick add task"
            />
            {!quickExpanded && (
              <button
                type="submit"
                className="quick-add__btn"
                disabled={!quickTitle.trim() || quickAdding}
                aria-label="Add task"
              >
                +
              </button>
            )}
          </div>

          {quickExpanded && (
            <div className="quick-add__fields">
              <textarea
                className="quick-add__desc"
                placeholder="Description (optional)"
                value={quickDescription}
                onChange={(e) => setQuickDescription(e.target.value)}
                rows={2}
                disabled={quickAdding}
              />
              <div className="quick-add__row">
                <div className="quick-add__field">
                  <span className="quick-add__label">Priority</span>
                  <div className="quick-add__priority-group">
                    {(['low', 'medium', 'high'] as TaskPriority[]).map((p) => (
                      <button
                        key={p}
                        type="button"
                        className={`quick-add__priority-btn quick-add__priority-btn--${p}${quickPriority === p ? ' quick-add__priority-btn--active' : ''}`}
                        onClick={() => setQuickPriority(p)}
                      >
                        {p.charAt(0).toUpperCase() + p.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="quick-add__field">
                  <label htmlFor="quick-due-date" className="quick-add__label">Due Date</label>
                  <input
                    id="quick-due-date"
                    type="date"
                    className="quick-add__date"
                    value={quickDueDate}
                    onChange={(e) => setQuickDueDate(e.target.value)}
                    disabled={quickAdding}
                  />
                </div>
              </div>
              <div className="quick-add__actions">
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={resetQuickForm}
                  disabled={quickAdding}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn--primary btn--sm"
                  disabled={!quickTitle.trim() || quickAdding}
                >
                  {quickAdding ? 'Adding…' : 'Add Task'}
                </button>
              </div>
            </div>
          )}
        </form>

        <TaskList
          tasks={tasks}
          loading={loading}
          error={null}
          filter={filter}
          priorityFilter={priorityFilter}
          onToggle={handleToggle}
          onEdit={openEditModal}
          onDelete={handleDelete}
        />
      </main>

      <Modal open={modalOpen} onClose={closeModal}>
        <TaskForm
          task={editingTask ?? undefined}
          onSubmit={handleFormSubmit}
          onCancel={closeModal}
        />
      </Modal>

      <Toaster />
    </div>
  );
}
