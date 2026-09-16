import { spawn } from "node:child_process";
if (!process.env.npm_execpath)
  throw new Error("Run this script using npm run deploy:env");
// Secrets are supplied on stdin, never command-line arguments or console output.
const keys = [
  "DATABASE_URL",
  "DATABASE_CA",
  "AUTH_SECRET",
  "CRON_SECRET",
  "SMTP_HOST",
  "SMTP_PORT",
  "SMTP_USER",
  "SMTP_PASSWORD",
  "SMTP_FROM",
  "SUPERADMIN_EMAILS",
  "APP_URL",
];
for (const key of keys) {
  const value = process.env[key];
  if (!value) {
    if (key === "DATABASE_CA") continue;
    throw new Error(`${key} is missing`);
  }
  await new Promise((resolve, reject) => {
    const secret = [
      "DATABASE_URL",
      "AUTH_SECRET",
      "CRON_SECRET",
      "SMTP_PASSWORD",
      "SUPERADMIN_EMAILS",
    ].includes(key);
    const child = spawn(
      process.execPath,
      [
        process.env.npm_execpath,
        "exec",
        "--yes",
        "--package=vercel@latest",
        "--",
        "vercel",
        "env",
        "add",
        key,
        "production",
        "--yes",
        "--force",
        secret ? "--sensitive" : "--no-sensitive",
      ],
      { stdio: ["pipe", "pipe", "pipe"], windowsHide: true },
    );
    let output = "";
    child.stdout.on("data", (chunk) => {
      output += chunk;
    });
    child.stderr.on("data", (chunk) => {
      output += chunk;
    });
    child.on("error", reject);
    child.on("exit", (code) => {
      if (code === 0) {
        console.log(`${key}: saved to Vercel production`);
        resolve();
      } else {
        console.error(`${key}: Vercel rejected the update (exit ${code})`);
        reject(new Error("Environment update failed"));
      }
    });
    child.stdin.end(value);
  });
}
