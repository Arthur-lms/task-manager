import api from './api';
import { Task, TaskFilters, CreateTaskData } from '../types';

export interface TaskMeta {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface PaginatedTasks {
  data: Task[];
  meta: TaskMeta;
}

export type TaskQuery = TaskFilters & { page?: number; limit?: number };

export const taskService = {
  async getAll(query: TaskQuery = {}): Promise<PaginatedTasks> {
    // só envia o que tem valor (evita ?search=&status=)
    const params: Record<string, string | number> = {};
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== '') params[key] = value;
    });

    const { data } = await api.get<PaginatedTasks>('/tasks', { params });
    return data;
  },

  async create(taskData: CreateTaskData): Promise<Task> {
    const { data } = await api.post<Task>('/tasks', taskData);
    return data;
  },

  async update(id: string, taskData: Partial<Task>): Promise<Task> {
    const { data } = await api.put<Task>(`/tasks/${id}`, taskData);
    return data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/tasks/${id}`);
  },

  async getStats(): Promise<Record<string, number>> {
    const { data } = await api.get<{ stats: Record<string, number> }>(
      '/tasks/stats',
    );
    return data.stats;
  },
};
