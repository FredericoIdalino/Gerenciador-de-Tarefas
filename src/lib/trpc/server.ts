import "server-only";
import { createTRPCContext } from "@/server/api/trpc";
import { appRouter } from "@/server/api/root";

export const getApi = async () => {
  try {
    const ctx = await createTRPCContext();
    return appRouter.createCaller(ctx);
  } catch (error) {
    console.error('Erro ao criar contexto tRPC:', error);
    throw error;
  }
};

