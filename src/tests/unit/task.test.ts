import { z } from "zod";
import { parseISO } from "date-fns";
import {
  isValidDate,
  formatDate,
  formatDateTime,
  isValidStatus,
  isValidPriority,
  getStatusLabel,
  getPriorityLabel,
  isPastDate,
  isFutureDate,
} from "@/_shared/util/task-helpers";

const taskSchema = z.object({
  title: z.string().min(1, "Título é obrigatório"),
  description: z.string().optional(),
  status: z.enum(["todo", "in_progress", "done"]),
  priority: z.enum(["low", "medium", "high"]),
  dueDate: z.string().optional(),
});

describe("Task Schema Validation (Zod)", () => {
  describe("taskSchema", () => {
    it("deve validar uma task válida", () => {
      const validTask = {
        title: "Teste Task",
        description: "Descrição da task",
        status: "todo" as const,
        priority: "medium" as const,
        dueDate: "2024-12-31",
      };

      const result = taskSchema.safeParse(validTask);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.title).toBe("Teste Task");
        expect(result.data.status).toBe("todo");
      }
    });

    it("deve rejeitar task sem título", () => {
      const invalidTask = {
        title: "",
        status: "todo" as const,
        priority: "medium" as const,
      };

      const result = taskSchema.safeParse(invalidTask);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.path).toContain("title");
      }
    });

    it("deve rejeitar status inválido", () => {
      const invalidTask = {
        title: "Teste",
        status: "invalid_status",
        priority: "medium" as const,
      };

      const result = taskSchema.safeParse(invalidTask);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.path).toContain("status");
      }
    });

    it("deve rejeitar prioridade inválida", () => {
      const invalidTask = {
        title: "Teste",
        status: "todo" as const,
        priority: "invalid_priority",
      };

      const result = taskSchema.safeParse(invalidTask);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.path).toContain("priority");
      }
    });

    it("deve aceitar task sem descrição", () => {
      const validTask = {
        title: "Teste Task",
        status: "todo" as const,
        priority: "medium" as const,
      };

      const result = taskSchema.safeParse(validTask);
      expect(result.success).toBe(true);
    });

    it("deve aceitar task sem dueDate", () => {
      const validTask = {
        title: "Teste Task",
        status: "todo" as const,
        priority: "medium" as const,
      };

      const result = taskSchema.safeParse(validTask);
      expect(result.success).toBe(true);
    });
  });
});

describe("Date Helpers", () => {
  describe("isValidDate", () => {
    it("deve retornar true para data válida", () => {
      expect(isValidDate("2024-12-31")).toBe(true);
      expect(isValidDate("2024-01-01")).toBe(true);
    });

    it("deve retornar false para data inválida", () => {
      expect(isValidDate("invalid-date")).toBe(false);
      expect(isValidDate("2024-13-45")).toBe(false);
    });

    it("deve retornar false para valores null/undefined", () => {
      expect(isValidDate(null)).toBe(false);
      expect(isValidDate(undefined)).toBe(false);
      expect(isValidDate("")).toBe(false);
    });
  });

  describe("formatDate", () => {
    it("deve formatar data corretamente", () => {
      const date = parseISO("2024-12-31");
      expect(formatDate(date)).toBe("31/12/2024");
    });

    it("deve formatar string de data ISO", () => {
      expect(formatDate("2024-12-31")).toBe("31/12/2024");
    });

    it("deve retornar string vazia para data inválida", () => {
      expect(formatDate(null)).toBe("");
      expect(formatDate(undefined)).toBe("");
      expect(formatDate("invalid")).toBe("");
    });
  });

  describe("formatDateTime", () => {
    it("deve formatar data e hora corretamente", () => {
      const date = new Date("2024-12-31T14:30:00");
      const formatted = formatDateTime(date);
      expect(formatted).toContain("31/12/2024");
      expect(formatted).toContain("14:30");
    });

    it("deve retornar string vazia para data inválida", () => {
      expect(formatDateTime(null)).toBe("");
      expect(formatDateTime(undefined)).toBe("");
    });
  });

  describe("isPastDate", () => {
    it("deve retornar true para data no passado", () => {
      const pastDate = new Date("2020-01-01");
      expect(isPastDate(pastDate)).toBe(true);
    });

    it("deve retornar false para data no futuro", () => {
      const futureDate = new Date("2099-12-31");
      expect(isPastDate(futureDate)).toBe(false);
    });

    it("deve retornar false para valores inválidos", () => {
      expect(isPastDate(null)).toBe(false);
      expect(isPastDate("invalid")).toBe(false);
    });
  });

  describe("isFutureDate", () => {
    it("deve retornar true para data no futuro", () => {
      const futureDate = new Date("2099-12-31");
      expect(isFutureDate(futureDate)).toBe(true);
    });

    it("deve retornar false para data no passado", () => {
      const pastDate = new Date("2020-01-01");
      expect(isFutureDate(pastDate)).toBe(false);
    });

    it("deve retornar false para valores inválidos", () => {
      expect(isFutureDate(null)).toBe(false);
      expect(isFutureDate("invalid")).toBe(false);
    });
  });
});

describe("Status Helpers", () => {
  describe("isValidStatus", () => {
    it("deve retornar true para status válidos", () => {
      expect(isValidStatus("todo")).toBe(true);
      expect(isValidStatus("in_progress")).toBe(true);
      expect(isValidStatus("done")).toBe(true);
    });

    it("deve retornar false para status inválidos", () => {
      expect(isValidStatus("invalid")).toBe(false);
      expect(isValidStatus("")).toBe(false);
      expect(isValidStatus("pending")).toBe(false);
    });
  });

  describe("getStatusLabel", () => {
    it("deve retornar label correto para cada status", () => {
      expect(getStatusLabel("todo")).toBe("A fazer");
      expect(getStatusLabel("in_progress")).toBe("Em progresso");
      expect(getStatusLabel("done")).toBe("Concluído");
    });
  });
});

describe("Priority Helpers", () => {
  describe("isValidPriority", () => {
    it("deve retornar true para prioridades válidas", () => {
      expect(isValidPriority("low")).toBe(true);
      expect(isValidPriority("medium")).toBe(true);
      expect(isValidPriority("high")).toBe(true);
    });

    it("deve retornar false para prioridades inválidas", () => {
      expect(isValidPriority("invalid")).toBe(false);
      expect(isValidPriority("")).toBe(false);
      expect(isValidPriority("urgent")).toBe(false);
    });
  });

  describe("getPriorityLabel", () => {
    it("deve retornar label correto para cada prioridade", () => {
      expect(getPriorityLabel("low")).toBe("Baixa");
      expect(getPriorityLabel("medium")).toBe("Média");
      expect(getPriorityLabel("high")).toBe("Alta");
    });
  });
});


