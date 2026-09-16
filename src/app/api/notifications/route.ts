import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { route } from "@/lib/http";
export const GET = route(async () => {
  const user = await requireUser();
  return NextResponse.json({
    notifications:
      await db()`select id,subject,body,read_at,created_at from warehouse.notifications where user_id=${user.id} order by created_at desc limit 100`,
  });
});
export const POST = route(async () => {
  const user = await requireUser();
  await db()`update warehouse.notifications set read_at=now() where user_id=${user.id} and read_at is null`;
  return NextResponse.json({ ok: true });
});
