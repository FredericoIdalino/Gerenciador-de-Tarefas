"use client";

import { useTaskStore } from "../store/taskStore";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

export function TaskFilters() {
  const {
    filters,
    setStatus,
    setPriority,
    setDateFrom,
    setDateTo,
    setSortBy,
    setSortOrder,
    resetFilters,
  } = useTaskStore();

  const hasActiveFilters =
    filters.status !== "all" ||
    filters.priority !== "all" ||
    filters.dateFrom !== null ||
    filters.dateTo !== null;

  return (
    <div className="space-y-4 p-4 border rounded-lg bg-card">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Filtros e Ordenação</h3>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={resetFilters}
            className="text-muted-foreground"
          >
            <X className="h-4 w-4 mr-1" />
            Limpar filtros
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Filtro por Status */}
        <div className="space-y-2">
          <Label htmlFor="status-filter">Status</Label>
          <Select
            value={filters.status}
            onValueChange={(value) => setStatus(value as typeof filters.status)}
          >
            <SelectTrigger id="status-filter">
              <SelectValue placeholder="Todos os status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="todo">A fazer</SelectItem>
              <SelectItem value="in_progress">Em progresso</SelectItem>
              <SelectItem value="done">Concluído</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Filtro por Prioridade */}
        <div className="space-y-2">
          <Label htmlFor="priority-filter">Prioridade</Label>
          <Select
            value={filters.priority}
            onValueChange={(value) => setPriority(value as typeof filters.priority)}
          >
            <SelectTrigger id="priority-filter">
              <SelectValue placeholder="Todas as prioridades" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              <SelectItem value="low">Baixa</SelectItem>
              <SelectItem value="medium">Média</SelectItem>
              <SelectItem value="high">Alta</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Filtro por Data - De */}
        <div className="space-y-2">
          <Label htmlFor="date-from">Data de</Label>
          <Input
            id="date-from"
            type="date"
            value={filters.dateFrom || ""}
            onChange={(e) => setDateFrom(e.target.value || null)}
          />
        </div>

        {/* Filtro por Data - Até */}
        <div className="space-y-2">
          <Label htmlFor="date-to">Data até</Label>
          <Input
            id="date-to"
            type="date"
            value={filters.dateTo || ""}
            onChange={(e) => setDateTo(e.target.value || null)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Ordenação por */}
        <div className="space-y-2">
          <Label htmlFor="sort-by">Ordenar por</Label>
          <Select
            value={filters.sortBy}
            onValueChange={(value) => setSortBy(value as typeof filters.sortBy)}
          >
            <SelectTrigger id="sort-by">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="createdAt">Data de criação</SelectItem>
              <SelectItem value="dueDate">Data de vencimento</SelectItem>
              <SelectItem value="priority">Prioridade</SelectItem>
              <SelectItem value="title">Título</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Ordem */}
        <div className="space-y-2">
          <Label htmlFor="sort-order">Ordem</Label>
          <Select
            value={filters.sortOrder}
            onValueChange={(value) => setSortOrder(value as typeof filters.sortOrder)}
          >
            <SelectTrigger id="sort-order">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="asc">Crescente</SelectItem>
              <SelectItem value="desc">Decrescente</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}

