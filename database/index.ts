import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { env } from "@/lib/env";
import * as schema from "./schema";

if (!env.DATABASE_URL) {
  throw new Error("DATABASE_URL não está configurada no arquivo .env");
}

const client = postgres(env.DATABASE_URL);

export const db = drizzle(client, { schema });

