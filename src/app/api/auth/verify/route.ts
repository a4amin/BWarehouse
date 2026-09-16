import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { rateLimit, clientIp, cookieName } from "@/lib/auth";
import { codeHash, equalHash, token, hashToken } from "@/lib/security";
import { otpVerifySchema } from "@/lib/validation";
import { route, HttpError } from "@/lib/http";
export const POST = route(async (request) => {
  const input = otpVerifySchema.parse(await request.json());
  await rateLimit(`verify-ip:${clientIp(request)}`, 30, 900);
  const sessionToken = token();
  const result = await db().begin(async (sql) => {
    const [challenge] =
      await sql`select * from warehouse.otp_challenges where id=${input.challengeId} for update`;
    if (
      !challenge ||
      challenge.consumed_at ||
      new Date(challenge.expires_at) <= new Date() ||
      challenge.attempts >= 5
    )
      return null;
    await sql`update warehouse.otp_challenges set attempts=attempts+1 where id=${challenge.id}`;
    if (!equalHash(challenge.code_hash, codeHash(challenge.id, input.code)))
      return null;
    const admins = (process.env.SUPERADMIN_EMAILS || "")
      .split(",")
      .map((x) => x.trim().toLowerCase())
      .filter(Boolean);
    const role = admins.includes(challenge.email)
      ? "superadmin"
      : challenge.role;
    const [user] =
      await sql`insert into warehouse.users(email,name,role) values (${challenge.email},${challenge.name},${role}) on conflict (email) do update set role=case when ${role}='superadmin' then 'superadmin' else warehouse.users.role end returning id,email,name,role,suspended`;
    if (user.suspended) return null;
    await sql`update warehouse.otp_challenges set consumed_at=now() where email=${challenge.email} and consumed_at is null`;
    await sql`insert into warehouse.sessions(token_hash,user_id,expires_at) values (${hashToken(sessionToken)},${user.id},now()+interval '7 days')`;
    return user;
  });
  if (!result)
    throw new HttpError(
      400,
      "This code is incorrect or expired. Request a new code if needed.",
    );
  (await cookies()).set(cookieName, sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 86400,
  });
  return NextResponse.json({ user: result });
});
