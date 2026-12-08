import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, HandHeart, PackageOpen } from "lucide-react";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  if ((await searchParams).preview === "1") redirect("/receive?preview=1");

  return (
    <main id="main">
      <section className="hero">
        <div className="shell hero-grid">
          <div className="hero-copy">
            <div className="eyebrow">
              <span /> Bakhtar Online Community Warehouse
            </div>
            <h1>Donate or receive essential items</h1>
            <p>
              Share furniture, clothing and household essentials, or find
              donated items for yourself or your family. All items are free.
            </p>
            <Link className="text-link" href="/how-it-works">
              How the warehouse works <ArrowRight size={16} />
            </Link>
          </div>
          <div className="hero-photo">
            <img
              src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=90"
              alt="A living room furnished with a sofa, chairs and household essentials"
              fetchPriority="high"
            />
          </div>
        </div>
      </section>

      <section
        className="shell warehouse-paths"
        id="browse"
        aria-label="Choose what you need"
      >
        <article className="warehouse-path">
          <div className="warehouse-path-icon">
            <HandHeart size={26} />
          </div>
          <div className="warehouse-path-copy">
            <h2>Donate an item</h2>
            <p>
              Add photos and a description. Bakhtar reviews your donation before
              it becomes available for someone to request.
            </p>
            <Link href="/donate" className="button button-primary">
              Start a donation <ArrowRight size={16} />
            </Link>
          </div>
        </article>
        <article className="warehouse-path warehouse-path-receive">
          <div className="warehouse-path-icon">
            <PackageOpen size={26} />
          </div>
          <div className="warehouse-path-copy">
            <h2>Receive an item</h2>
            <p>
              Browse available items, request what you need and arrange
              collection with the donor.
            </p>
            <Link href="/receive" className="button button-navy">
              Browse donated items <ArrowRight size={16} />
            </Link>
          </div>
        </article>
      </section>

      <section className="shell community-banner">
        <div className="community-icon">
          <HandHeart size={42} />
        </div>
        <div>
          <h2>
            More than donated items.
            <br />A community committed to helping others.
          </h2>
          <p>
            Every contribution helps provide practical support to individuals
            and families facing hardship.
          </p>
        </div>
        <Link href="/how-it-works" className="button button-white">
          See how it works <ArrowRight size={17} />
        </Link>
      </section>
    </main>
  );
}
