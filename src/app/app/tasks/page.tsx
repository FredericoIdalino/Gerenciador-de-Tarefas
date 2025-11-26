"use client";

import { TaskList } from "@/features/TaskManager/components/TaskList";
import { KanbanBoard } from "@/features/TaskManager/components/KanbanBoard";
import { useTaskStore } from "@/features/TaskManager/store/taskStore";
import { Button } from "@/components/ui/button";
import { LayoutList, LayoutGrid } from "lucide-react";

export default function TasksPage() {
  const viewMode = useTaskStore((state) => state.viewMode);
  const setViewMode = useTaskStore((state) => state.setViewMode);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end gap-2">
        <Button
          variant={viewMode === "list" ? "default" : "outline"}
          size="sm"
          onClick={() => setViewMode("list")}
        >
          <LayoutList className="h-4 w-4 mr-2" />
          Lista
        </Button>
        <Button
          variant={viewMode === "kanban" ? "default" : "outline"}
          size="sm"
          onClick={() => setViewMode("kanban")}
        >
          <LayoutGrid className="h-4 w-4 mr-2" />
          Kanban
        </Button>
      </div>

      {viewMode === "list" ? <TaskList /> : <KanbanBoard />}
    </div>
  );
}

