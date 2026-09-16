import "server-only";
import { db } from "./db";
import type { Listing, User, Purchase } from "./types";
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
    search = (query.get("q") || "").slice(0, 100),
    suburb = (query.get("suburb") || "").slice(0, 80);
  const condition = query.get("condition") || "";
  const max = Math.min(
    10000000,
    Math.max(0, Number(query.get("max") || 10000000) || 0),
  );
  const offset = Math.min(
    100000,
    Math.max(0, Number(query.get("offset") || 0) || 0),
  );
  const order =
    query.get("sort") === "price-asc"
      ? sql`l.price_cents asc, l.created_at desc`
      : query.get("sort") === "price-desc"
        ? sql`l.price_cents desc, l.created_at desc`
        : sql`l.created_at desc`;
  return sql<Listing[]>`select l.*, u.name as seller_name,
    coalesce((select array_agg('/api/images/'||i.id order by i.created_at) from warehouse.images i where i.listing_id=l.id), '{}') as images,
    exists(select 1 from warehouse.saved_items s where s.listing_id=l.id and s.user_id=${user?.id || null}) as saved
    from warehouse.listings l join warehouse.users u on u.id=l.seller_id
    where ${admin ? sql`true` : own ? sql`l.seller_id=${user!.id}` : sql`l.status='active' and not u.suspended`}
    and ${saved ? sql`exists(select 1 from warehouse.saved_items s where s.listing_id=l.id and s.user_id=${user!.id})` : sql`true`}
    and (${category}='' or l.category=${category}) and (${condition}='' or l.condition=${condition})
    and (${suburb}='' or l.suburb ilike ${"%" + suburb + "%"} or l.postcode=${suburb})
    and (${search}='' or l.title ilike ${"%" + search + "%"} or l.description ilike ${"%" + search + "%"})
    and l.price_cents <= ${max} order by ${order} limit 24 offset ${offset}`;
}
export async function getPurchases(user: User) {
  const sql = db();
  return sql<
    Purchase[]
  >`select p.*, l.title, b.name as buyer_name, b.email as buyer_email, s.name as seller_name, s.email as seller_email,
    (select '/api/images/'||i.id from warehouse.images i where i.listing_id=l.id order by i.created_at limit 1) as image
    from warehouse.purchases p join warehouse.listings l on l.id=p.listing_id join warehouse.users b on b.id=p.buyer_id join warehouse.users s on s.id=p.seller_id
    where ${user.role === "superadmin" ? sql`true` : user.role === "seller" ? sql`p.seller_id=${user.id}` : sql`p.buyer_id=${user.id}`}
    order by p.created_at desc limit 200`;
}
