import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { currentUser } from "@/lib/auth";
import "./globals.css";
export const metadata: Metadata = {
  title: {
    default: "Virtual Warehouse | Bakhtar Community",
    template: "%s | Bakhtar Virtual Warehouse",
  },
  description:
    "Buy, sell and give pre-loved items a new home. The community marketplace from Bakhtar, with cash on collection.",
  icons: { icon: "/icon.png" },
};
export const dynamic = "force-dynamic";
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let user = null;
  try {
    user = await currentUser();
  } catch {
    /* Public browsing still works during an account-service outage. */
  }
  return (
    <html lang="en-AU">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Header user={user} />
        {children}
        <Footer />
      </body>
    </html>
  );
}
