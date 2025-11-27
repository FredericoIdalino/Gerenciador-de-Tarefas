"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Trash2, Calendar, AlertCircle } from "lucide-react";
import { isToday, differenceInDays } from "date-fns";
import Link from "next/link";
import { formatDate, isPastDate } from "@/_shared/util/task-helpers";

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

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: Task["status"]) => void;
}

const priorityColors = {
  low: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300 border-blue-200 dark:border-blue-800",
  medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800",
  high: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300 border-red-200 dark:border-red-800",
};

const statusLabels = {
  todo: "A fazer",
  in_progress: "Em progresso",
  done: "Concluído",
};

const statusColors = {
  todo: "border-gray-200 dark:border-gray-800",
  in_progress: "border-blue-200 dark:border-blue-800",
  done: "border-green-200 dark:border-green-800 opacity-75",
};

export function TaskCard({ task, onEdit, onDelete, onStatusChange }: TaskCardProps) {
  const priorityColor = task.priority
    ? priorityColors[task.priority]
    : "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300 border-gray-200 dark:border-gray-800";

  const isOverdue = task.dueDate && task.status !== "done" && isPastDate(task.dueDate);
  const isDueToday = task.dueDate && !isOverdue && isToday(new Date(task.dueDate));
  const daysUntilDue = task.dueDate && !isOverdue && !isDueToday
    ? differenceInDays(new Date(task.dueDate), new Date())
    : null;

  const getDueDateColor = () => {
    if (isOverdue) return "text-red-600 dark:text-red-400 font-semibold";
    if (isDueToday) return "text-orange-600 dark:text-orange-400 font-semibold";
    if (daysUntilDue !== null && daysUntilDue <= 3) return "text-yellow-600 dark:text-yellow-400";
    return "text-muted-foreground";
  };

  return (
    <Card className={`hover:shadow-xl transition-all duration-200 border-2 shadow-lg ${
      task.status === "done" ? statusColors.done : statusColors[task.status]
    } ${task.status === "done" ? "opacity-90" : ""} bg-white dark:bg-gray-900`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-lg mb-2 line-clamp-2">
              <Link
                href={`/dashboard/tasks/${task.id}`}
                className="hover:underline focus:outline-none focus:ring-2 focus:ring-primary rounded"
                aria-label={`Ver detalhes da task: ${task.title}`}
              >
                {task.title}
              </Link>
            </CardTitle>
            {task.description && (
              <p className="text-sm text-muted-foreground line-clamp-2">
                {task.description}
              </p>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge
              variant="outline"
              className={`${priorityColor} border font-medium`}
            >
              {task.priority === "high"
                ? "Alta"
                : task.priority === "medium"
                ? "Média"
                : "Baixa"}
            </Badge>
            <Badge 
              variant="outline" 
              className={`${task.status === "done" ? "bg-green-50 dark:bg-green-950" : ""}`}
            >
              {statusLabels[task.status]}
            </Badge>
            {task.dueDate && (
              <div className={`flex items-center gap-1 text-xs ${getDueDateColor()}`}>
                {isOverdue && <AlertCircle className="h-3 w-3" />}
                <Calendar className="h-3 w-3" />
                <span>
                  {formatDate(task.dueDate)}
                  {isOverdue && " (Vencida)"}
                  {isDueToday && " (Hoje)"}
                  {daysUntilDue !== null && daysUntilDue > 0 && daysUntilDue <= 3 && ` (${daysUntilDue}d)`}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <select
              value={task.status}
              onChange={(e) =>
                onStatusChange(task.id, e.target.value as Task["status"])
              }
              className="flex h-9 flex-1 min-w-0 rounded-md border border-input bg-background px-2 sm:px-3 py-1 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
              aria-label="Alterar status da task"
            >
              <option value="todo">A fazer</option>
              <option value="in_progress">Em progresso</option>
              <option value="done">Concluído</option>
            </select>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onEdit(task)}
              className="hover:bg-primary/10 transition-colors flex-shrink-0"
              aria-label="Editar task"
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onDelete(task.id)}
              className="hover:bg-destructive/10 transition-colors flex-shrink-0"
              aria-label="Deletar task"
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

