import { LoaderCircle } from "lucide-react";
export default function Loading() {
  return (
    <main id="main" className="page-shell">
      <div className="empty-state" role="status">
        <LoaderCircle className="spin" size={30} />
        <p>Opening the warehouse…</p>
      </div>
    </main>
  );
}
