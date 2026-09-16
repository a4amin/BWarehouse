import { randomInt, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { rateLimit, clientIp } from "@/lib/auth";
import { codeHash } from "@/lib/security";
import { otpRequestSchema } from "@/lib/validation";
import { route } from "@/lib/http";
import { sendEmail } from "@/lib/mail";
export const POST = route(async (request) => {
  const input = otpRequestSchema.parse(await request.json());
  await rateLimit(`otp-ip:${clientIp(request)}`, 20, 3600);
  await rateLimit(`otp-email:${input.email}`, 5, 900);
  const id = randomUUID(),
    code = String(randomInt(100000, 1000000));
  await db()`insert into warehouse.otp_challenges(id,email,code_hash,name,role,expires_at) values (${id},${input.email},${codeHash(id, code)},${input.name},${input.role},now()+interval '10 minutes')`;
  try {
    await sendEmail(
      input.email,
      "Your Bakhtar sign-in code",
      `Your sign-in code is ${code}.\n\nIt expires in 10 minutes. If you did not request this code, ignore this email.`,
    );
  } catch (e) {
    await db()`delete from warehouse.otp_challenges where id=${id}`;
    throw e;
  }
  return NextResponse.json({ challengeId: id });
});
