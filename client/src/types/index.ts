export type TaskStatus = 'active' | 'inactive';
export type FilterStatus = 'all' | TaskStatus;
export type TaskPriority = 'low' | 'medium' | 'high';
export type PriorityFilter = 'all' | TaskPriority;

export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TaskStats {
  total: number;
  active: number;
  inactive: number;
  high: number;
  medium: number;
  low: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  details?: string[];
}
