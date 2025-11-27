import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../trpc";
import { users, tasks } from "../../../../database/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { TRPCError } from "@trpc/server";

export const userRouter = createTRPCRouter({
  getProfile: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.session.user.id;
    
    if (!userId) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "ID do usuário não encontrado na sessão",
      });
    }

    const [user] = await ctx.db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        image: users.image,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Usuário não encontrado",
      });
    }

    return user;
  }),

  updateProfile: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1, "Nome é obrigatório").optional(),
        image: z.string().url("URL inválida").optional().or(z.literal("")),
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

      const updateData: {
        name?: string;
        image?: string | null;
        updatedAt: Date;
      } = {
        updatedAt: new Date(),
      };

      if (input.name) {
        updateData.name = input.name;
      }

      if (input.image !== undefined) {
        updateData.image = input.image || null;
      }

      const [updatedUser] = await ctx.db
        .update(users)
        .set(updateData)
        .where(eq(users.id, userId))
        .returning({
          id: users.id,
          name: users.name,
          email: users.email,
          image: users.image,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
        });

      return updatedUser;
    }),

  updatePassword: protectedProcedure
    .input(
      z.object({
        currentPassword: z.string().min(1, "Senha atual é obrigatória"),
        newPassword: z.string().min(6, "Nova senha deve ter no mínimo 6 caracteres"),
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

      // Buscar usuário com senha
      const [user] = await ctx.db
        .select()
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);

      if (!user || !user.password) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Usuário não encontrado",
        });
      }

      const isValidPassword = await bcrypt.compare(
        input.currentPassword,
        user.password
      );

      if (!isValidPassword) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Senha atual incorreta",
        });
      }

      // Hash da nova senha
      const hashedPassword = await bcrypt.hash(input.newPassword, 10);

      // Atualizar senha
      await ctx.db
        .update(users)
        .set({
          password: hashedPassword,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));

      return { success: true };
    }),

  getStats: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.session.user.id;
    
    if (!userId) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "ID do usuário não encontrado na sessão",
      });
    }

    const allTasks = await ctx.db
      .select()
      .from(tasks)
      .where(eq(tasks.userId, userId));

    const total = allTasks.length;
    const todo = allTasks.filter((t) => t.status === "todo").length;
    const inProgress = allTasks.filter((t) => t.status === "in_progress").length;
    const done = allTasks.filter((t) => t.status === "done").length;

    // Tasks criadas hoje
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const createdToday = allTasks.filter((task) => {
      if (!task.createdAt) return false;
      const taskDate = new Date(task.createdAt);
      taskDate.setHours(0, 0, 0, 0);
      return taskDate.getTime() === today.getTime();
    }).length;

    // Tasks concluídas hoje
    const completedToday = allTasks.filter((task) => {
      if (task.status !== "done" || !task.updatedAt) return false;
      const taskDate = new Date(task.updatedAt);
      taskDate.setHours(0, 0, 0, 0);
      return taskDate.getTime() === today.getTime();
    }).length;

    // Tasks por prioridade
    const highPriority = allTasks.filter((t) => t.priority === "high").length;
    const mediumPriority = allTasks.filter((t) => t.priority === "medium").length;
    const lowPriority = allTasks.filter((t) => t.priority === "low").length;

    return {
      total,
      todo,
      inProgress,
      done,
      createdToday,
      completedToday,
      byPriority: {
        high: highPriority,
        medium: mediumPriority,
        low: lowPriority,
      },
    };
  }),
});

