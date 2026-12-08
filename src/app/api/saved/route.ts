import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { route, HttpError } from "@/lib/http";
import { uuid } from "@/lib/validation";
export const POST = route(async (request) => {
  const user = await requireUser(),
    body = await request.json(),
    id = uuid.parse(body.listing_id);
  if (body.saved === false)
    await db()`delete from warehouse.saved_items where user_id=${user.id} and listing_id=${id}`;
  else {
    const [listing] =
      await db()`select l.id from warehouse.listings l join warehouse.users u on u.id=l.seller_id where l.id=${id} and l.status='active' and l.price_cents=0 and not u.suspended`;
    if (!listing) throw new HttpError(404, "This item is no longer available.");
    await db()`insert into warehouse.saved_items(user_id,listing_id) values (${user.id},${id}) on conflict do nothing`;
  }
  return NextResponse.json({ ok: true });
});
