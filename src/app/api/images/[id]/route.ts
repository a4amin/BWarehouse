import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { route, HttpError } from "@/lib/http";
import { uuid } from "@/lib/validation";
export const GET = route(async (request) => {
  const id = uuid.parse(new URL(request.url).pathname.split("/").at(-1)),
    user = await currentUser();
  const [image] =
    await db()`select i.data,i.content_type from warehouse.images i left join warehouse.listings l on l.id=i.listing_id join warehouse.users u on u.id=i.owner_id where i.id=${id} and ((l.status in ('active','reserved','sold') and not u.suspended) or i.owner_id=${user?.id || null} or ${user?.role === "superadmin"} or exists(select 1 from warehouse.purchases p where p.listing_id=l.id and p.buyer_id=${user?.id || null}))`;
  if (!image) throw new HttpError(404, "Image not found.");
  return new Response(new Uint8Array(image.data), {
    headers: {
      "Content-Type": image.content_type,
      "Cache-Control": "private, max-age=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
});
