import { LogOut } from "lucide-react";
import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeToggle } from "@/components/ThemeToggle";
import { navItems } from "@/components/layout/nav-items";
import { useAuth } from "@/auth/AuthContext";
import { UserRole } from "@/api/generated/schemas";

export function MobileHeader() {
  const { t } = useTranslation();
  const { logout } = useAuth();

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-background px-4 md:hidden">
      <span className="font-semibold">{t("brand.name")}</span>
      <div className="flex items-center gap-1">
        <LanguageSwitcher />
        <ThemeToggle compact />
        <Button variant="ghost" size="icon" onClick={logout} aria-label={t("auth.logOut")}>
          <LogOut className="size-4" />
        </Button>
      </div>
    </header>
  );
}

export function MobileBottomNav() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const items = navItems.filter(
    (item) => !item.adminOnly || user?.role === UserRole.admin,
  );

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 flex h-16 items-stretch border-t border-border bg-background pb-[env(safe-area-inset-bottom)] md:hidden"
      aria-label={t("nav.main")}
    >
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === "/dashboard"}
          aria-label={t(item.labelKey)}
          className={({ isActive }) =>
            cn(
              "flex flex-1 items-center justify-center transition-colors",
              isActive ? "text-primary" : "text-muted-foreground",
            )
          }
        >
          {({ isActive }) => (
            <span
              className={cn(
                "flex items-center justify-center rounded-lg p-2.5",
                isActive && "bg-primary/10",
              )}
            >
              <item.icon className="size-5" />
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
