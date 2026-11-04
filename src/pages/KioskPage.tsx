import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { fetchSchedulerStatusPublic } from "@/api/publicClient";
import { GradientBlobsBackground } from "@/components/GradientBlobsBackground";
import { KioskCountdownDisplay } from "@/components/KioskCountdownDisplay";
import { QueryState } from "@/components/QueryState";

export function KioskPage() {
  const { t } = useTranslation();
  const { data: status, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["scheduler-status-public"],
    queryFn: fetchSchedulerStatusPublic,
    refetchInterval: 30000,
  });

  const nextEventAt = status?.next_event_at;
  const currentPeriod = status?.current_period;
  const showCountdown =
    !!nextEventAt &&
    (currentPeriod === "lesson" || currentPeriod === "break");

  return (
    <div className="relative flex min-h-screen select-none flex-col overflow-hidden p-8 md:p-12">
      <GradientBlobsBackground variant="kiosk" />
      <div className="relative z-10 flex min-h-[calc(100vh-4rem)] w-full flex-col">
        <QueryState
          isLoading={isLoading}
          isError={isError}
          error={error}
          skeletonRows={3}
        >
          {showCountdown && nextEventAt && currentPeriod ? (
            <KioskCountdownDisplay
              nextEventAt={nextEventAt}
              currentPeriod={currentPeriod}
              onExpired={() => refetch()}
            />
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center text-center text-white">
              <p className="text-4xl font-medium text-white/80 md:text-5xl">
                {t("kiosk.noUpcomingEvents")}
              </p>
            </div>
          )}
        </QueryState>
      </div>
    </div>
  );
}
