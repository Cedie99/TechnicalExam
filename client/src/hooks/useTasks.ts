import { useState, useEffect, useCallback, useRef } from 'react';
import { tasksApi } from '../api/tasks';
import type { Task, FilterStatus, PriorityFilter, TaskStats } from '../types';

const DEFAULT_STATS: TaskStats = { total: 0, active: 0, inactive: 0, high: 0, medium: 0, low: 0 };

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<TaskStats>(DEFAULT_STATS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all');
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchAll = useCallback(async (q: string, f: FilterStatus, p: PriorityFilter) => {
    try {
      setLoading(true);
      setError(null);
      const [data, statsData] = await Promise.all([
        tasksApi.getAll(q, f, p),
        tasksApi.getStats(q),
      ]);
      setTasks(data ?? []);
      setStats(statsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => fetchAll(search, filter, priorityFilter), 300);
    return () => { if (debounceTimer.current) clearTimeout(debounceTimer.current); };
  }, [search, filter, priorityFilter, fetchAll]);

  const refresh = useCallback(
    () => fetchAll(search, filter, priorityFilter),
    [search, filter, priorityFilter, fetchAll]
  );

  const addTask = async (title: string, description: string, priority: string, dueDate: string | null) => {
    await tasksApi.create({ title, description: description || undefined, priority, dueDate });
    await refresh();
  };

  const editTask = async (
    id: number, title: string, description: string, priority: string, dueDate: string | null
  ) => {
    await tasksApi.update(id, { title, description, priority, dueDate });
    await refresh();
  };

  const toggleTask = async (id: number) => {
    await tasksApi.toggle(id);
    await refresh();
  };

  const removeTask = async (id: number) => {
    await tasksApi.delete(id);
    await refresh();
  };

  return {
    tasks, stats, loading, error,
    search, setSearch,
    filter, setFilter,
    priorityFilter, setPriorityFilter,
    addTask, editTask, toggleTask, removeTask,
  };
}
