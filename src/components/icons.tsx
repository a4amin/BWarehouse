import {
  Armchair,
  House,
  Monitor,
  Shirt,
  Baby,
  BookOpen,
  Flower2,
  Shapes,
  LayoutGrid,
  type LucideIcon,
} from "lucide-react";
export const categoryIcons: Record<string, LucideIcon> = {
  "All items": LayoutGrid,
  Furniture: Armchair,
  "Home & living": House,
  Electronics: Monitor,
  Clothing: Shirt,
  "Kids & baby": Baby,
  "Books & hobbies": BookOpen,
  "Garden & outdoor": Flower2,
  Other: Shapes,
};
