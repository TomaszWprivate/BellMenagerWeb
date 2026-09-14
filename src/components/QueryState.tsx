import { useTranslation } from "react-i18next";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { TriangleAlertIcon } from "lucide-react";

interface QueryStateProps {
  isLoading: boolean;
  isError: boolean;
  error?: unknown;
  children: React.ReactNode;
  skeletonRows?: number;
}

export function QueryState({
  isLoading,
  isError,
  error,
  children,
  skeletonRows = 3,
}: QueryStateProps) {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: skeletonRows }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <TriangleAlertIcon />
        <AlertTitle>{t("errors.genericTitle")}</AlertTitle>
        <AlertDescription>
          {error instanceof Error ? error.message : t("errors.loadFailed")}
        </AlertDescription>
      </Alert>
    );
  }

  return children;
}
