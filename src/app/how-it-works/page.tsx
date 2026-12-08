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
      <section className="faq" aria-labelledby="warehouse-questions">
        <h2 id="warehouse-questions">Q &amp; A</h2>
        <details>
          <summary>How do I sign in?</summary>
          <p>
            To register, enter your name and email, then select Donor or
            Receiver. If you already have an account, sign in with your
            registered email address. We’ll send you a six-digit code that
            expires in 10 minutes.
          </p>
        </details>
        <details>
          <summary>What information is public?</summary>
          <p>
            Visitors can see your listing, the name you provide, your state,
            suburb and postcode. We share your email address with the other
            party only after a collection request is made. Collection details
            are visible only to the Donor, Receiver and Admin. For your privacy,
            keep your home address and phone number out of public listings.
          </p>
        </details>
        <details>
          <summary>Can I cancel a request?</summary>
          <p>
            Yes. Open My requests to cancel before collection is complete.
            Donors can also cancel if collection can’t go ahead. Cancelling
            makes the item available again.
          </p>
        </details>
        <details>
          <summary>Safe Giving &amp; Receiving</summary>
          <p>
            Our community is built on respect and trust. Protect your personal
            information, never share your sign-in code, and arrange collection
            in a safe place. If you have concerns about a listing or a user,
            contact Bakhtar at{" "}
            <a href="mailto:info@bakhtar.org.au">info@bakhtar.org.au</a> and
            include the item link if available.
          </p>
        </details>
        <details>
          <summary>What Can I Donate?</summary>
          <p>
            You can donate clean, safe and usable items you have the right to
            give away, such as furniture, household goods, clothing, books, toys
            and other everyday essentials.
          </p>
          <p>
            <strong>Do not list</strong> weapons, alcohol, medicines, illegal
            items, recalled products or anything unsafe. Bakhtar may decline or
            remove unsuitable listings to help keep the community safe.
          </p>
        </details>
        <details>
          <summary>Who manages the warehouse?</summary>
          <p>
            Bakhtar’s Admin reviews listings and can view collection requests
            and Donor and Receiver accounts. Contact{" "}
            <a href="mailto:info@bakhtar.org.au">info@bakhtar.org.au</a> for
            account help or warehouse concerns.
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
