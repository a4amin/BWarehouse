import { NextResponse } from "next/server";
import { flushNotifications } from "@/lib/mail";
import { equalHash } from "@/lib/security";
import { db } from "@/lib/db";
import { route, HttpError } from "@/lib/http";
export const GET = route(async (request) => {
  if (
    !process.env.CRON_SECRET ||
    !equalHash(
      request.headers.get("authorization") || "",
      `Bearer ${process.env.CRON_SECRET}`,
    )
  )
    throw new HttpError(401, "Unauthorised");
  await flushNotifications();
  await db()`delete from warehouse.sessions where expires_at < now()`;
  await db()`delete from warehouse.otp_challenges where expires_at < now()-interval '1 day'`;
  await db()`delete from warehouse.rate_limits where expires_at < now()`;
  await db()`delete from warehouse.images where listing_id is null and created_at < now()-interval '1 day'`;
  return NextResponse.json({ ok: true });
});
