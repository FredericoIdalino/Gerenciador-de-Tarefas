"use client";

import { TaskCard } from "./TaskCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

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

interface KanbanColumnProps {
  status: "todo" | "in_progress" | "done";
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: Task["status"]) => void;
}

const statusConfig = {
  todo: {
    label: "A fazer",
    color: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
  },
  in_progress: {
    label: "Em progresso",
    color: "bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-200",
  },
  done: {
    label: "Concluído",
    color: "bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-200",
  },
};

export function KanbanColumn({
  status,
  tasks,
  onEdit,
  onDelete,
  onStatusChange,
}: KanbanColumnProps) {
  const config = statusConfig[status];
  const filteredTasks = tasks.filter((task) => task.status === status);

  return (
    <div className="flex flex-col h-full min-h-[400px] sm:min-h-[500px]">
      <Card className="flex-1 flex flex-col shadow-lg border-2">
        <CardHeader className="pb-3 px-3 sm:px-6">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base sm:text-lg font-semibold">
              {config.label}
            </CardTitle>
            <Badge className={config.color}>
              {filteredTasks.length}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto space-y-3 sm:space-y-4 px-3 sm:px-6">
          {filteredTasks.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              Nenhuma task nesta coluna
            </div>
          ) : (
            filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={onEdit}
                onDelete={onDelete}
                onStatusChange={onStatusChange}
              />
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

