"use client";

import { TaskList } from "./components/TaskList";
import { KanbanBoard } from "./components/KanbanBoard";
import { useTaskStore } from "./store/taskStore";
import { Button } from "@/components/ui/button";
import { LayoutList, LayoutGrid } from "lucide-react";

export default function TasksPage() {
  const viewMode = useTaskStore((state) => state.viewMode);
  const setViewMode = useTaskStore((state) => state.setViewMode);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-center sm:justify-end gap-2">
        <Button
          variant={viewMode === "list" ? "default" : "outline"}
          size="sm"
          onClick={() => setViewMode("list")}
          className="flex-1 sm:flex-initial"
        >
          <LayoutList className="h-4 w-4 sm:mr-2" />
          <span className="hidden sm:inline">Lista</span>
        </Button>
        <Button
          variant={viewMode === "kanban" ? "default" : "outline"}
          size="sm"
          onClick={() => setViewMode("kanban")}
          className="flex-1 sm:flex-initial"
        >
          <LayoutGrid className="h-4 w-4 sm:mr-2" />
          <span className="hidden sm:inline">Kanban</span>
        </Button>
      </div>

      {viewMode === "list" ? <TaskList /> : <KanbanBoard />}
    </div>
  );
}

