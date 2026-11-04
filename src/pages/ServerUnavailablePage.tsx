import { Bell, LoaderCircle, ServerOff } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type ServerUnavailablePageProps = {
  onRetry: () => void;
  isRetrying?: boolean;
};

export function ServerUnavailablePage({ onRetry, isRetrying = false }: ServerUnavailablePageProps) {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md">
        <CardContent className="space-y-6 pt-6">
          <div className="flex items-start gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <Bell className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-xl font-semibold">{t("brand.name")}</h1>
              <p className="text-sm text-muted-foreground">{t("server.unavailableSubtitle")}</p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-xl border bg-muted/50 p-4">
            <ServerOff className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
            <div>
              <p className="font-medium">{t("server.unavailableTitle")}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {t("server.unavailableDescription")}
              </p>
            </div>
          </div>
          <Button type="button" className="w-full" onClick={onRetry} disabled={isRetrying}>
            {isRetrying ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}
            {t("server.retry")}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
