"use client";
import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import {
  Plus,
  ArrowRight,
  LogOut,
  PackageOpen,
  LoaderCircle,
  ExternalLink,
} from "lucide-react";
import { api } from "@/lib/client";
import { type User, type Listing, type Purchase } from "@/lib/types";
export function Dashboard({ user }: { user: User }) {
  const admin = user.role === "superadmin",
    seller = user.role === "seller";
  const [tab, setTab] = useState(
      user.role === "buyer" ? "purchases" : "listings",
    ),
    [listings, setListings] = useState<Listing[]>([]),
    [purchases, setPurchases] = useState<Purchase[]>([]),
    [users, setUsers] = useState<User[]>([]),
    [busy, setBusy] = useState(true),
    [error, setError] = useState(""),
    [working, setWorking] = useState(""),
    [notice, setNotice] = useState(""),
    [status, setStatus] = useState(""),
    [query, setQuery] = useState(""),
    [hasMore, setHasMore] = useState(false);
  const load = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      const results = await Promise.all([
        user.role === "buyer"
          ? Promise.resolve({ listings: [] as Listing[], hasMore: false })
          : api<{ listings: Listing[]; hasMore: boolean }>(
              `/api/listings?scope=${admin ? "admin" : "mine"}`,
            ),
        api<{ purchases: Purchase[] }>("/api/purchases"),
        admin
          ? api<{ users: User[] }>("/api/admin/users")
          : Promise.resolve({ users: [] as User[] }),
      ]);
      setListings(results[0].listings);
      setHasMore(results[0].hasMore);
      setPurchases(results[1].purchases);
      setUsers(results[2].users);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }, [admin, user.role]);
  useEffect(() => {
    void load();
  }, [load]);
  async function action(key: string, path: string, body: unknown) {
    setWorking(key);
    setError("");
    setNotice("");
    try {
      await api(path, { method: "PATCH", body: JSON.stringify(body) });
      setNotice("Changes saved.");
      await load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setWorking("");
    }
  }
  async function logout() {
    setWorking("logout");
    try {
      await api("/api/auth/logout", { method: "POST" });
      window.location.href = "/";
    } catch (e) {
      setError((e as Error).message);
      setWorking("");
    }
  }
  async function more() {
    setWorking("more");
    try {
      const data = await api<{ listings: Listing[]; hasMore: boolean }>(
        `/api/listings?scope=${admin ? "admin" : "mine"}&offset=${listings.length}`,
      );
      setListings([...listings, ...data.listings]);
      setHasMore(data.hasMore);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setWorking("");
    }
  }
  const filteredListings = listings.filter(
    (x) =>
      (!status || x.status === status) &&
      x.title.toLowerCase().includes(query.toLowerCase()),
  );
  const filteredPurchases = purchases.filter(
    (x) =>
      (!status || x.status === status) &&
      `${x.title} ${x.buyer_name} ${x.seller_name}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const accountUsers = users.filter(
    (x) =>
      x.role === (tab === "sellers" ? "seller" : "buyer") &&
      `${x.name} ${x.email}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <main id="main" className="page-shell">
      <div className="page-heading">
        <div>
          <div className="eyebrow red">
            {admin
              ? "SUPERADMIN"
              : seller
                ? "DONOR ACCOUNT"
                : "RECEIVER ACCOUNT"}
          </div>
          <h1>
            {admin
              ? "Your community, at a glance."
              : `Welcome, ${user.name.split(" ")[0]}.`}
          </h1>
          <p>
            {admin
              ? "Review listings, track collection requests and manage community accounts."
              : seller
                ? "Manage your listings and coordinate collection with receivers."
                : "Keep track of the things you’re giving a new home."}
          </p>
        </div>
        <div className="manage-actions" style={{ margin: 0 }}>
          {user.role !== "buyer" && (
            <Link className="button button-primary" href="/donate">
              <Plus size={16} /> Donate an item
            </Link>
          )}
          <button
            className="button button-outline"
            disabled={!!working}
            onClick={logout}
          >
            <LogOut size={15} /> Sign out
          </button>
        </div>
      </div>
      {admin && (
        <div className="stats-row">
          <div className="stat">
            <p>Listings loaded</p>
            <strong>
              {listings.length}
              {hasMore ? "+" : ""}
            </strong>
          </div>
          <div className="stat">
            <p>
              Collection requests
              {purchases.length === 200 ? " (latest 200)" : ""}
            </p>
            <strong>{purchases.length}</strong>
          </div>
          <div className="stat">
            <p>Receiver accounts</p>
            <strong>{users.filter((x) => x.role === "buyer").length}</strong>
          </div>
          <div className="stat">
            <p>Donor accounts</p>
            <strong>{users.filter((x) => x.role === "seller").length}</strong>
          </div>
        </div>
      )}
      <div
        className="dashboard-tabs"
        role="tablist"
        aria-label="Account sections"
      >
        {(admin
          ? [
              ["listings", "Item listings"],
              ["purchases", "Collection requests"],
              ["buyers", "Receiver accounts"],
              ["sellers", "Donor accounts"],
            ]
          : seller
            ? [
                ["listings", "My listings"],
                ["purchases", "Collection requests"],
              ]
            : [["purchases", "My requests"]]
        ).map(([value, label]) => (
          <button
            role="tab"
            aria-selected={tab === value}
            className={tab === value ? "active" : ""}
            key={value}
            onClick={() => {
              setTab(value);
              setStatus("");
              setQuery("");
            }}
          >
            {label}
          </button>
        ))}
        {!admin && (
          <Link
            href="/saved"
            className="text-link"
            style={{ padding: "12px 18px" }}
          >
            Saved items <ArrowRight size={13} />
          </Link>
        )}
      </div>
      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}
      {notice && (
        <div
          className="notice success"
          role="status"
          style={{ marginBottom: 20 }}
        >
          {notice}
        </div>
      )}
      <div className="search-row" style={{ marginBottom: 22 }}>
        <div className="search-box">
          <input
            aria-label="Search account records"
            placeholder={
              tab === "buyers" || tab === "sellers"
                ? "Search by name or email…"
                : "Search your records…"
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        {(tab === "listings" || tab === "purchases") && (
          <select
            aria-label="Filter by status"
            className="button button-outline"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All statuses</option>
            {(tab === "listings"
              ? [
                  "pending",
                  "active",
                  "reserved",
                  "sold",
                  "rejected",
                  "archived",
                ]
              : ["requested", "confirmed", "completed", "cancelled"]
            ).map((x) => (
              <option key={x} value={x}>
                {x === "sold" ? "Collected" : x}
              </option>
            ))}
          </select>
        )}
      </div>
      {busy ? (
        <div className="empty-state">
          <LoaderCircle className="spin" size={30} />
          <p>Loading your account…</p>
        </div>
      ) : tab === "listings" ? (
        <>
          <div className="manage-list">
            {filteredListings.map((item) => (
              <ListingRow
                key={item.id}
                item={item}
                admin={admin}
                user={user}
                working={working}
                action={action}
              />
            ))}
          </div>
          {!filteredListings.length && (
            <Empty
              title="No listings to show"
              text="New listings will appear here for review and management."
            />
          )}
          {hasMore && (
            <button
              className="button button-outline"
              onClick={more}
              disabled={!!working}
              style={{ marginTop: 20 }}
            >
              Load more listings
            </button>
          )}
        </>
      ) : tab === "purchases" ? (
        <>
          <div className="manage-list">
            {filteredPurchases.map((p) => (
              <PurchaseRow
                key={p.id}
                purchase={p}
                user={user}
                working={working}
                action={action}
              />
            ))}
          </div>
          {!filteredPurchases.length && (
            <Empty
              title="No collection requests to show"
              text={
                user.role === "buyer"
                  ? "Find something you love in the warehouse and request to collect it."
                  : "Collection requests will appear here when a receiver reserves an item."
              }
            />
          )}
        </>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ACCOUNT</th>
                <th>JOINED</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {accountUsers.map((account) => (
                <tr key={account.id}>
                  <td>
                    <strong>{account.name}</strong>
                    <small>{account.email}</small>
                  </td>
                  <td>
                    {account.created_at
                      ? new Date(account.created_at).toLocaleDateString("en-AU")
                      : ""}
                  </td>
                  <td>
                    <span
                      className={`status status-${account.suspended ? "suspended" : "active"}`}
                    >
                      {account.suspended ? "Suspended" : "Active"}
                    </span>
                  </td>
                  <td>
                    <button
                      className={`button ${account.suspended ? "button-outline" : "button-danger"}`}
                      disabled={!!working}
                      onClick={() =>
                        action(account.id, "/api/admin/users", {
                          id: account.id,
                          suspended: !account.suspended,
                        })
                      }
                    >
                      {account.suspended ? "Restore" : "Suspend"}
                    </button>
                  </td>
                </tr>
              ))}
              {!accountUsers.length && (
                <tr>
                  <td colSpan={4}>No accounts match this search.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
type Action = (key: string, path: string, body: unknown) => Promise<void>;
function ListingRow({
  item,
  admin,
  user,
  working,
  action,
}: {
  item: Listing;
  admin: boolean;
  user: User;
  working: string;
  action: Action;
}) {
  const [note, setNote] = useState(""),
    [review, setReview] = useState(false);
  return (
    <article className="manage-card">
      <img src={item.images[0] || "/placeholder.svg"} alt={item.title} />
      <div className="manage-card-content">
        <h3>{item.title}</h3>
        <span className={`status status-${item.status}`}>
          {item.status === "sold" ? "Collected" : item.status}
        </span>
        <p>
          {item.suburb}, {item.state} ·{" "}
          {admin ? item.seller_name : item.category}
        </p>
        {item.moderation_note && (
          <p>
            <strong>Review note:</strong> {item.moderation_note}
          </p>
        )}
        {review && (
          <div>
            <p style={{ whiteSpace: "pre-wrap" }}>{item.description}</p>
            <p>
              {item.condition} · {item.category} · {item.postcode}
            </p>
            <div className="thumbnails">
              {item.images.map((src) => (
                <a href={src} target="_blank" rel="noreferrer" key={src}>
                  <img src={src} alt={item.title} />
                </a>
              ))}
            </div>
            <label className="field">
              Review note
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Explain any changes needed…"
                maxLength={1000}
              />
            </label>
          </div>
        )}
        <div className="manage-actions">
          <Link className="button button-outline" href={`/items/${item.id}`}>
            View <ExternalLink size={12} />
          </Link>
          {admin && item.status === "pending" && (
            <>
              <button
                className="button button-outline"
                onClick={() => setReview(!review)}
              >
                {review ? "Close review" : "Review item"}
              </button>
              {review && (
                <>
                  <button
                    className="button button-navy"
                    disabled={!!working}
                    onClick={() =>
                      action(item.id, `/api/listings/${item.id}`, {
                        action: "approve",
                        note,
                      })
                    }
                  >
                    Approve listing
                  </button>
                  <button
                    className="button button-danger"
                    disabled={!!working || !note.trim()}
                    onClick={() =>
                      action(item.id, `/api/listings/${item.id}`, {
                        action: "reject",
                        note,
                      })
                    }
                  >
                    Request changes
                  </button>
                </>
              )}
            </>
          )}
          {!["reserved", "sold"].includes(item.status) && (
            <>
              {item.seller_id === user.id && (
                <Link
                  className="button button-outline"
                  href={`/donate/${item.id}`}
                >
                  Edit & resubmit
                </Link>
              )}
              {item.status !== "archived" && (
                <button
                  className="button button-outline"
                  disabled={!!working}
                  onClick={() =>
                    action(item.id, `/api/listings/${item.id}`, {
                      action: "archive",
                    })
                  }
                >
                  Archive
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  );
}
function PurchaseRow({
  purchase: p,
  user,
  working,
  action,
}: {
  purchase: Purchase;
  user: User;
  working: string;
  action: Action;
}) {
  const [details, setDetails] = useState(""),
    [confirm, setConfirm] = useState(false),
    [finish, setFinish] = useState(false),
    [cancel, setCancel] = useState(false);
  const seller = user.role !== "buyer";
  return (
    <article className="manage-card">
      <img src={p.image || "/placeholder.svg"} alt={p.title} />
      <div className="manage-card-content">
        <h3>{p.title}</h3>
        <span className={`status status-${p.status}`}>{p.status}</span>
        <p>{new Date(p.created_at).toLocaleDateString("en-AU")}</p>
        <p>
          {seller ? `Receiver: ${p.buyer_name}` : `Donor: ${p.seller_name}`} ·{" "}
          <a href={`mailto:${seller ? p.buyer_email : p.seller_email}`}>
            {seller ? p.buyer_email : p.seller_email}
          </a>
        </p>
        {user.role === "superadmin" && (
          <p>
            Donor: {p.seller_name} · {p.seller_email}
          </p>
        )}
        {p.buyer_note && (
          <p>
            <strong>Receiver’s message:</strong> {p.buyer_note}
          </p>
        )}
        {p.collection_details && (
          <div className="notice">
            <strong>Collection details</strong>
            <p style={{ whiteSpace: "pre-wrap", marginBottom: 0 }}>
              {p.collection_details}
            </p>
          </div>
        )}
        {confirm && (
          <label className="field">
            Collection place and time
            <textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Share the collection address and agreed time…"
              maxLength={1500}
            />
          </label>
        )}
        {finish && (
          <p className="notice">
            Confirm that the receiver has collected the donation.
          </p>
        )}
        {cancel && (
          <p className="notice">
            Cancelling will make this item available again.
          </p>
        )}
        <div className="manage-actions">
          {seller &&
            p.status === "requested" &&
            (confirm ? (
              <button
                className="button button-navy"
                disabled={!!working || details.trim().length < 10}
                onClick={() =>
                  action(p.id, `/api/purchases/${p.id}`, {
                    status: "confirmed",
                    collection_details: details,
                  })
                }
              >
                Send collection details
              </button>
            ) : (
              <button
                className="button button-navy"
                onClick={() => setConfirm(true)}
              >
                Confirm collection
              </button>
            ))}
          {seller && p.status === "confirmed" && (
            <button
              className="button button-navy"
              disabled={!!working}
              onClick={() =>
                finish
                  ? action(p.id, `/api/purchases/${p.id}`, {
                      status: "completed",
                    })
                  : setFinish(true)
              }
            >
              {finish ? "Confirm collection completed" : "Mark as collected"}
            </button>
          )}
          {["requested", "confirmed"].includes(p.status) && (
            <button
              className="button button-danger"
              disabled={!!working}
              onClick={() =>
                cancel
                  ? action(p.id, `/api/purchases/${p.id}`, {
                      status: "cancelled",
                    })
                  : setCancel(true)
              }
            >
              {cancel ? "Confirm cancellation" : "Cancel request"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="empty-state">
      <PackageOpen size={38} />
      <h3>{title}</h3>
      <p>{text}</p>
      <Link href="/receive" className="button button-outline">
        Browse donated items <ArrowRight size={14} />
      </Link>
    </div>
  );
}
