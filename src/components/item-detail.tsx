"use client";
import Link from "next/link";
import { useState } from "react";
import {
  MapPin,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  LoaderCircle,
} from "lucide-react";
import { money, type Listing, type User } from "@/lib/types";
import { api } from "@/lib/client";
export function ItemDetail({
  item,
  user,
  demo = false,
}: {
  item: Listing;
  user: User | null;
  demo?: boolean;
}) {
  const [photo, setPhoto] = useState(0),
    [note, setNote] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [done, setDone] = useState(false);
  async function reserve(e: React.FormEvent) {
    e.preventDefault();
    if (demo) return;
    setBusy(true);
    setError("");
    try {
      await api("/api/purchases", {
        method: "POST",
        body: JSON.stringify({ listing_id: item.id, buyer_note: note }),
      });
      setDone(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main id="main" className="page-shell">
      <div className="breadcrumbs">
        <Link href={demo ? "/?preview=1" : "/"}>Marketplace</Link>
        <ChevronRight size={12} />
        <span>{item.category}</span>
        <ChevronRight size={12} />
        <span>{item.title}</span>
      </div>
      {demo && (
        <div className="notice" style={{ marginBottom: 22 }}>
          This is an example item in the design preview. It cannot be purchased.
        </div>
      )}
      <div className="detail-layout">
        <div>
          <img
            className="detail-image"
            src={item.images[photo] || "/placeholder.svg"}
            alt={item.title}
          />
          {item.images.length > 1 && (
            <div className="thumbnails">
              {item.images.map((src, i) => (
                <button
                  className={i === photo ? "active" : ""}
                  key={src}
                  aria-label={`View photo ${i + 1}`}
                  onClick={() => setPhoto(i)}
                >
                  <img src={src} alt={`${item.title}, photo ${i + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="detail-copy">
          <div className="eyebrow red">{item.category}</div>
          <h1>{item.title}</h1>
          <div className="detail-price">
            {money(item.price_cents)}
            {item.price_cents > 0 && <small>AUD · Cash on collection</small>}
          </div>
          <div className="detail-meta">
            <span className="tag">{item.condition}</span>
            <span className="tag">
              <MapPin size={13} />
              {item.suburb}, VIC {item.postcode}
            </span>
            <span className={`status status-${item.status}`}>
              {item.status === "active" ? "Available" : item.status}
            </span>
          </div>
          <p className="detail-description">{item.description}</p>
          <div className="seller-box">
            <div className="avatar">{item.seller_name.charAt(0)}</div>
            <div>
              <strong>{item.seller_name}</strong>
              <p>
                {demo ? "Example seller" : "Community seller"} · {item.suburb}
              </p>
            </div>
          </div>
          {error && (
            <div className="error" role="alert">
              {error}
            </div>
          )}
          {done ? (
            <div className="notice success">
              <CheckCircle2 size={23} />
              <h3 style={{ marginTop: 10 }}>Your request is on its way.</h3>
              <p>
                The seller will confirm collection details. You’ll receive an
                email when they respond.
              </p>
              <Link className="button button-navy" href="/dashboard">
                View my purchases <ArrowRight size={16} />
              </Link>
            </div>
          ) : demo ? (
            <Link className="button button-primary full-width" href="/">
              Browse live items <ArrowRight size={16} />
            </Link>
          ) : !user ? (
            <Link
              className="button button-primary full-width"
              href={`/sign-in?next=/items/${item.id}`}
            >
              Sign in to request this item <ArrowRight size={16} />
            </Link>
          ) : user.role === "buyer" && item.status === "active" ? (
            <form onSubmit={reserve} className="form-stack">
              <label className="field">
                Message to the seller (optional)
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Let them know when you could collect…"
                  maxLength={1000}
                />
              </label>
              <p className="form-help" style={{ margin: 0 }}>
                Requesting reserves this item for you and shares your name and
                email with the seller. You can cancel from My purchases.
              </p>
              <button
                className="button button-primary full-width"
                disabled={busy}
              >
                {busy ? <LoaderCircle className="spin" size={17} /> : null}{" "}
                Request to collect <ArrowRight size={16} />
              </button>
            </form>
          ) : (
            <Link
              className="button button-outline full-width"
              href="/dashboard"
            >
              Go to your {user.role === "buyer" ? "purchases" : "dashboard"}{" "}
              <ArrowRight size={16} />
            </Link>
          )}
          <p className="safety-note">
            <ShieldCheck size={17} />
            Check the item when you collect. Pay cash directly to the seller.
            Bakhtar does not collect online payments.
          </p>
        </div>
      </div>
    </main>
  );
}
