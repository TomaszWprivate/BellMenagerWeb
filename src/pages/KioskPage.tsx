import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { fetchSchedulerStatusPublic } from "@/api/publicClient";
import { GradientBlobsBackground } from "@/components/GradientBlobsBackground";
import { NextEventCountdown } from "@/components/NextEventCountdown";
import { QueryState } from "@/components/QueryState";

export function KioskPage() {
  const { t } = useTranslation();
  const { data: status, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["scheduler-status-public"],
    queryFn: fetchSchedulerStatusPublic,
    refetchInterval: 30000,
  });

  return (
    <div className="relative flex min-h-screen select-none items-center justify-center overflow-hidden p-12">
      <GradientBlobsBackground variant="kiosk" />
      <div className="relative z-10 w-full max-w-5xl space-y-12 text-center">
        <div className="space-y-4">
          <h1 className="text-7xl font-semibold tracking-tight">{t("brand.name")}</h1>
          <p className="text-5xl text-muted-foreground">{t("home.nextEvent")}</p>
        </div>

        <QueryState
          isLoading={isLoading}
          isError={isError}
          error={error}
          skeletonRows={3}
        >
          {status?.next_event_at ? (
            <NextEventCountdown
              nextEventAt={status.next_event_at}
              onExpired={() => refetch()}
              size="kiosk"
              className="border-2 text-center"
            />
          ) : (
            <p className="text-5xl text-muted-foreground">{t("home.noUpcomingEvents")}</p>
          )}
        </QueryState>
      </div>
    </div>
  );
}
