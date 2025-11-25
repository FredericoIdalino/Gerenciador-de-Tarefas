import { createTRPCRouter } from "./trpc";
import { taskRouter } from "./routers/task";
import { authRouter } from "./routers/auth";

export const appRouter = createTRPCRouter({
  task: taskRouter,
  auth: authRouter,
});

export type AppRouter = typeof appRouter;

