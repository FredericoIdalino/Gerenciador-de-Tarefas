import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

function getEnv() {
  try {
    return createEnv({
      server: {
        DATABASE_URL: z.string().url(),
        NEXTAUTH_SECRET: z.string().min(1),
        NEXTAUTH_URL: z.string().url().optional(),
        UPSTASH_REDIS_REST_URL: z.string().url().optional().or(z.literal("")),
        UPSTASH_REDIS_REST_TOKEN: z.string().optional().or(z.literal("")),
        RESEND_API_KEY: z.string().optional().or(z.literal("")),
        SMTP_HOST: z.string().optional().or(z.literal("")),
        SMTP_PORT: z.string().optional().or(z.literal("")),
        SMTP_USER: z.string().optional().or(z.literal("")),
        SMTP_PASS: z.string().optional().or(z.literal("")),
      },
      client: {},
      runtimeEnv: {
        DATABASE_URL: process.env.DATABASE_URL,
        NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
        NEXTAUTH_URL: process.env.NEXTAUTH_URL,
        UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL || undefined,
        UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN || undefined,
        RESEND_API_KEY: process.env.RESEND_API_KEY || undefined,
        SMTP_HOST: process.env.SMTP_HOST || undefined,
        SMTP_PORT: process.env.SMTP_PORT || undefined,
        SMTP_USER: process.env.SMTP_USER || undefined,
        SMTP_PASS: process.env.SMTP_PASS || undefined,
      },
      skipValidation: !!process.env.SKIP_ENV_VALIDATION,
      emptyStringAsUndefined: true,
    });
  } catch (error) {
    const missingVars: string[] = [];
    if (!process.env.DATABASE_URL) missingVars.push("DATABASE_URL");
    if (!process.env.NEXTAUTH_SECRET) missingVars.push("NEXTAUTH_SECRET");
    
    throw new Error(
      `Variáveis de ambiente inválidas. Faltando: ${missingVars.join(", ")}`
    );
  }
}

export const env = getEnv();
