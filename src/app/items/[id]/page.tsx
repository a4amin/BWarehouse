import { notFound } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { getListing } from "@/lib/queries";
import { getDemoListings } from "@/lib/demo";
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
    const item = getDemoListings().find((x) => x.id === id);
    if (!item) notFound();
    return <ItemDetail item={item} user={null} demo />;
  }
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  let item: Listing | undefined,
    user = null,
    error = false;
  try {
    user = await currentUser();
    item = await getListing(id, user);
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
