import { notFound } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { demoListings } from "@/lib/demo";
import { ItemDetail } from "@/components/item-detail";
import type { Listing } from "@/lib/types";
export default async function ItemPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { id } = await params,
    { preview } = await searchParams;
  if (preview === "1") {
    const item = demoListings.find((x) => x.id === id);
    if (!item) notFound();
    return <ItemDetail item={item} user={null} demo />;
  }
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  let item: Listing | undefined,
    user = null,
    error = false;
  try {
    user = await currentUser();
    [item] = await db()<
      Listing[]
    >`select l.*,u.name as seller_name,coalesce((select array_agg('/api/images/'||i.id order by i.created_at) from warehouse.images i where i.listing_id=l.id),'{}') as images from warehouse.listings l join warehouse.users u on u.id=l.seller_id where l.id=${id} and ((l.status='active' and not u.suspended) or l.seller_id=${user?.id || null} or ${user?.role === "superadmin"})`;
  } catch {
    error = true;
  }
  if (error)
    return (
      <main id="main" className="page-shell">
        <div className="error">
          This item could not be loaded. Please try again shortly.
        </div>
      </main>
    );
  if (!item) notFound();
  return <ItemDetail item={item} user={user} />;
}
