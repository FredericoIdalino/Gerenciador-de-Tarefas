import { create } from "zustand";

export type TaskStatus = "todo" | "in_progress" | "done";
export type TaskPriority = "low" | "medium" | "high";
export type SortBy = "createdAt" | "dueDate" | "priority" | "title";
export type SortOrder = "asc" | "desc";

interface TaskFilters {
  status: TaskStatus | "all";
  priority: TaskPriority | "all";
  dateFrom: string | null;
  dateTo: string | null;
  sortBy: SortBy;
  sortOrder: SortOrder;
}

interface TaskStore {
  filters: TaskFilters;
  setStatus: (status: TaskStatus | "all") => void;
  setPriority: (priority: TaskPriority | "all") => void;
  setDateFrom: (date: string | null) => void;
  setDateTo: (date: string | null) => void;
  setSortBy: (sortBy: SortBy) => void;
  setSortOrder: (sortOrder: SortOrder) => void;
  resetFilters: () => void;
  viewMode: "list" | "kanban";
  setViewMode: (mode: "list" | "kanban") => void;
}

const defaultFilters: TaskFilters = {
  status: "all",
  priority: "all",
  dateFrom: null,
  dateTo: null,
  sortBy: "createdAt",
  sortOrder: "desc",
};

export const useTaskStore = create<TaskStore>((set) => ({
  filters: defaultFilters,
  viewMode: "list",
  setStatus: (status) =>
    set((state) => ({
      filters: { ...state.filters, status },
    })),
  setPriority: (priority) =>
    set((state) => ({
      filters: { ...state.filters, priority },
    })),
  setDateFrom: (dateFrom) =>
    set((state) => ({
      filters: { ...state.filters, dateFrom },
    })),
  setDateTo: (dateTo) =>
    set((state) => ({
      filters: { ...state.filters, dateTo },
    })),
  setSortBy: (sortBy) =>
    set((state) => ({
      filters: { ...state.filters, sortBy },
    })),
  setSortOrder: (sortOrder) =>
    set((state) => ({
      filters: { ...state.filters, sortOrder },
    })),
  resetFilters: () =>
    set({
      filters: defaultFilters,
    }),
  setViewMode: (viewMode) => set({ viewMode }),
}));

