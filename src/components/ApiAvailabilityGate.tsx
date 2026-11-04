import type { ReactNode } from "react";
import { LoaderCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import { useHealthHealthGet } from "@/api/generated";
import { ServerUnavailablePage } from "@/pages/ServerUnavailablePage";

type ApiAvailabilityGateProps = {
  children: ReactNode;
};

function isKioskPath(pathname: string): boolean {
  return pathname === "/kiosk";
}

export function ApiAvailabilityGate({ children }: ApiAvailabilityGateProps) {
  const { t } = useTranslation();
  const location = useLocation();
  const skipGate = isKioskPath(location.pathname);
  const healthQuery = useHealthHealthGet({
    query: {
      enabled: !skipGate,
      retry: false,
      refetchOnWindowFocus: true,
    },
  });

  if (skipGate) {
    return children;
  }

  if (healthQuery.isPending && !healthQuery.data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <LoaderCircle
          className="size-6 animate-spin text-primary"
          aria-label={t("server.loading")}
        />
      </div>
    );
  }

  const unavailable = healthQuery.isError || healthQuery.data?.status !== "ok";

  if (unavailable) {
    return (
      <ServerUnavailablePage
        onRetry={() => {
          void healthQuery.refetch();
        }}
        isRetrying={healthQuery.isFetching}
      />
    );
  }

  return children;
}
