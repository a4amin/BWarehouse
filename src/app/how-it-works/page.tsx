import Link from "next/link";
import { ArrowRight, HandHeart } from "lucide-react";
export const metadata = { title: "How it works" };
export default function HowItWorks() {
  return (
    <main id="main" className="page-shell">
      <div className="page-heading">
        <div>
          <div className="eyebrow red">LESS CLUTTER. MORE CONNECTION.</div>
          <h1>From your home to theirs.</h1>
          <p>
            A simple way to buy, sell and give within the Bakhtar community.
          </p>
        </div>
        <HandHeart size={42} color="#ea1f25" />
      </div>
      <div className="steps">
        <article className="step-card">
          <div className="step-number">01 / FIND OR SHARE</div>
          <h2>There’s a good home for it.</h2>
          <p>
            Browse everyday items, or create a seller account and add a listing.
            Use real photos and describe the item honestly. Bakhtar reviews
            listings before they go live.
          </p>
        </article>
        <article className="step-card">
          <div className="step-number">02 / MAKE A CONNECTION</div>
          <h2>A little hello goes a long way.</h2>
          <p>
            Buyers request an item and can include a collection message. It’s
            reserved while the seller confirms a place and time. Both people
            receive an email update.
          </p>
        </article>
        <article className="step-card">
          <div className="step-number">03 / A NEW CHAPTER</div>
          <h2>Collect it. Put it to good use.</h2>
          <p>
            Check the item in person and pay the agreed amount in cash. Free
            items are always free. The seller marks the purchase complete after
            collection.
          </p>
        </article>
      </div>
      <div className="notice">
        Cash on collection only. This website does not process card payments,
        take deposits or arrange delivery.
      </div>
      <section className="faq">
        <h2>A few helpful things to know</h2>
        <details>
          <summary>How do I sign in?</summary>
          <p>
            Enter your name and email and choose Buyer or Seller. We’ll send a
            six-digit sign-in code from bakhtar@zlink.com.au. Codes expire after
            10 minutes. Existing accounts keep their current account type.
          </p>
        </details>
        <details>
          <summary>Can I give something away for free?</summary>
          <p>
            Yes. Enter a price of $0 when creating a listing. Your item will
            appear as “Free to a good home” and can be found with the free-items
            filter.
          </p>
        </details>
        <details>
          <summary>What information is public?</summary>
          <p>
            Your listing, first and last name as provided, suburb and postcode
            are visible to marketplace visitors. Your email is shared with the
            other party after a purchase request. Exact collection details are
            only visible to the buyer, seller and SuperAdmin. Keep your home
            address and phone number out of public listings.
          </p>
        </details>
        <details>
          <summary>Can I cancel a request?</summary>
          <p>
            Yes. Before completion, open My purchases and cancel your request.
            The item becomes available again. Sellers can also cancel if the
            collection cannot go ahead.
          </p>
        </details>
        <details>
          <summary>How do I stay safe?</summary>
          <p>
            Inspect items before handing over cash. Meet in a suitable place and
            bring someone along if you need help collecting. Never share your
            sign-in code. If a listing concerns you, contact Bakhtar at
            info@bakhtar.org.au with the item link.
          </p>
        </details>
        <details>
          <summary>What can I list?</summary>
          <p>
            List safe everyday goods you own and have the right to sell:
            furniture, household items, clothing, books and similar goods. Do
            not list weapons, alcohol, medicines, illegal goods, recalled
            products or unsafe items. Bakhtar may decline or remove unsuitable
            listings.
          </p>
        </details>
        <details>
          <summary>Who manages the warehouse?</summary>
          <p>
            Bakhtar’s SuperAdmin reviews listings and can view purchase records
            and buyer and seller accounts. Contact info@bakhtar.org.au for
            account help or marketplace concerns.
          </p>
        </details>
      </section>
      <Link className="button button-primary" href="/">
        Find your next good thing <ArrowRight size={17} />
      </Link>
    </main>
  );
}
