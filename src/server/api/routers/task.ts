import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "../trpc";
import { tasks } from "../../../../database/schema";
import { eq } from "drizzle-orm";
import { generateId } from "@/lib/id";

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
  list: publicProcedure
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
      const allTasks = await ctx.db.select().from(tasks);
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

  getById: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const task = await ctx.db
        .select()
        .from(tasks)
        .where(eq(tasks.id, input.id))
        .limit(1);

      if (task.length === 0) {
        throw new Error("Task não encontrada");
      }

      return formatTask(task[0]);
    }),

  create: publicProcedure
    .input(taskSchema)
    .mutation(async ({ ctx, input }) => {
      const [newTask] = await ctx.db
        .insert(tasks)
        .values({
          id: generateId(),
          title: input.title,
          description: input.description || null,
          status: input.status,
          priority: input.priority,
          dueDate: input.dueDate ? new Date(input.dueDate) : null,
        })
        .returning();

      return formatTask(newTask);
    }),

  update: publicProcedure
    .input(
      z.object({
        id: z.string(),
        data: taskSchema.partial(),
      })
    )
    .mutation(async ({ ctx, input }) => {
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
        .where(eq(tasks.id, input.id))
        .returning();

      return formatTask(updatedTask);
    }),

  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db.delete(tasks).where(eq(tasks.id, input.id));
      return { success: true };
    }),

  updateStatus: publicProcedure
    .input(
      z.object({
        id: z.string(),
        status: z.enum(["todo", "in_progress", "done"]),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const [updatedTask] = await ctx.db
        .update(tasks)
        .set({
          status: input.status,
          updatedAt: new Date(),
        })
        .where(eq(tasks.id, input.id))
        .returning();

      return formatTask(updatedTask);
    }),
});

