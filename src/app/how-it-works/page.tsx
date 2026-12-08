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
            Donate or request essential items through the Bakhtar community.
          </p>
        </div>
        <HandHeart size={42} color="#ea1f25" />
      </div>
      <div className="steps">
        <article className="step-card">
          <div className="step-number">01 / FIND OR SHARE</div>
          <h2>There’s a good home for it.</h2>
          <p>
            Browse donated goods, or register as a donor and list an item. Use
            real photos and describe the item honestly. Bakhtar reviews listings
            before they go live.
          </p>
        </article>
        <article className="step-card">
          <div className="step-number">02 / MAKE A CONNECTION</div>
          <h2>A little hello goes a long way.</h2>
          <p>
            Receivers request an item and can include a collection message. It’s
            reserved while the donor confirms a place and time. Both people
            receive an email update.
          </p>
        </article>
        <article className="step-card">
          <div className="step-number">03 / A NEW CHAPTER</div>
          <h2>Collect it. Put it to good use.</h2>
          <p>
            Collect your item at the agreed place and time. The donor marks the
            request complete after collection.
          </p>
        </article>
      </div>
      <div className="notice">
        All donated items are free. Arrange collection directly with the donor.
      </div>
      <section className="faq">
        <h2>A few helpful things to know</h2>
        <details>
          <summary>How do I sign in?</summary>
          <p>
            Sign in with your registered email address. If you’re new, register
            as a Receiver or Donor. We’ll send a six-digit code from
            bakhtar@zlink.com.au that expires after 10 minutes.
          </p>
        </details>
        <details>
          <summary>What information is public?</summary>
          <p>
            Your listing, first and last name as provided, state, suburb and
            postcode are visible to warehouse visitors. Your email is shared
            with the other party after a collection request. Exact collection
            details are only visible to the receiver, donor and SuperAdmin. Keep
            your home address and phone number out of public listings.
          </p>
        </details>
        <details>
          <summary>Can I cancel a request?</summary>
          <p>
            Yes. Before completion, open My requests and cancel your request.
            The item becomes available again. Donors can also cancel if the
            collection cannot go ahead.
          </p>
        </details>
        <details>
          <summary>How do I stay safe?</summary>
          <p>
            Meet in a suitable place and bring someone along if you need help
            collecting. Never share your sign-in code. If a listing concerns
            you, contact Bakhtar at info@bakhtar.org.au with the item link.
          </p>
        </details>
        <details>
          <summary>What can I list?</summary>
          <p>
            List safe everyday goods you own and have the right to donate:
            furniture, household items, clothing, books and similar goods. Do
            not list weapons, alcohol, medicines, illegal goods, recalled
            products or unsafe items. Bakhtar may decline or remove unsuitable
            listings.
          </p>
        </details>
        <details>
          <summary>Who manages the warehouse?</summary>
          <p>
            Bakhtar’s SuperAdmin reviews listings and can view collection
            requests and receiver and donor accounts. Contact
            info@bakhtar.org.au for account help or warehouse concerns.
          </p>
        </details>
      </section>
      <div className="warehouse-help-actions">
        <Link className="button button-primary" href="/donate">
          Donate an item <ArrowRight size={17} />
        </Link>
        <Link className="button button-outline" href="/receive">
          Browse donated items <ArrowRight size={17} />
        </Link>
      </div>
    </main>
  );
}
