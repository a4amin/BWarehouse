import Link from "next/link";
import { Heart, ArrowUpRight } from "lucide-react";
export function Footer() {
  return (
    <footer className="footer">
      <div className="shell footer-main">
        <div className="footer-brand">
          <img src="/bakhtar-logo.png" alt="Bakhtar Community Organisation" />
          <div>
            <strong>Good things deserve another chapter.</strong>
            <p>
              Connecting people, sharing resources, supporting our community.
            </p>
          </div>
        </div>
        <div>
          <Link href="/how-it-works">How it works</Link>
          <a href="https://bakhtar.org.au/contact-us/">
            Get in touch <ArrowUpRight size={13} />
          </a>
          <a href="https://bakhtar.org.au/wp-content/uploads/2025/08/Bakhtar-Privacy-Policy-2025.pdf">
            Privacy policy
          </a>
        </div>
      </div>
      <div className="shell footer-bottom">
        <span>© {new Date().getFullYear()} Bakhtar Community Organisation</span>
        <span>
          Made for our community <Heart size={13} />
        </span>
      </div>
    </footer>
  );
}
