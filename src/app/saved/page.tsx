import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { getListings } from "@/lib/queries";
import { Marketplace } from "@/components/marketplace";
export const metadata = { title: "Saved items" };
export default async function SavedPage() {
  const user = await currentUser();
  if (!user) redirect("/sign-in?next=/saved");
  const listings = await getListings("saved", user, new URLSearchParams());
  return <Marketplace initialListings={listings} user={user} savedOnly />;
}
