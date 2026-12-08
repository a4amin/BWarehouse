import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { ListingForm } from "@/components/listing-form";
import Link from "next/link";
export const metadata = { title: "Donate an item" };
export default async function DonatePage() {
  const user = await currentUser();
  if (!user) redirect("/sign-in?role=donor&next=/donate");
  if (user.role === "buyer")
    return (
      <main id="main" className="page-shell">
        <div className="empty-state">
          <h1>A donor account is needed</h1>
          <p>
            You’re signed in as a receiver. Contact Bakhtar if you’d like to
            change your account type.
          </p>
          <Link href="/dashboard" className="button button-primary">
            My account
          </Link>
        </div>
      </main>
    );
  return <ListingForm />;
}
