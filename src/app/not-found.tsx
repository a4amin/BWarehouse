import Link from "next/link";
import { PackageOpen } from "lucide-react";
export default function NotFound() {
  return (
    <main id="main" className="page-shell">
      <div className="empty-state">
        <PackageOpen size={44} />
        <h1>This page has moved on.</h1>
        <p>
          The item may have been reserved, collected or removed. There could be
          another good find waiting for you.
        </p>
        <Link href="/" className="button button-primary">
          Back to the warehouse
        </Link>
      </div>
    </main>
  );
}
