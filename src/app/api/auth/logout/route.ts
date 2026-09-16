import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { cookieName } from "@/lib/auth";
import { hashToken } from "@/lib/security";
import { db } from "@/lib/db";
import { route } from "@/lib/http";
export const POST = route(async () => {
  const jar = await cookies(),
    session = jar.get(cookieName)?.value;
  if (session)
    await db()`delete from warehouse.sessions where token_hash=${hashToken(session)}`;
  jar.delete(cookieName);
  return NextResponse.json({ ok: true });
});
