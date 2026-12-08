import { NextResponse } from "next/server";
import { after } from "next/server";
import { currentUser, requireUser, rateLimit } from "@/lib/auth";
import { db } from "@/lib/db";
import { route, HttpError } from "@/lib/http";
import { listingSchema } from "@/lib/validation";
import { getListings } from "@/lib/queries";
import { flushNotifications } from "@/lib/mail";
export const GET = route(async (request) => {
  const params = new URL(request.url).searchParams;
  const scope = params.get("scope") || "browse";
  const user =
    scope === "browse"
      ? await currentUser()
      : await requireUser(scope === "admin" ? ["superadmin"] : undefined);
  const listings = await getListings(scope, user, params);
  return NextResponse.json({ listings, hasMore: listings.length === 24 });
});
export const POST = route(async (request) => {
  const user = await requireUser(["seller", "superadmin"]);
  await rateLimit(`listing:${user.id}`, 30, 3600);
  const input = listingSchema.parse(await request.json());
  const listing = await db().begin(async (sql) => {
    const images =
      await sql`select id from warehouse.images where id in ${sql(input.images)} and owner_id=${user.id} and listing_id is null for update`;
    if (images.length !== input.images.length)
      throw new HttpError(400, "Please upload the photos again.");
    const [created] =
      await sql`insert into warehouse.listings(seller_id,title,description,price_cents,category,condition,suburb,postcode,state) values (${user.id},${input.title},${input.description},0,${input.category},${input.condition},${input.suburb},${input.postcode},${input.state}) returning id`;
    await sql`update warehouse.images set listing_id=${created.id} where id in ${sql(input.images)}`;
    await sql`insert into warehouse.notifications(user_id,subject,body) select id,'New listing to review',${`${input.title} is waiting for approval. Open your SuperAdmin dashboard to review it.`} from warehouse.users where role='superadmin' and not suspended`;
    return created;
  });
  after(flushNotifications);
  return NextResponse.json({ listing }, { status: 201 });
});
