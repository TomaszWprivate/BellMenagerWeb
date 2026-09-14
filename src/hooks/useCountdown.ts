import { useEffect, useState } from "react";
import { calcRemainingMs } from "@/lib/time";

export function useCountdown(targetIso: string | null | undefined) {
  const [remainingMs, setRemainingMs] = useState(() =>
    targetIso ? calcRemainingMs(targetIso) : 0,
  );

  useEffect(() => {
    if (!targetIso) {
      setRemainingMs(0);
      return;
    }

    const tick = () => setRemainingMs(calcRemainingMs(targetIso));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [targetIso]);

  return {
    remainingMs,
    isExpired: !!targetIso && remainingMs === 0,
  };
}
