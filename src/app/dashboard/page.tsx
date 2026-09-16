import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { Dashboard } from "@/components/dashboard";
export const metadata = { title: "My account" };
export default async function DashboardPage() {
  const user = await currentUser();
  if (!user) redirect("/sign-in?next=/dashboard");
  return <Dashboard user={user} />;
}
