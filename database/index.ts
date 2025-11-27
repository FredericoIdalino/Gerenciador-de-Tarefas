import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

let databaseUrl: string;

if (process.env.SKIP_ENV_VALIDATION === "true") {
  databaseUrl = process.env.DATABASE_URL || "postgresql://dummy:dummy@localhost:5432/dummy";
} else {
  const { env } = require("@/lib/env");
  if (!env.DATABASE_URL) {
    throw new Error("DATABASE_URL não está configurada no arquivo .env");
  }
  databaseUrl = env.DATABASE_URL;
}

const client = postgres(databaseUrl);

export const db = drizzle(client, { schema });

