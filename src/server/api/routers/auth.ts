import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "../trpc";
import { users, verificationTokens } from "../../../../database/schema";
import { eq, and, gt } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { generateId } from "@/lib/id";
import { TRPCError } from "@trpc/server";
import { sendPasswordResetEmail } from "@/actions/email";
import crypto from "crypto";

const registerSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Senha deve ter no mínimo 6 caracteres"),
});

const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "Senha é obrigatória"),
});

export const authRouter = createTRPCRouter({
  register: publicProcedure
    .input(registerSchema)
    .mutation(async ({ ctx, input }) => {
      // Verificar se email já existe
      const [existingUser] = await ctx.db
        .select()
        .from(users)
        .where(eq(users.email, input.email))
        .limit(1);

      if (existingUser) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "Email já está em uso",
        });
      }

      // Hash da senha
      const hashedPassword = await bcrypt.hash(input.password, 10);

      // Criar usuário
      const [newUser] = await ctx.db
        .insert(users)
        .values({
          id: generateId(),
          name: input.name,
          email: input.email,
          password: hashedPassword,
        })
        .returning();

      return {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
      };
    }),

  login: publicProcedure
    .input(loginSchema)
    .mutation(async ({ ctx, input }) => {
      const [user] = await ctx.db
        .select()
        .from(users)
        .where(eq(users.email, input.email))
        .limit(1);

      if (!user || !user.password) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Email ou senha inválidos",
        });
      }

      const isValidPassword = await bcrypt.compare(
        input.password,
        user.password
      );

      if (!isValidPassword) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Email ou senha inválidos",
        });
      }

      return {
        id: user.id,
        email: user.email,
        name: user.name,
      };
    }),

  forgotPassword: publicProcedure
    .input(z.object({ email: z.string().email("Email inválido") }))
    .mutation(async ({ ctx, input }) => {
      // Verificar se o usuário existe
      const [user] = await ctx.db
        .select()
        .from(users)
        .where(eq(users.email, input.email))
        .limit(1);

      // Por segurança, não revelar se o email existe ou não
      if (!user) {
        return { success: true };
      }

      // Gerar token de reset
      const token = crypto.randomBytes(32).toString("hex");
      const expires = new Date();
      expires.setHours(expires.getHours() + 1); // Token expira em 1 hora

      // Deletar tokens antigos do mesmo email
      await ctx.db
        .delete(verificationTokens)
        .where(eq(verificationTokens.identifier, input.email));

      // Salvar novo token
      await ctx.db.insert(verificationTokens).values({
        identifier: input.email,
        token: token,
        expires: expires,
      });

      // Enviar email
      try {
        console.log(`📧 Tentando enviar email de recuperação para: ${input.email}`);
        const result = await sendPasswordResetEmail({
          email: input.email,
          token: token,
          name: user.name,
        });
        console.log("✅ Email enviado com sucesso:", result);
      } catch (error) {
        console.error("❌ Erro ao enviar email:", error);
        // Logar o erro mas não falhar a requisição (por segurança)
        // O token foi salvo mesmo se o email falhar
        if (error instanceof Error) {
          console.error("Detalhes:", error.message);
        }
      }

      return { success: true };
    }),

  resetPassword: publicProcedure
    .input(
      z.object({
        token: z.string().min(1, "Token é obrigatório"),
        password: z.string().min(6, "Senha deve ter no mínimo 6 caracteres"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Buscar token válido
      const [tokenRecord] = await ctx.db
        .select()
        .from(verificationTokens)
        .where(
          and(
            eq(verificationTokens.token, input.token),
            gt(verificationTokens.expires, new Date())
          )
        )
        .limit(1);

      if (!tokenRecord) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Token inválido ou expirado",
        });
      }

      // Buscar usuário pelo email (identifier)
      const [user] = await ctx.db
        .select()
        .from(users)
        .where(eq(users.email, tokenRecord.identifier))
        .limit(1);

      if (!user) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Usuário não encontrado",
        });
      }

      // Hash da nova senha
      const hashedPassword = await bcrypt.hash(input.password, 10);

      // Atualizar senha
      await ctx.db
        .update(users)
        .set({
          password: hashedPassword,
          updatedAt: new Date(),
        })
        .where(eq(users.id, user.id));

      // Deletar token usado
      await ctx.db
        .delete(verificationTokens)
        .where(eq(verificationTokens.token, input.token));

      return { success: true };
    }),
});


