import { useEffect, useMemo, useRef, useState } from "react";
import { RangeSlider } from "@/components/ui/range-slider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

type PlaybackTrimControlsProps = {
  idPrefix: string;
  trimStart: number;
  trimEnd: number | null;
  duration: number | null;
  disabled?: boolean;
  commitMode?: "immediate" | "live";
  labels: {
    section: string;
    start: string;
    end: string;
    endPlaceholder: string;
  };
  onChange: (values: { trimStart: number; trimEnd: number | null }) => void;
};

function parseInteger(raw: string, min: number): number {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 0) {
    return min;
  }
  const parsed = Number.parseInt(digits, 10);
  if (!Number.isFinite(parsed)) {
    return min;
  }
  return Math.max(min, parsed);
}

export function PlaybackTrimControls({
  idPrefix,
  trimStart,
  trimEnd,
  duration,
  disabled = false,
  commitMode = "immediate",
  labels,
  onChange,
}: PlaybackTrimControlsProps) {
  const sliderMax = duration ?? Math.max(trimEnd ?? trimStart + 60, trimStart + 1, 60);
  const sliderEnd = trimEnd ?? sliderMax;

  const [draftRange, setDraftRange] = useState<[number, number] | null>(null);
  const [startText, setStartText] = useState(() => String(trimStart));
  const [endText, setEndText] = useState(() => (trimEnd === null ? "" : String(trimEnd)));
  const startFocusedRef = useRef(false);
  const endFocusedRef = useRef(false);

  useEffect(() => {
    if (!startFocusedRef.current) {
      setStartText(String(trimStart));
    }
  }, [trimStart]);

  useEffect(() => {
    if (!endFocusedRef.current) {
      setEndText(trimEnd === null ? "" : String(trimEnd));
    }
  }, [trimEnd]);

  const sliderValue = useMemo<[number, number]>(
    () => draftRange ?? [Math.min(trimStart, sliderEnd - 1), sliderEnd],
    [draftRange, trimStart, sliderEnd],
  );

  const emitValues = (nextStart: number, nextEnd: number | null) => {
    if (nextStart === trimStart && nextEnd === trimEnd) {
      return;
    }
    onChange({ trimStart: nextStart, trimEnd: nextEnd });
  };

  const applySlider = ([nextStart, nextEnd]: [number, number], commit: boolean) => {
    const resolvedEnd = duration !== null && nextEnd >= duration ? null : nextEnd;
    if (commit) {
      setDraftRange(null);
    }
    if (commit || commitMode === "live") {
      emitValues(nextStart, resolvedEnd);
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-muted-foreground">{labels.section}</p>
      {duration === null ? (
        <Skeleton className="h-10 w-full" />
      ) : (
        <RangeSlider
          min={0}
          max={sliderMax}
          step={1}
          value={sliderValue}
          disabled={disabled}
          onValueChange={(nextRange) => {
            setDraftRange(nextRange);
            applySlider(nextRange, false);
          }}
          onValueCommit={(nextRange) => {
            applySlider(nextRange, true);
          }}
        />
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor={`${idPrefix}-trim-start`}>{labels.start}</Label>
          <Input
            id={`${idPrefix}-trim-start`}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            disabled={disabled}
            value={startText}
            onFocus={() => {
              startFocusedRef.current = true;
            }}
            onBlur={() => {
              startFocusedRef.current = false;
              const nextStart = Math.min(parseInteger(startText, 0), sliderEnd - 1);
              setStartText(String(nextStart));
              emitValues(nextStart, trimEnd);
            }}
            onChange={(event) => {
              setStartText(event.target.value.replace(/\D/g, ""));
            }}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor={`${idPrefix}-trim-end`}>{labels.end}</Label>
          <Input
            id={`${idPrefix}-trim-end`}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            disabled={disabled}
            value={endText}
            placeholder={labels.endPlaceholder}
            onFocus={() => {
              endFocusedRef.current = true;
            }}
            onBlur={() => {
              endFocusedRef.current = false;
              const raw = endText.trim();
              const nextEnd =
                raw === "" ? null : Math.max(parseInteger(raw, trimStart + 1), trimStart + 1);
              setEndText(nextEnd === null ? "" : String(nextEnd));
              emitValues(trimStart, nextEnd);
            }}
            onChange={(event) => {
              setEndText(event.target.value.replace(/\D/g, ""));
            }}
          />
        </div>
      </div>
    </div>
  );
}
