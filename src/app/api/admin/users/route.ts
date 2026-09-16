import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { route, HttpError } from "@/lib/http";
import { uuid } from "@/lib/validation";
export const GET = route(async () => {
  await requireUser(["superadmin"]);
  return NextResponse.json({
    users:
      await db()`select id,email,name,role,suspended,created_at from warehouse.users order by created_at desc limit 1000`,
  });
});
export const PATCH = route(async (request) => {
  const admin = await requireUser(["superadmin"]),
    body = await request.json(),
    id = uuid.parse(body.id);
  if (typeof body.suspended !== "boolean")
    throw new HttpError(400, "Choose an account status.");
  await db().begin(async (sql) => {
    const [user] =
      await sql`select role from warehouse.users where id=${id} for update`;
    if (!user) throw new HttpError(404, "Account not found.");
    if (user.role === "superadmin" || admin.id === id)
      throw new HttpError(400, "SuperAdmin accounts cannot be suspended here.");
    await sql`update warehouse.users set suspended=${body.suspended} where id=${id}`;
    if (body.suspended)
      await sql`delete from warehouse.sessions where user_id=${id}`;
    await sql`insert into warehouse.audit_log(actor_id,action,target_id) values (${admin.id},${body.suspended ? "suspend_account" : "restore_account"},${id})`;
  });
  return NextResponse.json({ ok: true });
});
