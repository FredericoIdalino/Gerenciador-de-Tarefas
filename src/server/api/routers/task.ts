import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../trpc";
import { tasks } from "../../../../database/schema";
import { eq, and, gte, lte } from "drizzle-orm";
import { generateId } from "@/lib/id";
import { TRPCError } from "@trpc/server";

const taskSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  status: z.enum(["todo", "in_progress", "done"]),
  priority: z.enum(["low", "medium", "high"]),
  dueDate: z.string().optional(),
});

type TaskFromDB = {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string | null;
  dueDate: Date | string | null;
  createdAt: Date | string | null;
  updatedAt: Date | string | null;
  userId: string | null;
};

const formatTask = (task: TaskFromDB) => ({
  ...task,
  status: task.status as "todo" | "in_progress" | "done",
  priority: task.priority as "low" | "medium" | "high" | null,
  dueDate: task.dueDate ? new Date(task.dueDate) : null,
  createdAt: task.createdAt ? new Date(task.createdAt) : null,
  updatedAt: task.updatedAt ? new Date(task.updatedAt) : null,
});

export const taskRouter = createTRPCRouter({
  list: protectedProcedure
    .input(
      z
        .object({
          status: z.enum(["todo", "in_progress", "done"]).optional(),
          priority: z.enum(["low", "medium", "high"]).optional(),
          dateFrom: z.string().optional(),
          dateTo: z.string().optional(),
          sortBy: z.enum(["createdAt", "dueDate", "priority", "title"]).default("createdAt"),
          sortOrder: z.enum(["asc", "desc"]).default("desc"),
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;
      
      if (!userId) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "ID do usuário não encontrado na sessão",
        });
      }
      
      const conditions = [eq(tasks.userId, userId)];
      
      if (input?.status) {
        conditions.push(eq(tasks.status, input.status));
      }
      
      if (input?.priority) {
        conditions.push(eq(tasks.priority, input.priority));
      }
      
      if (input?.dateFrom) {
        const dateFrom = new Date(input.dateFrom);
        dateFrom.setHours(0, 0, 0, 0);
        conditions.push(gte(tasks.dueDate, dateFrom));
      }
      
      if (input?.dateTo) {
        const dateTo = new Date(input.dateTo);
        dateTo.setHours(23, 59, 59, 999);
        conditions.push(lte(tasks.dueDate, dateTo));
      }

      const allTasks = await ctx.db
        .select()
        .from(tasks)
        .where(and(...conditions));

      // Ordenação
      const sortBy = input?.sortBy ?? "createdAt";
      const sortOrder = input?.sortOrder ?? "desc";

      const sorted = [...allTasks].sort((a, b) => {
        let aValue: number | string = 0;
        let bValue: number | string = 0;

        switch (sortBy) {
          case "dueDate":
            aValue = a.dueDate ? new Date(a.dueDate).getTime() : (a.createdAt ? new Date(a.createdAt).getTime() : 0);
            bValue = b.dueDate ? new Date(b.dueDate).getTime() : (b.createdAt ? new Date(b.createdAt).getTime() : 0);
            break;
          case "createdAt":
            aValue = a.createdAt ? new Date(a.createdAt).getTime() : 0;
            bValue = b.createdAt ? new Date(b.createdAt).getTime() : 0;
            break;
          case "priority":
            const priorityOrder = { high: 3, medium: 2, low: 1 };
            aValue = a.priority ? (priorityOrder[a.priority as keyof typeof priorityOrder] || 0) : 0;
            bValue = b.priority ? (priorityOrder[b.priority as keyof typeof priorityOrder] || 0) : 0;
            break;
          case "title":
            aValue = (a.title || "").toLowerCase();
            bValue = (b.title || "").toLowerCase();
            break;
        }

        if (typeof aValue === "string" && typeof bValue === "string") {
          return sortOrder === "asc" 
            ? aValue.localeCompare(bValue)
            : bValue.localeCompare(aValue);
        }

        return sortOrder === "asc" 
          ? (aValue as number) - (bValue as number)
          : (bValue as number) - (aValue as number);
      });

      return sorted.map(formatTask);
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;
      if (!userId) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "ID do usuário não encontrado na sessão",
        });
      }
      const [task] = await ctx.db
        .select()
        .from(tasks)
        .where(and(eq(tasks.id, input.id), eq(tasks.userId, userId)))
        .limit(1);

      if (!task) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Task não encontrada",
        });
      }

      return formatTask(task);
    }),

  create: protectedProcedure
    .input(taskSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;
      if (!userId) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "ID do usuário não encontrado na sessão",
        });
      }
      const [newTask] = await ctx.db
        .insert(tasks)
        .values({
          id: generateId(),
          title: input.title,
          description: input.description || null,
          status: input.status,
          priority: input.priority,
          dueDate: input.dueDate ? new Date(input.dueDate) : null,
          userId: userId,
        })
        .returning();

      return formatTask(newTask);
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        data: taskSchema.partial(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;
      if (!userId) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "ID do usuário não encontrado na sessão",
        });
      }

      const [existingTask] = await ctx.db
        .select()
        .from(tasks)
        .where(and(eq(tasks.id, input.id), eq(tasks.userId, userId)))
        .limit(1);

      if (!existingTask) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Task não encontrada ou você não tem permissão para editá-la",
        });
      }

      const updateData: {
        updatedAt: Date;
        title?: string;
        description?: string | null;
        status?: "todo" | "in_progress" | "done";
        priority?: "low" | "medium" | "high";
        dueDate?: Date | null;
      } = {
        updatedAt: new Date(),
      };

      if (input.data.title) updateData.title = input.data.title;
      if (input.data.description !== undefined) updateData.description = input.data.description || null;
      if (input.data.status) updateData.status = input.data.status;
      if (input.data.priority) updateData.priority = input.data.priority;
      if (input.data.dueDate !== undefined) {
        updateData.dueDate = input.data.dueDate ? new Date(input.data.dueDate) : null;
      }

      const [updatedTask] = await ctx.db
        .update(tasks)
        .set(updateData)
        .where(and(eq(tasks.id, input.id), eq(tasks.userId, userId)))
        .returning();

      return formatTask(updatedTask);
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;
      if (!userId) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "ID do usuário não encontrado na sessão",
        });
      }

      const [existingTask] = await ctx.db
        .select()
        .from(tasks)
        .where(and(eq(tasks.id, input.id), eq(tasks.userId, userId)))
        .limit(1);

      if (!existingTask) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Task não encontrada ou você não tem permissão para deletá-la",
        });
      }

      await ctx.db
        .delete(tasks)
        .where(and(eq(tasks.id, input.id), eq(tasks.userId, userId)));

      return { success: true };
    }),

  updateStatus: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        status: z.enum(["todo", "in_progress", "done"]),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;
      if (!userId) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "ID do usuário não encontrado na sessão",
        });
      }

      const [existingTask] = await ctx.db
        .select()
        .from(tasks)
        .where(and(eq(tasks.id, input.id), eq(tasks.userId, userId)))
        .limit(1);

      if (!existingTask) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Task não encontrada ou você não tem permissão para editá-la",
        });
      }

      const [updatedTask] = await ctx.db
        .update(tasks)
        .set({
          status: input.status,
          updatedAt: new Date(),
        })
        .where(and(eq(tasks.id, input.id), eq(tasks.userId, userId)))
        .returning();

      return formatTask(updatedTask);
    }),
});

