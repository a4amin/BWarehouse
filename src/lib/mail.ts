import "server-only";
import nodemailer from "nodemailer";
import { db } from "./db";
import { warehouseEmail } from "./email-template";
export function transport() {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASSWORD)
    throw new Error("SMTP_NOT_CONFIGURED");
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.hostinger.com",
    port: Number(process.env.SMTP_PORT || 465),
    secure: Number(process.env.SMTP_PORT || 465) === 465,
    requireTLS: true,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
    connectionTimeout: 10000,
    socketTimeout: 15000,
  });
}
export async function sendEmail(
  to: string,
  subject: string,
  message: string,
  code?: string,
) {
  const mail = transport();
  try {
    await mail.sendMail({
      from: {
        name: "Bakhtar Online Warehouse",
        address: process.env.SMTP_USER!,
      },
      to,
      subject,
      ...warehouseEmail(subject, message, code),
    });
  } finally {
    mail.close();
  }
}
export async function flushNotifications() {
  // Claim with a lease so simultaneous requests don't send the same notification.
  const jobs =
    await db()`update warehouse.notifications set attempts=attempts+1, next_attempt_at=now()+interval '10 minutes' where id in (select id from warehouse.notifications where emailed_at is null and attempts<8 and next_attempt_at<=now() order by created_at limit 10 for update skip locked) returning id, user_id, subject, body`;
  await Promise.allSettled(
    jobs.map(async (job) => {
      try {
        const [user] =
          await db()`select email from warehouse.users where id=${job.user_id}`;
        await sendEmail(user.email, job.subject, job.body);
        await db()`update warehouse.notifications set emailed_at=now() where id=${job.id}`;
      } catch {
        console.error("Notification delivery deferred");
      }
    }),
  );
}
