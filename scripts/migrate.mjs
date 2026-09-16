import postgres from "postgres";
import { readFile } from "node:fs/promises";
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
const sql = postgres(process.env.DATABASE_URL, {
  max: 1,
  prepare: false,
  ssl: process.env.DATABASE_CA
    ? {
        ca: process.env.DATABASE_CA.replace(/\\n/g, "\n"),
        rejectUnauthorized: true,
      }
    : "verify-full",
  connect_timeout: 15,
  onnotice: () => {},
});
try {
  await sql.begin(async (tx) => {
    await tx.unsafe(
      await readFile(
        new URL("../database/001_initial.sql", import.meta.url),
        "utf8",
      ),
    );
    for (const email of (process.env.SUPERADMIN_EMAILS || "")
      .split(",")
      .map((x) => x.trim().toLowerCase())
      .filter(Boolean)) {
      await tx`insert into warehouse.users(email,name,role) values (${email},'Bakhtar Admin','superadmin') on conflict(email) do update set role='superadmin'`;
    }
  });
  console.log(
    "Warehouse schema installed successfully. Existing records preserved.",
  );
} catch (error) {
  console.error("Migration failed:", error.code || error.name);
  process.exitCode = 1;
} finally {
  await sql.end();
}
