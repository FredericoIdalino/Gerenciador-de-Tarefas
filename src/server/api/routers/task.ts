import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../trpc";
import { tasks } from "../../../../database/schema";
import { eq, and } from "drizzle-orm";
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
          sortBy: z.enum(["createdAt", "dueDate"]).default("createdAt"),
          sortOrder: z.enum(["asc", "desc"]).default("desc"),
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;
      const allTasks = await ctx.db
        .select()
        .from(tasks)
        .where(eq(tasks.userId, userId));

      const sortBy = input?.sortBy ?? "createdAt";
      const sortOrder = input?.sortOrder ?? "desc";

      const sorted = [...allTasks].sort((a, b) => {
        const aValue = sortBy === "dueDate" 
          ? (a.dueDate ? new Date(a.dueDate).getTime() : a.createdAt ? new Date(a.createdAt).getTime() : 0)
          : (a.createdAt ? new Date(a.createdAt).getTime() : 0);
        
        const bValue = sortBy === "dueDate"
          ? (b.dueDate ? new Date(b.dueDate).getTime() : b.createdAt ? new Date(b.createdAt).getTime() : 0)
          : (b.createdAt ? new Date(b.createdAt).getTime() : 0);

        return sortOrder === "asc" ? aValue - bValue : bValue - aValue;
      });

      return sorted.map(formatTask);
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;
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

      // Verificar ownership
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

      // Verificar ownership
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

      // Verificar ownership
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

