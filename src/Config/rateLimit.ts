import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { env } from "@/lib/env";

// Criar instância do Redis apenas se as variáveis estiverem configuradas
let redis: Redis | null = null;
let ratelimit: Ratelimit | null = null;

if (env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN) {
  redis = new Redis({
    url: env.UPSTASH_REDIS_REST_URL,
    token: env.UPSTASH_REDIS_REST_TOKEN,
  });

  // Configurar rate limiter
  ratelimit = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, "10 s"), // 10 requests por 10 segundos
    analytics: true,
    prefix: "@upstash/ratelimit",
  });
}

/**
 * Rate limiting opcional
 * Retorna null se Redis não estiver configurado (modo sem rate limiting)
 */
export async function checkRateLimit(identifier: string) {
  if (!ratelimit) {
    // Se Redis não estiver configurado, permitir todas as requisições
    return { success: true, limit: 0, remaining: 0, reset: 0 };
  }

  try {
    const result = await ratelimit.limit(identifier);
    return result;
  } catch (error) {
    // Em caso de erro, permitir a requisição (fail open)
    console.error("Rate limit error:", error);
    return { success: true, limit: 0, remaining: 0, reset: 0 };
  }
}

/**
 * Rate limiting mais restritivo para endpoints sensíveis (login, registro, etc)
 */
export async function checkStrictRateLimit(identifier: string) {
  if (!ratelimit) {
    return { success: true, limit: 0, remaining: 0, reset: 0 };
  }

  try {
    const strictLimiter = new Ratelimit({
      redis: redis!,
      limiter: Ratelimit.slidingWindow(5, "1 m"),
      analytics: true,
      prefix: "@upstash/ratelimit/strict",
    });

    const result = await strictLimiter.limit(identifier);
    return result;
  } catch (error) {
    console.error("Strict rate limit error:", error);
    return { success: true, limit: 0, remaining: 0, reset: 0 };
  }
}

/**
 * Verifica se rate limiting está habilitado
 */
export function isRateLimitEnabled(): boolean {
  return ratelimit !== null;
}


