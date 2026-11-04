import { LogOut } from "lucide-react";
import { Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileBottomNav, MobileHeader } from "@/components/layout/MobileNav";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/auth/AuthContext";
import { UserRole } from "@/api/generated/schemas";

export function AppShell() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileHeader />
        <header className="hidden h-14 items-center justify-between border-b border-border px-6 md:flex">
          <div />
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <ThemeToggle compact />
            <span className="text-sm text-muted-foreground">{user?.username}</span>
            <Badge variant="secondary">
              {user?.role === UserRole.admin ? t("roles.admin") : t("roles.operator")}
            </Badge>
            <Button variant="ghost" size="sm" onClick={logout}>
              <LogOut className="size-4" />
              {t("auth.logOut")}
            </Button>
          </div>
        </header>
        <main className="flex-1 overflow-auto p-4 pb-20 md:p-6 md:pb-6">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
        <MobileBottomNav />
      </div>
    </div>
  );
}
