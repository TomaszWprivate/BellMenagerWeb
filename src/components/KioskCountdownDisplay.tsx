import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import type { SchedulerStatusResponseCurrentPeriod } from "@/api/generated/schemas";
import { useCountdown } from "@/hooks/useCountdown";
import { useNow } from "@/hooks/useNow";
import { formatCountdown } from "@/lib/time";
import { cn } from "@/lib/utils";

interface KioskCountdownDisplayProps {
  nextEventAt: string;
  currentPeriod: NonNullable<SchedulerStatusResponseCurrentPeriod>;
  onExpired?: () => void;
  className?: string;
}

function formatClockTime(date: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);
}

function formatBellTime(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));
}

export function KioskCountdownDisplay({
  nextEventAt,
  currentPeriod,
  onExpired,
  className,
}: KioskCountdownDisplayProps) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === "pl" ? "pl-PL" : "en-US";
  const now = useNow();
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

  const headingKey =
    currentPeriod === "lesson" ? "kiosk.lessonRemaining" : "kiosk.breakRemaining";

  return (
    <div className={cn("flex flex-1 flex-col text-white", className)}>
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <h1 className="kiosk-heading text-5xl font-bold tracking-tight md:text-6xl">
          {t(headingKey)}
        </h1>
        <p className="kiosk-heading mt-10 font-mono text-[8rem] font-bold tabular-nums leading-none tracking-tight md:text-[10rem]">
          {isExpired ? t("countdown.now") : formatCountdown(remainingMs)}
        </p>
        <p className="mt-8 text-3xl font-medium md:text-4xl">
          {t("kiosk.bellAt", { time: formatBellTime(nextEventAt, locale) })}
        </p>
      </div>
      <p className="pb-10 text-center font-mono text-2xl tabular-nums text-white/90 md:text-3xl">
        {formatClockTime(now, locale)}
      </p>
    </div>
  );
}
