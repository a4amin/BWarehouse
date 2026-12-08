import { redirect, notFound } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { ListingForm } from "@/components/listing-form";
import type { Listing } from "@/lib/types";
export default async function EditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params,
    user = await currentUser();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  if (!user) redirect(`/sign-in?next=/donate/${id}`);
  const [item] = await db()<
    Listing[]
  >`select l.*,coalesce((select array_agg('/api/images/'||i.id order by i.created_at) from warehouse.images i where i.listing_id=l.id),'{}') as images from warehouse.listings l where l.id=${id} and l.seller_id=${user.id}`;
  if (!item || ["sold", "reserved"].includes(item.status)) notFound();
  return <ListingForm item={item} />;
}
