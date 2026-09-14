import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useCountdown } from "@/hooks/useCountdown";
import { useFormatters } from "@/hooks/useFormatters";
import { formatCountdown } from "@/lib/time";
import { cn } from "@/lib/utils";

interface NextEventCountdownProps {
  nextEventAt?: string | null;
  nextEventDescription?: string | null;
  onExpired?: () => void;
  size?: "default" | "large" | "kiosk";
  className?: string;
}

export function NextEventCountdown({
  nextEventAt,
  nextEventDescription,
  onExpired,
  size = "default",
  className,
}: NextEventCountdownProps) {
  const { t } = useTranslation();
  const { formatDateTime, emDash } = useFormatters();
  const { remainingMs, isExpired } = useCountdown(nextEventAt);
  const wasCountingRef = useRef(false);

  useEffect(() => {
    if (nextEventAt && remainingMs > 0) {
      wasCountingRef.current = true;
    }
    if (wasCountingRef.current && isExpired) {
      wasCountingRef.current = false;
      onExpired?.();
    }
  }, [isExpired, remainingMs, nextEventAt, onExpired]);

  if (!nextEventAt) {
    return null;
  }

  return (
    <div
      className={cn(
        "rounded-md border bg-muted/40",
        size === "kiosk" ? "px-8 py-10" : "px-3 py-2",
        className,
      )}
    >
      <p
        className={cn(
          "text-muted-foreground",
          size === "kiosk" ? "text-4xl" : "text-xs",
        )}
      >
        {t("countdown.nextEvent")}
      </p>
      {size !== "kiosk" && (
        <p className="mt-1 font-medium">{nextEventDescription ?? emDash}</p>
      )}
      <p
        className={cn(
          "font-mono font-semibold tabular-nums tracking-tight",
          size === "kiosk" ? "mt-6 text-[10rem] leading-none" : "mt-2",
          size === "large" && "text-5xl",
          size === "default" && "text-2xl",
        )}
      >
        {isExpired ? t("countdown.now") : formatCountdown(remainingMs)}
      </p>
      <p
        className={cn(
          "text-muted-foreground",
          size === "kiosk" ? "mt-6 text-4xl" : "mt-1 text-xs",
        )}
      >
        {formatDateTime(nextEventAt)}
      </p>
    </div>
  );
}
