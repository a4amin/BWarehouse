import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { currentUser } from "@/lib/auth";
import "./globals.css";
export const metadata: Metadata = {
  title: {
    default: "Online Warehouse | Bakhtar Community",
    template: "%s | Bakhtar Online Warehouse",
  },
  description:
    "Donate or request essential household goods, furniture and clothing through the Bakhtar Online Community Warehouse.",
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
