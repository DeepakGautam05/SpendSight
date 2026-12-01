import {
  Utensils,
  ShoppingBasket,
  Train,
  ShoppingBag,
  Zap,
  Film,
  HeartPulse,
  Sparkles,
  Tag,
  Coffee,
  Car,
  Home,
  BookOpen,
  Smartphone,
  type LucideIcon,
} from "lucide-react";

export const CATEGORY_ICON_MAP: Record<string, LucideIcon> = {
  utensils: Utensils,
  coffee: Coffee,
  "shopping-basket": ShoppingBasket,
  train: Train,
  car: Car,
  "shopping-bag": ShoppingBag,
  zap: Zap,
  film: Film,
  "heart-pulse": HeartPulse,
  sparkles: Sparkles,
  home: Home,
  "book-open": BookOpen,
  smartphone: Smartphone,
  tag: Tag,
};

export const CATEGORY_ICON_OPTIONS = Object.keys(CATEGORY_ICON_MAP);

export function CategoryIcon({
  name,
  className = "h-4 w-4",
  style,
}: {
  name?: string | null;
  className?: string;
  style?: React.CSSProperties;
}) {
  const Icon = (name && CATEGORY_ICON_MAP[name]) || Tag;
  return <Icon className={className} style={style} aria-hidden="true" />;
}
