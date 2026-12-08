import "server-only";
import { db } from "./db";
import { listingCutoff, type Listing, type User, type Purchase } from "./types";
export async function getListings(
  scope: string,
  user: User | null,
  query: URLSearchParams,
) {
  const sql = db();
  const own =
    scope === "mine" && user && ["seller", "superadmin"].includes(user.role);
  const admin = scope === "admin" && user?.role === "superadmin";
  const saved = scope === "saved" && user;
  const category = query.get("category") || "",
    search = (query.get("q") || "").slice(0, 100).trim(),
    state = query.get("state") || "";
  const condition = query.get("condition") || "";
  const cutoff = listingCutoff(query.get("period"));
  const offset = Math.min(
    100000,
    Math.max(0, Math.trunc(Number(query.get("offset") || 0)) || 0),
  );
  return sql<
    Listing[]
  >`select l.id, l.seller_id, l.title, l.description, l.category, l.condition, l.suburb, l.postcode, l.state, l.status, l.created_at,
    ${own || admin ? sql`l.moderation_note` : sql`null`} as moderation_note, u.name as seller_name,
    coalesce((select array_agg('/api/images/'||i.id order by i.created_at) from warehouse.images i where i.listing_id=l.id), '{}') as images,
    exists(select 1 from warehouse.saved_items s where s.listing_id=l.id and s.user_id=${user?.id || null}) as saved
    from warehouse.listings l join warehouse.users u on u.id=l.seller_id
    where ${admin ? sql`true` : own ? sql`l.seller_id=${user!.id}` : sql`l.status='active' and l.price_cents=0 and not u.suspended`}
    and ${saved ? sql`exists(select 1 from warehouse.saved_items s where s.listing_id=l.id and s.user_id=${user!.id})` : sql`true`}
    and (${category}='' or l.category=${category}) and (${condition}='' or l.condition=${condition})
    and (${state}='' or l.state=${state})
    and (${search}='' or l.title ilike ${"%" + search + "%"} or l.description ilike ${"%" + search + "%"})
    and ${cutoff ? sql`l.created_at >= ${cutoff}::timestamptz` : sql`true`}
    order by l.created_at desc, l.id desc limit 24 offset ${offset}`;
}
export async function getListing(id: string, user: User | null) {
  const [listing] = await db()<
    Listing[]
  >`select l.id, l.seller_id, l.title, l.description, l.category, l.condition, l.suburb, l.postcode, l.state, l.status, l.created_at, u.name as seller_name,
    coalesce((select array_agg('/api/images/'||i.id order by i.created_at) from warehouse.images i where i.listing_id=l.id), '{}') as images
    from warehouse.listings l join warehouse.users u on u.id=l.seller_id
    where l.id=${id} and ((l.status='active' and l.price_cents=0 and not u.suspended) or l.seller_id=${user?.id || null} or ${user?.role === "superadmin"})`;
  return listing;
}
export async function getPurchases(user: User) {
  const sql = db();
  return sql<
    Purchase[]
  >`select p.id, p.listing_id, p.status, p.buyer_note, p.collection_details, p.created_at, l.title, b.name as buyer_name, b.email as buyer_email, s.name as seller_name, s.email as seller_email,
    (select '/api/images/'||i.id from warehouse.images i where i.listing_id=l.id order by i.created_at limit 1) as image
    from warehouse.purchases p join warehouse.listings l on l.id=p.listing_id join warehouse.users b on b.id=p.buyer_id join warehouse.users s on s.id=p.seller_id
    where ${user.role === "superadmin" ? sql`true` : user.role === "seller" ? sql`p.seller_id=${user.id}` : sql`p.buyer_id=${user.id}`}
    order by p.created_at desc limit 200`;
}
