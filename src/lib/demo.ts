import type { Listing } from "./types";
// Explicitly labelled design examples. These are never inserted into the database.
const examples = [
  {
    id: "sample-sofa",
    title: "A little more room to relax",
    description:
      "A comfortable three-seat sofa in a soft natural fabric. This is an example listing showing how items appear in the warehouse.",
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
    title: "Notebooks and stationery supplies",
    description:
      "A set of notebooks and stationery supplies to share. This is an example listing only.",
    category: "Stationaries",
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
    category: "Clothing",
    condition: "Like new",
    suburb: "Parramatta",
    postcode: "2150",
    images: [
      "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=850&q=85",
    ],
  },
  {
    id: "sample-plant",
    title: "A little green for your space",
    description:
      "A healthy indoor plant in a simple pot. This is an example listing only.",
    category: "Garden & outdoor",
    condition: "Good",
    suburb: "Logan Central",
    postcode: "4114",
    images: [
      "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=850&q=85",
    ],
  },
];

export function getDemoListings(): Listing[] {
  const now = Date.now();
  return examples.map((item, index) => ({
    ...item,
    seller_id: "sample",
    seller_name: "Example donor",
    status: "active",
    state: index === 6 ? "NSW" : index === 7 ? "QLD" : "VIC",
    created_at: new Date(now - index * 4 * 86_400_000).toISOString(),
  }));
}
