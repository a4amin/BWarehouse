import { DonationItems } from "@/components/donation-items";
import { currentUser } from "@/lib/auth";
import { getListings } from "@/lib/queries";
import { getDemoListings } from "@/lib/demo";
import type { Listing } from "@/lib/types";

export const metadata = { title: "Receive donated items" };

export default async function ReceivePage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const demo = (await searchParams).preview === "1";
  let user = null;
  let listings: Listing[] = [];
  let unavailable = false;
  try {
    user = await currentUser();
    if (!demo)
      listings = await getListings("browse", user, new URLSearchParams());
  } catch {
    unavailable = true;
  }

  return (
    <DonationItems
      initialListings={demo ? getDemoListings() : listings}
      user={user}
      demo={demo}
      unavailable={unavailable && !demo}
    />
  );
}
