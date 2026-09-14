import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { fetchSchedulerStatusPublic } from "@/api/publicClient";
import { useAuth } from "@/auth/AuthContext";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { NextEventCountdown } from "@/components/NextEventCountdown";
import { QueryState } from "@/components/QueryState";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function HomePage() {
  const { t } = useTranslation();
  const { isLoggedIn, isLoading: authLoading } = useAuth();
  const { data: status, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["scheduler-status-public"],
    queryFn: fetchSchedulerStatusPublic,
    refetchInterval: 30000,
  });

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background p-4">
      <div className="fixed top-4 right-4 flex items-center gap-2">
        <LanguageSwitcher />
        {!authLoading && (
          <Button variant="outline" asChild>
            <Link to={isLoggedIn ? "/dashboard" : "/login"}>
              {isLoggedIn ? t("home.goToDashboard") : t("auth.signIn")}
            </Link>
          </Button>
        )}
      </div>
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">{t("brand.name")}</CardTitle>
          <CardDescription>{t("home.nextEvent")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <QueryState isLoading={isLoading} isError={isError} error={error} skeletonRows={2}>
            {status?.next_event_at ? (
              <NextEventCountdown
                nextEventAt={status.next_event_at}
                nextEventDescription={status.next_event_description}
                onExpired={() => refetch()}
                size="large"
                className="px-4 py-4 text-center"
              />
            ) : (
              <p className="text-center text-sm text-muted-foreground">
                {t("home.noUpcomingEvents")}
              </p>
            )}
          </QueryState>
        </CardContent>
      </Card>
    </div>
  );
}
