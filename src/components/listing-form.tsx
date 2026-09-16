"use client";
import Link from "next/link";
import { useState } from "react";
import {
  Camera,
  X,
  HandHeart,
  ArrowRight,
  LoaderCircle,
  CheckCircle2,
} from "lucide-react";
import { categories, conditions, type Listing } from "@/lib/types";
import { api } from "@/lib/client";
export function ListingForm({ item }: { item?: Listing }) {
  const [images, setImages] = useState(
      (item?.images || []).map((url) => ({ url, id: url.split("/").at(-1)! })),
    ),
    [error, setError] = useState(""),
    [uploading, setUploading] = useState(false),
    [busy, setBusy] = useState(false),
    [done, setDone] = useState(false);
  async function upload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length + images.length > 5) {
      setError("Choose up to five photos.");
      return;
    }
    setUploading(true);
    setError("");
    try {
      for (const file of files) {
        if (file.size > 3000000)
          throw new Error("Each photo must be smaller than 3 MB.");
        const form = new FormData();
        form.append("file", file);
        const result = await api<{ id: string; url: string }>("/api/images", {
          method: "POST",
          body: form,
        });
        setImages((old) => [...old, result]);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (!images.length) {
      setError("Add at least one photo so buyers can see your item.");
      return;
    }
    const form = new FormData(e.currentTarget);
    const body = {
      title: form.get("title"),
      description: form.get("description"),
      price_cents: Math.round(Number(form.get("price")) * 100),
      category: form.get("category"),
      condition: form.get("condition"),
      suburb: form.get("suburb"),
      postcode: form.get("postcode"),
      images: images.map((x) => x.id),
    };
    setBusy(true);
    try {
      await api(item ? `/api/listings/${item.id}` : "/api/listings", {
        method: item ? "PATCH" : "POST",
        body: JSON.stringify(body),
      });
      setDone(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  if (done)
    return (
      <main id="main" className="page-shell">
        <div className="empty-state">
          <CheckCircle2 size={48} />
          <h1>Your listing is ready for review.</h1>
          <p>
            Bakhtar will review it before it appears in the warehouse. We’ll
            email you when it’s approved.
          </p>
          <Link className="button button-primary" href="/dashboard">
            View my listings <ArrowRight size={16} />
          </Link>
        </div>
      </main>
    );
  return (
    <main id="main" className="page-shell">
      <div className="breadcrumbs">
        <Link href="/">Marketplace</Link> /{" "}
        <Link href="/dashboard">My listings</Link> /{" "}
        {item ? "Edit item" : "List an item"}
      </div>
      <div className="page-heading">
        <div>
          <div className="eyebrow red">GIVE SOMETHING A NEW CHAPTER</div>
          <h1>
            {item ? "Make your listing shine." : "Someone’s next good find."}
          </h1>
          <p>
            A few details, a clear photo, and a chance to make someone’s day.
          </p>
        </div>
      </div>
      <div className="sell-layout">
        <form className="panel form-stack" onSubmit={submit}>
          {error && (
            <div className="error" role="alert">
              {error}
            </div>
          )}
          <div>
            <h2>Start with a photo</h2>
            <div className="uploaded-photos">
              {images.map((image) => (
                <div className="uploaded-photo" key={image.id}>
                  <img src={image.url} alt="Listing upload" />
                  <button
                    type="button"
                    aria-label="Remove photo"
                    disabled={busy || uploading}
                    onClick={() =>
                      setImages(images.filter((x) => x.id !== image.id))
                    }
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
            {images.length < 5 && (
              <label
                className="upload-area"
                style={{ marginTop: images.length ? 15 : 0 }}
              >
                {uploading ? (
                  <LoaderCircle className="spin" size={25} />
                ) : (
                  <Camera size={26} />
                )}
                <strong>
                  {uploading
                    ? "Uploading your photos…"
                    : "Choose up to 5 photos"}
                </strong>
                <span>JPG, PNG or WebP · Up to 3 MB each</span>
                <input
                  aria-label="Listing photos"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={upload}
                  disabled={uploading || busy}
                />
              </label>
            )}
          </div>
          <label className="field">
            Item title
            <input
              name="title"
              defaultValue={item?.title}
              placeholder="e.g. Timber dining table with four chairs"
              minLength={3}
              maxLength={100}
              required
            />
          </label>
          <div className="field-row">
            <label className="field">
              Category
              <select
                name="category"
                defaultValue={item?.category || ""}
                required
              >
                <option value="" disabled>
                  Choose a category
                </option>
                {categories.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Condition
              <select
                name="condition"
                defaultValue={item?.condition || "Good"}
                required
              >
                {conditions.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="field">
            Price (AUD)
            <input
              name="price"
              type="number"
              min="0"
              max="100000"
              step="0.01"
              defaultValue={item ? item.price_cents / 100 : undefined}
              placeholder="0.00"
              required
            />
            <small>
              Enter 0 to give it away for free. Payment is cash on collection.
            </small>
          </label>
          <label className="field">
            Tell buyers about your item
            <textarea
              name="description"
              defaultValue={item?.description}
              placeholder="Include its size, condition, any wear or damage, and what makes it useful."
              minLength={20}
              maxLength={5000}
              rows={5}
              required
            />
          </label>
          <div className="field-row">
            <label className="field">
              Collection suburb
              <input
                name="suburb"
                defaultValue={item?.suburb}
                placeholder="e.g. Narre Warren"
                minLength={2}
                maxLength={80}
                required
              />
            </label>
            <label className="field">
              Postcode
              <input
                name="postcode"
                defaultValue={item?.postcode}
                placeholder="e.g. 3805"
                inputMode="numeric"
                pattern="[0-9]{4}"
                maxLength={4}
                required
              />
            </label>
          </div>
          <p className="form-help">
            Only your suburb and postcode appear publicly. Share an exact
            collection address privately after a buyer requests the item.
          </p>
          <button
            className="button button-primary"
            disabled={busy || uploading}
          >
            {busy ? <LoaderCircle className="spin" size={17} /> : null} Submit
            for review <ArrowRight size={16} />
          </button>
        </form>
        <aside className="help-panel">
          <HandHeart size={32} />
          <h3>A good listing goes a long way.</h3>
          <p>Help your item find the right home.</p>
          <ul>
            <li>Use clear photos of the actual item.</li>
            <li>Be honest about its condition.</li>
            <li>
              Keep phone numbers and home addresses out of public descriptions.
            </li>
            <li>
              Only list safe, legal everyday goods. No weapons, alcohol,
              medicines or recalled products.
            </li>
            <li>New and edited listings are reviewed by Bakhtar.</li>
          </ul>
        </aside>
      </div>
    </main>
  );
}
