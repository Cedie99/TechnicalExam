import type { Task, FilterStatus, PriorityFilter, TaskStats, ApiResponse } from '../types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const BASE_URL = ((import.meta as any).env?.VITE_API_URL as string | undefined) ?? '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (res.status === 204) return undefined as T;

  const json: ApiResponse<T> = await res.json();

  if (!res.ok || !json.success) {
    const detail = json.details ? ` (${json.details.join('; ')})` : '';
    throw new Error((json.error ?? `Request failed (${res.status})`) + detail);
  }

  return json.data as T;
}

export const tasksApi = {
  getAll(search: string, status: FilterStatus, priority: PriorityFilter = 'all'): Promise<Task[]> {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (status !== 'all') params.set('status', status);
    if (priority !== 'all') params.set('priority', priority);
    const qs = params.toString();
    return request<Task[]>(`/tasks${qs ? `?${qs}` : ''}`);
  },

  getStats(search?: string): Promise<TaskStats> {
    const qs = search ? `?search=${encodeURIComponent(search)}` : '';
    return request<TaskStats>(`/tasks/stats${qs}`);
  },

  create(data: { title: string; description?: string; priority: string; dueDate?: string | null }): Promise<Task> {
    return request<Task>('/tasks', { method: 'POST', body: JSON.stringify(data) });
  },

  update(
    id: number,
    data: { title?: string; description?: string; status?: string; priority?: string; dueDate?: string | null }
  ): Promise<Task> {
    return request<Task>(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  },

  toggle(id: number): Promise<Task> {
    return request<Task>(`/tasks/${id}/toggle`, { method: 'PATCH' });
  },

  delete(id: number): Promise<void> {
    return request<void>(`/tasks/${id}`, { method: 'DELETE' });
  },
};
