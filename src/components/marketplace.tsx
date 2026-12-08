"use client";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import {
  Search,
  MapPin,
  ArrowRight,
  Plus,
  Heart,
  SlidersHorizontal,
  X,
  HandHeart,
  Recycle,
  PackageOpen,
  LoaderCircle,
} from "lucide-react";
import {
  categories,
  conditions,
  states,
  stateCodes,
  listingPeriods,
  listingCutoff,
  type Listing,
  type User,
} from "@/lib/types";
import { categoryIcons } from "./icons";
import { api } from "@/lib/client";
export function Marketplace({
  initialListings,
  user,
  demo = false,
  unavailable = false,
  savedOnly = false,
}: {
  initialListings: Listing[];
  user: User | null;
  demo?: boolean;
  unavailable?: boolean;
  savedOnly?: boolean;
}) {
  const [listings, setListings] = useState(initialListings),
    [category, setCategory] = useState(""),
    [q, setQ] = useState(""),
    [state, setState] = useState(""),
    [condition, setCondition] = useState(""),
    [period, setPeriod] = useState("all");
  const hasFilters = !!(
    category ||
    q ||
    state ||
    condition ||
    period !== "all"
  );
  const [filterOpen, setFilterOpen] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(
      unavailable
        ? "The warehouse is temporarily unavailable. Please try again shortly."
        : "",
    ),
    [hasMore, setHasMore] = useState(initialListings.length === 24),
    [toast, setToast] = useState("");
  const first = useRef(true),
    generation = useRef(0);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (demo) {
      const cutoff = listingCutoff(period);
      const data = initialListings.filter(
        (x) =>
          (!category || x.category === category) &&
          (!condition || x.condition === condition) &&
          (!q ||
            `${x.title} ${x.description}`
              .toLowerCase()
              .includes(q.toLowerCase())) &&
          (!state || x.state === state) &&
          (!cutoff || x.created_at >= cutoff),
      );
      setListings(data);
      return;
    }
    const current = ++generation.current,
      controller = new AbortController();
    const timer = setTimeout(async () => {
      setBusy(true);
      setError("");
      try {
        const params = new URLSearchParams({
          category,
          q,
          state,
          condition,
          period,
          scope: savedOnly ? "saved" : "browse",
        });
        const data = await api<{ listings: Listing[]; hasMore: boolean }>(
          `/api/listings?${params}`,
          { signal: controller.signal },
        );
        if (current === generation.current) {
          setListings(data.listings);
          setHasMore(data.hasMore);
        }
      } catch (e) {
        if (!controller.signal.aborted) setError((e as Error).message);
      } finally {
        if (current === generation.current) setBusy(false);
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [category, q, state, condition, period, demo, initialListings, savedOnly]);
  async function more() {
    setBusy(true);
    try {
      const params = new URLSearchParams({
        category,
        q,
        state,
        condition,
        period,
        scope: savedOnly ? "saved" : "browse",
        offset: String(listings.length),
      });
      const data = await api<{ listings: Listing[]; hasMore: boolean }>(
        `/api/listings?${params}`,
      );
      setListings([...listings, ...data.listings]);
      setHasMore(data.hasMore);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function save(item: Listing) {
    if (demo) {
      setToast(
        "Example listings cannot be saved. Browse the live warehouse to save items.",
      );
      return;
    }
    if (!user) {
      window.location.href = "/sign-in?next=/saved";
      return;
    }
    try {
      await api("/api/saved", {
        method: "POST",
        body: JSON.stringify({ listing_id: item.id, saved: !item.saved }),
      });
      setListings(
        listings
          .map((x) => (x.id === item.id ? { ...x, saved: !x.saved } : x))
          .filter((x) => !savedOnly || x.saved),
      );
      setToast(item.saved ? "Removed from saved items" : "Saved for later");
    } catch (e) {
      setError((e as Error).message);
    }
  }
  function clear() {
    setCategory("");
    setQ("");
    setState("");
    setCondition("");
    setPeriod("all");
  }
  return (
    <main id="main">
      {demo && (
        <div className="preview-banner">
          Design preview · These are example items, not live listings.{" "}
          <Link href="/">
            Go to live warehouse <ArrowRight size={14} />
          </Link>
        </div>
      )}
      {!savedOnly && (
        <section className="hero">
          <div className="shell hero-grid">
            <div className="hero-copy">
              <div className="eyebrow">
                <span /> Bakhtar Online Community Warehouse
              </div>
              <h1>Turning donations into meaningful support.</h1>
              <p>
                Providing essential household goods, furniture, clothing and
                community resources to individuals and families who need them
                most.
              </p>
              <div className="hero-actions">
                <a className="button button-primary" href="#browse">
                  Explore the warehouse <ArrowRight size={17} />
                </a>
                <Link className="text-link" href="/sell">
                  Give your donation a new home <ArrowUp />
                </Link>
              </div>
              <div className="hero-note">
                <span className="small-heart">
                  <HandHeart size={18} />
                </span>{" "}
                A little less waste. A lot more possibility.
              </div>
            </div>
            <div className="hero-visual">
              <div className="hero-photo">
                <img
                  src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=90"
                  alt="A welcoming home with a comfortable sofa, natural wood and greenery"
                  fetchPriority="high"
                />
                <div className="photo-caption">
                  <span className="caption-dot" /> GOOD FINDS. BETTER
                  CONNECTIONS.
                </div>
              </div>
              <div className="community-stamp">
                <HandHeart size={25} />
                <span>
                  From one home
                  <br />
                  <strong>to another.</strong>
                </span>
                <Heart className="stamp-heart" size={17} />
              </div>
              <span className="hero-cross">✳</span>
            </div>
          </div>
        </section>
      )}
      <div className="trust-strip">
        <div className="shell">
          <span>
            <HandHeart /> Community comes first
          </span>
          <span>
            <Recycle /> More reuse. Less waste.
          </span>
          <Link href="/how-it-works">
            A better way to donate and receive donations{" "}
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
      <section className="shell market-section" id="browse">
        <div className="section-title">
          <div>
            <div className="eyebrow red">
              {savedOnly ? "YOUR COLLECTION" : "FIND YOUR NEXT GOOD THING"}
            </div>
            <h2>
              {savedOnly ? "Saved for later" : "Explore the warehouse"}
              <span className="heading-dot">.</span>
            </h2>
          </div>
          <span className="local-label">
            <MapPin size={16} /> Local finds. Lasting impact.
          </span>
        </div>
        <div className="market-layout">
          <aside className={`filters ${filterOpen ? "filters-open" : ""}`}>
            <div className="filter-heading">
              <strong>Browse categories</strong>
              <button
                className="icon-button filter-close"
                aria-label="Close filters"
                onClick={() => setFilterOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="category-list">
              {["All items", ...categories].map((c) => {
                const Icon = categoryIcons[c];
                return (
                  <button
                    key={c}
                    className={
                      (category || "All items") === c ? "selected" : ""
                    }
                    onClick={() => {
                      setCategory(c === "All items" ? "" : c);
                      setFilterOpen(false);
                    }}
                  >
                    <Icon size={19} />
                    {c}
                    {(category || "All items") === c && (
                      <span className="selection-dot" />
                    )}
                  </button>
                );
              })}
            </div>
            <div className="filter-fields">
              <label>
                State
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                >
                  <option value="">All states and territories</option>
                  {stateCodes.map((code) => (
                    <option key={code} value={code}>
                      {states[code]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Condition
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                >
                  <option value="">Any condition</option>
                  {conditions.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              {hasFilters && (
                <button className="text-link" onClick={clear}>
                  Clear all filters <X size={14} />
                </button>
              )}
            </div>
            <div className="share-card">
              <HandHeart size={28} />
              <h3>Your donation can make a real difference.</h3>
              <p>
                Help individuals and families access the essentials they need.
              </p>
              <Link href="/sell">
                Donate an item <Plus size={16} />
              </Link>
            </div>
          </aside>
          <div className="market-results">
            <div className="search-row">
              <div className="search-box">
                <Search size={20} />
                <input
                  aria-label="Search the warehouse"
                  placeholder="What are you looking for?"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
                {q && (
                  <button aria-label="Clear search" onClick={() => setQ("")}>
                    <X size={17} />
                  </button>
                )}
              </div>
              <button
                className="button button-outline filter-toggle"
                onClick={() => setFilterOpen(!filterOpen)}
              >
                <SlidersHorizontal size={18} /> Filters
              </button>
            </div>
            <div className="results-toolbar">
              <span>
                {busy ? (
                  <>
                    <LoaderCircle className="spin" size={14} /> Finding items…
                  </>
                ) : (
                  `${listings.length}${hasMore && !demo ? "+" : ""} ${category ? category.toLowerCase() : "items"}${demo ? " · examples" : ""}`
                )}
              </span>
              <label>
                Sort by{" "}
                <select
                  aria-label="Listing date range"
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                >
                  {listingPeriods.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {error && (
              <div role="alert" className="error">
                {error}
              </div>
            )}
            <div className="listing-grid" aria-busy={busy}>
              {listings.map((item) => (
                <article className="listing-card" key={item.id}>
                  <div className="listing-photo">
                    <Link
                      href={
                        demo
                          ? `/items/${item.id}?preview=1`
                          : `/items/${item.id}`
                      }
                      aria-label={`View ${item.title}`}
                    >
                      <img
                        src={item.images[0] || "/placeholder.svg"}
                        alt={item.title}
                        loading="lazy"
                      />
                    </Link>
                    <span className="condition-badge">{item.condition}</span>
                    <button
                      className={`save-button ${item.saved ? "is-saved" : ""}`}
                      aria-label={`${item.saved ? "Unsave" : "Save"} ${item.title}`}
                      aria-pressed={!!item.saved}
                      onClick={() => save(item)}
                    >
                      <Heart
                        size={18}
                        fill={item.saved ? "currentColor" : "none"}
                      />
                    </button>
                  </div>
                  <div className="listing-info">
                    <Link
                      href={
                        demo
                          ? `/items/${item.id}?preview=1`
                          : `/items/${item.id}`
                      }
                    >
                      <h3>{item.title}</h3>
                    </Link>
                    <p>
                      <MapPin size={13} />
                      {item.suburb}, {item.state} <span>·</span>{" "}
                      {demo ? "Example" : "Collection"}
                    </p>
                  </div>
                </article>
              ))}
            </div>
            {!listings.length && !busy && !error && (
              <div className="empty-state">
                <PackageOpen size={46} />
                <h3>
                  {hasFilters
                    ? "No items match just yet"
                    : savedOnly
                      ? "Keep your favourites close"
                      : "Every donation has the power to change a life."}
                </h3>
                <p>
                  {hasFilters
                    ? "Try another category or clear your filters."
                    : savedOnly
                      ? "Tap the heart on an item to save it here."
                      : "Help provide essential items to individuals and families across our community."}
                </p>
                {hasFilters ? (
                  <button className="button button-outline" onClick={clear}>
                    Clear filters
                  </button>
                ) : (
                  <Link
                    className="button button-primary"
                    href={savedOnly ? "/" : "/sell"}
                  >
                    {savedOnly
                      ? "Browse the warehouse"
                      : "Donate the first item"}
                    <ArrowRight size={16} />
                  </Link>
                )}
              </div>
            )}
            {hasMore && !demo && (
              <div className="load-more">
                <button
                  className="button button-outline"
                  onClick={more}
                  disabled={busy}
                >
                  Load more items
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
      <section className="shell community-banner">
        <div className="community-icon">
          <HandHeart size={42} />
        </div>
        <div>
          <div className="eyebrow">
            Generosity in action. Impact in every donation.
          </div>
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
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </main>
  );
}
function ArrowUp() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M7 17 17 7M7 7h10v10" />
    </svg>
  );
}
