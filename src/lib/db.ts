import "server-only";
import postgres from "postgres";
let client: ReturnType<typeof postgres> | undefined;
export function db() {
  if (!process.env.DATABASE_URL) throw new Error("SERVICE_NOT_CONFIGURED");
  if (!client)
    client = postgres(process.env.DATABASE_URL, {
      max: 3,
      prepare: false,
      idle_timeout: 20,
      connect_timeout: 10,
      ssl: process.env.DATABASE_CA
        ? {
            ca: process.env.DATABASE_CA.replace(/\\n/g, "\n"),
            rejectUnauthorized: true,
          }
        : "verify-full",
    });
  return client;
}
