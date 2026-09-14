import {
  Bell,
  CalendarDays,
  FileAudio,
  LayoutDashboard,
  ScrollText,
  SlidersHorizontal,
  Users,
} from "lucide-react";

export interface NavItem {
  to: string;
  labelKey: string;
  icon: typeof LayoutDashboard;
  adminOnly?: boolean;
}

export const navItems: NavItem[] = [
  { to: "/dashboard", labelKey: "nav.dashboard", icon: LayoutDashboard },
  { to: "/presets", labelKey: "nav.presets", icon: Bell },
  { to: "/schedule", labelKey: "nav.schedule", icon: CalendarDays },
  { to: "/media", labelKey: "nav.media", icon: FileAudio },
  { to: "/controls", labelKey: "nav.controls", icon: SlidersHorizontal },
  { to: "/logs", labelKey: "nav.logs", icon: ScrollText },
  { to: "/users", labelKey: "nav.users", icon: Users, adminOnly: true },
];
