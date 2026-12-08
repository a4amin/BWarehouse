import { Marketplace } from "@/components/marketplace";
import { currentUser } from "@/lib/auth";
import { getListings } from "@/lib/queries";
import { getDemoListings } from "@/lib/demo";
import type { Listing } from "@/lib/types";
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams,
    demo = params.preview === "1";
  let user = null,
    listings: Listing[] = [],
    unavailable = false;
  try {
    user = await currentUser();
    if (!demo)
      listings = await getListings("browse", user, new URLSearchParams());
  } catch {
    unavailable = true;
  }
  return (
    <Marketplace
      initialListings={demo ? getDemoListings() : listings}
      user={user}
      demo={demo}
      unavailable={unavailable && !demo}
    />
  );
}
