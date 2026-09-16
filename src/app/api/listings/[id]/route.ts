import { NextResponse, after } from "next/server";
import { db } from "@/lib/db";
import { currentUser, requireUser } from "@/lib/auth";
import { route, HttpError } from "@/lib/http";
import { listingSchema, uuid } from "@/lib/validation";
import { flushNotifications } from "@/lib/mail";
const idFrom = (r: Request) =>
  uuid.parse(new URL(r.url).pathname.split("/").at(-1));
export const GET = route(async (request) => {
  const id = idFrom(request),
    user = await currentUser();
  const [listing] =
    await db()`select l.*,u.name as seller_name,coalesce((select array_agg('/api/images/'||i.id order by i.created_at) from warehouse.images i where i.listing_id=l.id),'{}') as images from warehouse.listings l join warehouse.users u on u.id=l.seller_id where l.id=${id} and ((l.status='active' and not u.suspended) or l.seller_id=${user?.id || null} or ${user?.role === "superadmin"})`;
  if (!listing) throw new HttpError(404, "This item is no longer available.");
  return NextResponse.json({ listing });
});
export const PATCH = route(async (request) => {
  const id = idFrom(request),
    user = await requireUser(["seller", "superadmin"]);
  const body = await request.json();
  await db().begin(async (sql) => {
    const [listing] =
      await sql`select * from warehouse.listings where id=${id} for update`;
    if (!listing) throw new HttpError(404, "Listing not found.");
    if (listing.seller_id !== user.id && user.role !== "superadmin")
      throw new HttpError(403, "You cannot edit this listing.");
    if (["reserved", "sold"].includes(listing.status))
      throw new HttpError(
        409,
        "Manage the purchase before changing this listing.",
      );
    if (body.action === "archive") {
      await sql`update warehouse.listings set status='archived',updated_at=now() where id=${id}`;
    } else if (body.action === "approve" || body.action === "reject") {
      if (user.role !== "superadmin")
        throw new HttpError(403, "SuperAdmin access required.");
      if (listing.status !== "pending")
        throw new HttpError(409, "This listing is no longer awaiting review.");
      const note =
        typeof body.note === "string" ? body.note.trim().slice(0, 1000) : "";
      await sql`update warehouse.listings set status=${body.action === "approve" ? "active" : "rejected"},moderation_note=${note},updated_at=now() where id=${id}`;
      await sql`insert into warehouse.notifications(user_id,subject,body) values (${listing.seller_id},${body.action === "approve" ? "Your listing is live" : "Your listing needs changes"},${`${listing.title}: ${body.action === "approve" ? "approved and available in the marketplace." : "please edit and submit for review again."} ${note}`})`;
    } else {
      const input = listingSchema.parse(body);
      const images =
        await sql`select id from warehouse.images where id in ${sql(input.images)} and owner_id=${listing.seller_id} and (listing_id=${id} or listing_id is null) for update`;
      if (images.length !== input.images.length)
        throw new HttpError(400, "Please upload the photos again.");
      await sql`update warehouse.listings set title=${input.title},description=${input.description},price_cents=${input.price_cents},category=${input.category},condition=${input.condition},suburb=${input.suburb},postcode=${input.postcode},status='pending',moderation_note=null,updated_at=now() where id=${id}`;
      await sql`update warehouse.images set listing_id=null where listing_id=${id}`;
      await sql`update warehouse.images set listing_id=${id} where id in ${sql(input.images)}`;
      await sql`insert into warehouse.notifications(user_id,subject,body) select id,'Updated listing to review',${`${input.title} was edited and needs approval.`} from warehouse.users where role='superadmin' and not suspended`;
    }
    await sql`insert into warehouse.audit_log(actor_id,action,target_id) values (${user.id},${["archive", "approve", "reject"].includes(body.action) ? body.action : "edit_listing"},${id})`;
  });
  after(flushNotifications);
  return NextResponse.json({ ok: true });
});
