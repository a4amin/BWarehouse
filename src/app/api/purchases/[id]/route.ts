import { NextResponse, after } from "next/server";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { route, HttpError } from "@/lib/http";
import {
  uuid,
  purchaseUpdateSchema,
  canTransitionPurchase,
} from "@/lib/validation";
import { flushNotifications } from "@/lib/mail";
export const PATCH = route(async (request) => {
  const user = await requireUser(),
    id = uuid.parse(new URL(request.url).pathname.split("/").at(-1)),
    input = purchaseUpdateSchema.parse(await request.json());
  await db().begin(async (sql) => {
    const [purchase] =
      await sql`select p.*,l.title from warehouse.purchases p join warehouse.listings l on l.id=p.listing_id where p.id=${id} for update of p`;
    if (!purchase) throw new HttpError(404, "Collection request not found.");
    if (
      user.role !== "superadmin" &&
      ![purchase.buyer_id, purchase.seller_id].includes(user.id)
    )
      throw new HttpError(403, "You cannot manage this collection request.");
    const actingRole =
      user.role === "superadmin"
        ? "superadmin"
        : user.id === purchase.seller_id
          ? "seller"
          : "buyer";
    if (!canTransitionPurchase(actingRole, purchase.status, input.status))
      throw new HttpError(
        409,
        "This collection request cannot be changed to that status.",
      );
    if (input.status === "confirmed" && input.collection_details.length < 10)
      throw new HttpError(400, "Please include a collection place and time.");
    await sql`update warehouse.purchases set status=${input.status},collection_details=${input.status === "confirmed" ? input.collection_details : purchase.collection_details},updated_at=now() where id=${id}`;
    await sql`update warehouse.listings set status=${input.status === "cancelled" ? "active" : input.status === "completed" ? "sold" : "reserved"},updated_at=now() where id=${purchase.listing_id}`;
    const message = `${purchase.title}: ${input.status}.${input.status === "confirmed" ? " Collection: " + input.collection_details : ""}`;
    await sql`insert into warehouse.notifications(user_id,subject,body) values (${purchase.buyer_id},'Collection update',${message}),(${purchase.seller_id},'Collection update',${message})`;
    await sql`insert into warehouse.audit_log(actor_id,action,target_id) values (${user.id},${"purchase_" + input.status},${id})`;
  });
  after(flushNotifications);
  return NextResponse.json({ ok: true });
});
