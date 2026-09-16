import type { Listing } from "./types";
// Explicitly labelled design examples. These are never inserted into the database.
export const demoListings: Listing[] = [
  {
    id: "sample-sofa",
    title: "A little more room to relax",
    description:
      "A comfortable three-seat sofa in a soft natural fabric. This is an example listing showing how items appear in the warehouse.",
    price_cents: 12000,
    category: "Furniture",
    condition: "Good",
    suburb: "Narre Warren",
    postcode: "3805",
    images: [
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=850&q=85",
    ],
  },
  {
    id: "sample-chair",
    title: "Timber & woven accent chair",
    description:
      "A beautifully simple timber chair for a reading corner. This is an example listing only.",
    price_cents: 4500,
    category: "Furniture",
    condition: "Like new",
    suburb: "Dandenong",
    postcode: "3175",
    images: [
      "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=850&q=85",
    ],
  },
  {
    id: "sample-bike",
    title: "Ready for your next ride",
    description:
      "A city bicycle ready for weekend rides. This is an example listing only.",
    price_cents: 8000,
    category: "Garden & outdoor",
    condition: "Good",
    suburb: "Cranbourne",
    postcode: "3977",
    images: [
      "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=850&q=85",
    ],
  },
  {
    id: "sample-lamp",
    title: "A brighter bedside",
    description:
      "A compact lamp for a cosy bedroom. This is an example listing only.",
    price_cents: 0,
    category: "Home & living",
    condition: "Good",
    suburb: "Hallam",
    postcode: "3803",
    images: [
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=850&q=85",
    ],
  },
  {
    id: "sample-camera",
    title: "Capture something wonderful",
    description:
      "A camera for creative days out. This is an example listing only.",
    price_cents: 9500,
    category: "Electronics",
    condition: "Good",
    suburb: "Berwick",
    postcode: "3806",
    images: [
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=850&q=85",
    ],
  },
  {
    id: "sample-books",
    title: "Stories ready for a new home",
    description:
      "A small collection of books to share. This is an example listing only.",
    price_cents: 0,
    category: "Books & hobbies",
    condition: "Good",
    suburb: "Narre Warren",
    postcode: "3805",
    images: [
      "https://images.unsplash.com/photo-1491841550275-ad7854e35ca6?auto=format&fit=crop&w=850&q=85",
    ],
  },
  {
    id: "sample-clothes",
    title: "Everyday wardrobe favourites",
    description:
      "A selection of clothing with plenty of wear left. This is an example listing only.",
    price_cents: 2000,
    category: "Clothing",
    condition: "Like new",
    suburb: "Dandenong",
    postcode: "3175",
    images: [
      "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=850&q=85",
    ],
  },
  {
    id: "sample-plant",
    title: "A little green for your space",
    description:
      "A healthy indoor plant in a simple pot. This is an example listing only.",
    price_cents: 1500,
    category: "Garden & outdoor",
    condition: "Good",
    suburb: "Hampton Park",
    postcode: "3976",
    images: [
      "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=850&q=85",
    ],
  },
].map((item, index) => ({
  ...item,
  seller_id: "sample",
  seller_name: "Example seller",
  status: "active",
  created_at: new Date(Date.UTC(2026, 8, 16, 0, index)).toISOString(),
}));
