import { format, isValid, parseISO } from "date-fns";

export type TaskStatus = "todo" | "in_progress" | "done";
export type TaskPriority = "low" | "medium" | "high";

/**
 * Valida se uma string é uma data válida
 */
export function isValidDate(dateString: string | null | undefined): boolean {
  if (!dateString) return false;
  const date = parseISO(dateString);
  return isValid(date);
}

/**
 * Formata uma data para o formato brasileiro (dd/MM/yyyy)
 */
export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "";
  try {
    const dateObj = typeof date === "string" ? parseISO(date) : date;
    if (!isValid(dateObj)) return "";
    return format(dateObj, "dd/MM/yyyy");
  } catch {
    return "";
  }
}

/**
 * Formata uma data com hora para o formato brasileiro
 */
export function formatDateTime(date: Date | string | null | undefined): string {
  if (!date) return "";
  try {
    const dateObj = typeof date === "string" ? parseISO(date) : date;
    if (!isValid(dateObj)) return "";
    return format(dateObj, "dd/MM/yyyy 'às' HH:mm");
  } catch {
    return "";
  }
}

/**
 * Valida se um status é válido
 */
export function isValidStatus(status: string): status is TaskStatus {
  return status === "todo" || status === "in_progress" || status === "done";
}

/**
 * Valida se uma prioridade é válida
 */
export function isValidPriority(priority: string): priority is TaskPriority {
  return priority === "low" || priority === "medium" || priority === "high";
}

/**
 * Retorna o label em português para um status
 */
export function getStatusLabel(status: TaskStatus): string {
  const labels: Record<TaskStatus, string> = {
    todo: "A fazer",
    in_progress: "Em progresso",
    done: "Concluído",
  };
  return labels[status] || status;
}

/**
 * Retorna o label em português para uma prioridade
 */
export function getPriorityLabel(priority: TaskPriority): string {
  const labels: Record<TaskPriority, string> = {
    low: "Baixa",
    medium: "Média",
    high: "Alta",
  };
  return labels[priority] || priority;
}

/**
 * Verifica se uma data está no passado
 */
export function isPastDate(date: Date | string | null | undefined): boolean {
  if (!date) return false;
  try {
    const dateObj = typeof date === "string" ? parseISO(date) : date;
    if (!isValid(dateObj)) return false;
    return dateObj < new Date();
  } catch {
    return false;
  }
}

/**
 * Verifica se uma data está no futuro
 */
export function isFutureDate(date: Date | string | null | undefined): boolean {
  if (!date) return false;
  try {
    const dateObj = typeof date === "string" ? parseISO(date) : date;
    if (!isValid(dateObj)) return false;
    return dateObj > new Date();
  } catch {
    return false;
  }
}


