"use client";

import { TaskCard } from "./TaskCard";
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

export function TaskList() {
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
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="h-8 w-32 bg-muted animate-pulse rounded" />
          <div className="h-10 w-32 bg-muted animate-pulse rounded" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12 space-y-4">
        <div className="text-destructive text-lg font-semibold">
          Erro ao carregar tasks
        </div>
        <p className="text-muted-foreground">{error.message}</p>
        <p className="text-sm text-muted-foreground">
          Verifique se o banco de dados está configurado corretamente.
        </p>
        <Button
          variant="outline"
          onClick={() => window.location.reload()}
        >
          Tentar novamente
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Tasks</h2>
          {tasksArray.length > 0 && (
            <p className="text-sm text-muted-foreground mt-1">
              {tasksArray.length} {tasksArray.length === 1 ? "task" : "tasks"}
            </p>
          )}
        </div>
        <Button 
          onClick={() => {
            setEditingTask(null);
            setIsFormOpen(true);
          }}
          className="shadow-sm hover:shadow-md transition-shadow w-full sm:w-auto"
        >
          <Plus className="h-4 w-4 mr-2" />
          Nova Task
        </Button>
      </div>

      <TaskFilters />

      {tasksArray.length === 0 ? (
        <div className="text-center py-12 space-y-4">
          <div className="text-6xl mb-4">📝</div>
          <h3 className="text-lg font-semibold text-muted-foreground">
            Nenhuma task encontrada
          </h3>
          <p className="text-sm text-muted-foreground">
            Crie sua primeira task para começar a organizar suas tarefas!
          </p>
          <Button
            onClick={() => {
              setEditingTask(null);
              setIsFormOpen(true);
            }}
            className="mt-4"
          >
            <Plus className="h-4 w-4 mr-2" />
            Criar Primeira Task
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {tasksArray.map((task, index) => (
            <div
              key={task.id}
              className="animate-in fade-in slide-in-from-bottom-4"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <TaskCard
                task={task}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onStatusChange={handleStatusChange}
              />
            </div>
          ))}
        </div>
      )}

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

