import postgres from "postgres";
import nodemailer from "nodemailer";
const sql = postgres(process.env.DATABASE_URL, {
  max: 1,
  prepare: false,
  ssl: process.env.DATABASE_CA
    ? {
        ca: process.env.DATABASE_CA.replace(/\\n/g, "\n"),
        rejectUnauthorized: true,
      }
    : "verify-full",
  connect_timeout: 10,
});
try {
  await sql`select 1`;
  console.log("Database: connected");
} catch (e) {
  console.log("Database:", e.code || e.name);
  process.exitCode = 1;
} finally {
  await sql.end({ timeout: 1 });
}
try {
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 465),
    secure: true,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
    connectionTimeout: 10000,
  });
  await transport.verify();
  console.log("SMTP: authenticated (no email sent)");
  transport.close();
} catch (e) {
  console.log("SMTP:", e.code || e.name);
  process.exitCode = 1;
}
