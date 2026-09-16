export const categories = [
  "Furniture",
  "Home & living",
  "Electronics",
  "Clothing",
  "Kids & baby",
  "Books & hobbies",
  "Garden & outdoor",
  "Other",
] as const;
export const conditions = ["New", "Like new", "Good", "Fair"] as const;
export type Role = "buyer" | "seller" | "superadmin";
export type User = {
  id: string;
  email: string;
  name: string;
  role: Role;
  suspended: boolean;
  created_at?: string;
};
export type Listing = {
  id: string;
  seller_id: string;
  seller_name: string;
  title: string;
  description: string;
  price_cents: number;
  category: string;
  condition: string;
  suburb: string;
  postcode: string;
  status: string;
  created_at: string;
  images: string[];
  saved?: boolean;
  moderation_note?: string;
};
export type Purchase = {
  id: string;
  listing_id: string;
  title: string;
  image?: string;
  buyer_name: string;
  buyer_email: string;
  seller_name: string;
  seller_email: string;
  price_cents: number;
  status: string;
  buyer_note: string;
  collection_details: string;
  created_at: string;
};
export type Notification = {
  id: string;
  subject: string;
  body: string;
  read_at: string | null;
  created_at: string;
};
export function money(cents: number) {
  return cents === 0
    ? "Free"
    : new Intl.NumberFormat("en-AU", {
        style: "currency",
        currency: "AUD",
        maximumFractionDigits: cents % 100 ? 2 : 0,
      }).format(cents / 100);
}
