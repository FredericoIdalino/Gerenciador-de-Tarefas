"use client";

import { KanbanColumn } from "./KanbanColumn";
import { TaskForm } from "./TaskForm";
import { TaskFilters } from "./TaskFilters";
import { DeleteTaskDialog } from "./DeleteTaskDialog";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { trpc } from "@/lib/trpc/client";
import { useState } from "react";
import { toast } from "sonner";
import { useTaskStore } from "../store/taskStore";

type Task = {
  id: string;
  title: string;
  description: string | null;
  status: "todo" | "in_progress" | "done";
  priority: "low" | "medium" | "high" | null;
  dueDate: Date | null;
  createdAt: Date | null;
  updatedAt: Date | null;
};

const parseDate = (date: Date | string | null): Date | null => {
  if (!date) return null;
  return typeof date === "string" ? new Date(date) : date;
};

export function KanbanBoard() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<{ id: string; title: string } | null>(null);

  const utils = trpc.useUtils();
  const filters = useTaskStore((state) => state.filters);

  const filterParams = {
    ...(filters.status !== "all" && { status: filters.status }),
    ...(filters.priority !== "all" && { priority: filters.priority }),
    ...(filters.dateFrom && { dateFrom: filters.dateFrom }),
    ...(filters.dateTo && { dateTo: filters.dateTo }),
    sortBy: filters.sortBy,
    sortOrder: filters.sortOrder,
  };

  const { data: tasks, isLoading, error } = trpc.task.list.useQuery(filterParams);

  const tasksArray: Task[] = Array.isArray(tasks)
    ? tasks.map((task) => ({
        ...task,
        dueDate: parseDate(task.dueDate),
        createdAt: parseDate(task.createdAt),
        updatedAt: parseDate(task.updatedAt),
      }))
    : [];

  const createTask = trpc.task.create.useMutation({
    onSuccess: () => {
      toast.success("Task criada com sucesso!");
      utils.task.list.invalidate();
      setIsFormOpen(false);
    },
    onError: (error) => {
      toast.error(`Erro ao criar task: ${error.message}`);
    },
  });

  const updateTask = trpc.task.update.useMutation({
    onSuccess: () => {
      toast.success("Task atualizada com sucesso!");
      utils.task.list.invalidate();
      setIsFormOpen(false);
      setEditingTask(null);
    },
    onError: (error) => {
      toast.error(`Erro ao atualizar task: ${error.message}`);
    },
  });

  const deleteTask = trpc.task.delete.useMutation({
    onSuccess: () => {
      toast.success("Task deletada com sucesso!");
      utils.task.list.invalidate();
    },
    onError: (error) => {
      toast.error(`Erro ao deletar task: ${error.message}`);
    },
  });

  const updateStatus = trpc.task.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("Status atualizado!");
      utils.task.list.invalidate();
    },
    onError: (error) => {
      toast.error(`Erro ao atualizar status: ${error.message}`);
    },
  });

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setIsFormOpen(true);
  };

  const handleDelete = (id: string) => {
    const task = tasksArray.find((t) => t.id === id);
    setTaskToDelete({ id, title: task?.title || "" });
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (taskToDelete) {
      deleteTask.mutate({ id: taskToDelete.id });
      setDeleteDialogOpen(false);
      setTaskToDelete(null);
    }
  };

  const handleStatusChange = (id: string, status: Task["status"]) => {
    updateStatus.mutate({ id, status });
  };

  const handleFormSubmit = (data: {
    title: string;
    description?: string;
    status: "todo" | "in_progress" | "done";
    priority: "low" | "medium" | "high";
    dueDate?: string;
  }) => {
    if (!data.title?.trim()) {
      toast.error("Título é obrigatório");
      return;
    }

    const submitData = {
      title: data.title.trim(),
      status: data.status ?? "todo",
      priority: data.priority ?? "medium",
      ...(data.description?.trim() && { description: data.description.trim() }),
      ...(data.dueDate?.trim() && { dueDate: data.dueDate }),
    };

    if (editingTask) {
      updateTask.mutate({
        id: editingTask.id,
        data: submitData,
      });
    } else {
      createTask.mutate(submitData);
    }
  };

  if (isLoading) {
    return <div className="text-center py-8">Carregando tasks...</div>;
  }

  if (error) {
    return (
      <div className="text-center py-8 text-destructive">
        <p>Erro ao carregar tasks: {error.message}</p>
        <p className="text-sm text-muted-foreground mt-2">
          Verifique se o banco de dados está configurado corretamente.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-2xl font-bold">Kanban Board</h2>
        <Button
          onClick={() => {
            setEditingTask(null);
            setIsFormOpen(true);
          }}
          className="w-full sm:w-auto"
        >
          <Plus className="h-4 w-4 mr-2" />
          Nova Task
        </Button>
      </div>

      <TaskFilters />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
        <KanbanColumn
          status="todo"
          tasks={tasksArray}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onStatusChange={handleStatusChange}
        />
        <KanbanColumn
          status="in_progress"
          tasks={tasksArray}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onStatusChange={handleStatusChange}
        />
        <KanbanColumn
          status="done"
          tasks={tasksArray}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onStatusChange={handleStatusChange}
        />
      </div>

      <TaskForm
        open={isFormOpen}
        onOpenChange={(open) => {
          setIsFormOpen(open);
          if (!open) {
            setEditingTask(null);
          }
        }}
        onSubmit={handleFormSubmit}
        task={editingTask}
        isLoading={createTask.isPending || updateTask.isPending}
      />

      <DeleteTaskDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={confirmDelete}
        taskTitle={taskToDelete?.title}
      />
    </div>
  );
}

