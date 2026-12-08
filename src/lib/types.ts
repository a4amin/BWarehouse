export const categories = [
  "Furniture",
  "Home & living",
  "Electronics",
  "Clothing",
  "Kids",
  "Stationaries",
  "Garden & outdoor",
  "Bedding & linen",
  "Kitchenware",
  "Appliances",
  "Sports & recreation",
  "Mobility aids",
  "Other",
] as const;
export const conditions = ["New", "Like new", "Good", "Fair"] as const;
export const states = {
  ACT: "Australian Capital Territory",
  NSW: "New South Wales",
  NT: "Northern Territory",
  QLD: "Queensland",
  SA: "South Australia",
  TAS: "Tasmania",
  VIC: "Victoria",
  WA: "Western Australia",
} as const;
export type AustralianState = keyof typeof states;
export const stateCodes = Object.keys(states) as AustralianState[];
export const listingPeriods = [
  { value: "all", label: "All", days: 0 },
  { value: "recent", label: "Recent", days: 3 },
  { value: "week", label: "Last week", days: 7 },
  { value: "two-weeks", label: "Last two weeks", days: 14 },
  { value: "three-weeks", label: "Last three weeks", days: 21 },
] as const;
export function listingCutoff(period: string | null, now = Date.now()) {
  const days = listingPeriods.find(({ value }) => value === period)?.days;
  return days ? new Date(now - days * 86_400_000).toISOString() : null;
}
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
  category: string;
  condition: string;
  suburb: string;
  postcode: string;
  state: AustralianState;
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
