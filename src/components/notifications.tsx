"use client";
import { useEffect, useState } from "react";
import { Bell, LoaderCircle } from "lucide-react";
import { api } from "@/lib/client";
import type { Notification } from "@/lib/types";
export function Notifications() {
  const [items, setItems] = useState<Notification[]>([]),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(true),
    [marking, setMarking] = useState(false);
  useEffect(() => {
    api<{ notifications: Notification[] }>("/api/notifications")
      .then((x) => setItems(x.notifications))
      .catch((e) => setError(e.message))
      .finally(() => setBusy(false));
  }, []);
  async function read() {
    setMarking(true);
    setError("");
    try {
      await api("/api/notifications", { method: "POST" });
      setItems(items.map((x) => ({ ...x, read_at: new Date().toISOString() })));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setMarking(false);
    }
  }
  return (
    <main id="main" className="page-shell">
      <div className="page-heading">
        <div>
          <div className="eyebrow red">KEEPING YOU IN THE LOOP</div>
          <h1>Your notifications.</h1>
          <p>Updates on your listings, purchase requests and collections.</p>
        </div>
        <button
          className="button button-outline"
          onClick={read}
          disabled={busy || marking || !items.some((x) => !x.read_at)}
        >
          Mark all as read
        </button>
      </div>
      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}
      {busy ? (
        <LoaderCircle className="spin" />
      ) : items.length ? (
        <div className="manage-list">
          {items.map((item) => (
            <article
              key={item.id}
              className={`notification-card ${item.read_at ? "" : "unread"}`}
            >
              <h3>{item.subject}</h3>
              <p>{item.body}</p>
              <time dateTime={item.created_at}>
                {new Date(item.created_at).toLocaleString("en-AU")}
              </time>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Bell size={40} />
          <h3>You’re all caught up.</h3>
          <p>Your next update will appear here.</p>
        </div>
      )}
    </main>
  );
}
