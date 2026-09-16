import { NextResponse, after } from "next/server";
import { requireUser, rateLimit } from "@/lib/auth";
import { db } from "@/lib/db";
import { route, HttpError } from "@/lib/http";
import { purchaseSchema } from "@/lib/validation";
import { getPurchases } from "@/lib/queries";
import { flushNotifications } from "@/lib/mail";
export const GET = route(async () =>
  NextResponse.json({ purchases: await getPurchases(await requireUser()) }),
);
export const POST = route(async (request) => {
  const user = await requireUser(["buyer"]),
    input = purchaseSchema.parse(await request.json());
  await rateLimit(`purchase:${user.id}`, 15, 3600);
  const purchase = await db().begin(async (sql) => {
    const [listing] =
      await sql`select l.* from warehouse.listings l join warehouse.users u on u.id=l.seller_id where l.id=${input.listing_id} and not u.suspended for update of l`;
    if (!listing || listing.status !== "active")
      throw new HttpError(
        409,
        "This item has already been reserved or is no longer available.",
      );
    if (listing.seller_id === user.id)
      throw new HttpError(400, "You cannot reserve your own item.");
    const [created] =
      await sql`insert into warehouse.purchases(listing_id,buyer_id,seller_id,price_cents,buyer_note) values (${listing.id},${user.id},${listing.seller_id},${listing.price_cents},${input.buyer_note}) returning id`;
    await sql`update warehouse.listings set status='reserved',updated_at=now() where id=${listing.id}`;
    await sql`insert into warehouse.notifications(user_id,subject,body) values (${listing.seller_id},'New purchase request',${`${user.name} would like to collect ${listing.title}. Open your sales dashboard to confirm the collection details.`}), (${user.id},'Your request has been sent',${`You requested ${listing.title}. The seller will confirm collection. Payment is cash on collection.`})`;
    return created;
  });
  after(flushNotifications);
  return NextResponse.json({ purchase }, { status: 201 });
});
