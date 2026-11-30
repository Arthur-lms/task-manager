import { useState, useEffect, useCallback, useRef } from 'react';
import { Task, TaskFilters, CreateTaskData } from '../types';
import { taskService, type TaskMeta } from '../services/tasks';

const PAGE_SIZE = 10;
const SEARCH_DEBOUNCE_MS = 350;
const EMPTY_STATS: Record<string, number> = {
  total: 0,
  TODO: 0,
  IN_PROGRESS: 0,
  DONE: 0,
};

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [meta, setMeta] = useState<TaskMeta>({
    total: 0,
    page: 1,
    limit: PAGE_SIZE,
    pages: 1,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<Record<string, number>>(EMPTY_STATS);
  const [page, setPage] = useState(1);

  // `filters` muda a cada tecla; `appliedFilters` só depois de uma pausa na digitação
  const [filters, setFiltersState] = useState<TaskFilters>({});
  const [appliedFilters, setAppliedFilters] = useState(filters);

  useEffect(() => {
    const id = setTimeout(() => setAppliedFilters(filters), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(id);
  }, [filters]);

  const setFilters = useCallback((next: TaskFilters) => {
    setFiltersState(next);
    setPage(1); // filtro novo sempre volta para a primeira página
  }, []);

  // descarta respostas antigas que chegam atrasadas
  const requestId = useRef(0);

  const fetchTasks = useCallback(async () => {
    const id = ++requestId.current;
    setLoading(true);
    try {
      const [list, counts] = await Promise.all([
        taskService.getAll({ ...appliedFilters, page, limit: PAGE_SIZE }),
        taskService.getStats(),
      ]);
      if (id !== requestId.current) return;

      // apagou o último item da última página: volta uma página
      if (list.data.length === 0 && page > 1) {
        setPage(Math.min(page - 1, Math.max(1, list.meta.pages)));
        return;
      }

      setTasks(list.data);
      setMeta(list.meta);
      setStats({
        ...EMPTY_STATS,
        ...counts,
        total: Object.values(counts).reduce((sum, n) => sum + n, 0),
      });
      setError(null);
    } catch {
      if (id === requestId.current) setError('Erro ao carregar tarefas');
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [appliedFilters, page]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const createTask = async (data: CreateTaskData) => {
    const newTask = await taskService.create(data);
    if (page !== 1) setPage(1);
    else await fetchTasks();
    return newTask;
  };

  const updateTask = async (id: string, data: Partial<Task>) => {
    const updated = await taskService.update(id, data);
    await fetchTasks();
    return updated;
  };

  const deleteTask = async (id: string) => {
    await taskService.delete(id);
    await fetchTasks();
  };

  return {
    tasks,
    meta,
    page,
    setPage,
    loading,
    error,
    filters,
    setFilters,
    stats,
    createTask,
    updateTask,
    deleteTask,
    refresh: fetchTasks,
  };
}
