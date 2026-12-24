import {
  BarChart3,
  Briefcase,
  Building2,
  CalendarCheck,
  CloudUpload,
  Code2,
  Globe,
  Headphones,
  HeartPulse,
  Layers,
  ListOrdered,
  MessagesSquare,
  Package,
  Plane,
  Settings,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Store,
  Truck,
  Users,
  Utensils,
} from "lucide-react";

const ICON_MAP = {
  globe: Globe,
  smartphone: Smartphone,
  layers: Layers,
  "shopping-cart": ShoppingCart,
  "code-2": Code2,
  "cloud-upload": CloudUpload,
  settings: Settings,
  shield: ShieldCheck,
  "bar-chart-3": BarChart3,
  briefcase: Briefcase,
  "shopping-bag": ShoppingBag,
  sparkles: Sparkles,
  headphones: Headphones,
  users: Users,
  "building-2": Building2,
  utensils: Utensils,
  truck: Truck,
  package: Package,
  "heart-pulse": HeartPulse,
  plane: Plane,
  "calendar-check": CalendarCheck,
  "list-ordered": ListOrdered,
  store: Store,
  "messages-square": MessagesSquare,
} as const;

export function IconGlyph({
  name,
  className = "w-5 h-5",
  color,
}: {
  name: string;
  className?: string;
  color?: string;
}) {
  const Icon = ICON_MAP[name as keyof typeof ICON_MAP] ?? Globe;
  return <Icon className={className} style={color ? { color } : undefined} />;
}
