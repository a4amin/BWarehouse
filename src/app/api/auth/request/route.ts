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
  const sql = db();
  if (input.mode === "sign-in") {
    const challenges =
      await sql`insert into warehouse.otp_challenges(id,email,code_hash,name,role,expires_at)
      select ${id}, email, ${codeHash(id, code)}, name, case when role='seller' then 'seller' else 'buyer' end, now()+interval '10 minutes'
      from warehouse.users where email=${input.email} and not suspended returning id`;
    if (!challenges.length) return NextResponse.json({ challengeId: id });
  } else {
    await sql`insert into warehouse.otp_challenges(id,email,code_hash,name,role,expires_at) values (${id},${input.email},${codeHash(id, code)},${input.name},${input.role},now()+interval '10 minutes')`;
  }
  try {
    await sendEmail(
      input.email,
      "Your Bakhtar sign-in code",
      "This code expires in 10 minutes. Never share it with anyone.\n\nIf you didn’t request a code, you can ignore this email.",
      code,
    );
  } catch (e) {
    await db()`delete from warehouse.otp_challenges where id=${id}`;
    throw e;
  }
  return NextResponse.json({ challengeId: id });
});
