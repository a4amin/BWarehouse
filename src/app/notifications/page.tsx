import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { Notifications } from "@/components/notifications";
export const metadata = { title: "Notifications" };
export default async function NotificationsPage() {
  if (!(await currentUser())) redirect("/sign-in?next=/notifications");
  return <Notifications />;
}
