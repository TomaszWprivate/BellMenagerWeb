import { useRef } from "react";
import { cn } from "@/lib/utils";

type RangeSliderProps = {
  value: [number, number];
  min: number;
  max: number;
  step?: number;
  disabled?: boolean;
  className?: string;
  onValueChange: (value: [number, number]) => void;
  onValueCommit?: (value: [number, number]) => void;
};

function clamp(value: number, lower: number, upper: number): number {
  return Math.min(upper, Math.max(lower, value));
}

function toPercent(value: number, min: number, max: number): number {
  if (max <= min) {
    return 0;
  }
  return ((value - min) / (max - min)) * 100;
}

export function RangeSlider({
  value: [start, end],
  min,
  max,
  step = 1,
  disabled = false,
  className,
  onValueChange,
  onValueCommit,
}: RangeSliderProps) {
  const activeThumbRef = useRef<"start" | "end" | null>(null);

  const rangeMin = Math.min(start, end);
  const rangeMax = Math.max(start, end);
  const rangeLeft = toPercent(rangeMin, min, max);
  const rangeWidth = toPercent(rangeMax, min, max) - rangeLeft;

  const commit = (next: [number, number]) => {
    onValueCommit?.(next);
  };

  const handleStartChange = (raw: number) => {
    const nextStart = clamp(raw, min, max);
    const nextEnd = Math.max(nextStart + step, end);
    onValueChange([nextStart, nextEnd]);
  };

  const handleEndChange = (raw: number) => {
    const nextEnd = clamp(raw, min, max);
    const nextStart = Math.min(start, nextEnd - step);
    onValueChange([nextStart, nextEnd]);
  };

  return (
    <div
      className={cn("relative flex h-10 w-full items-center", disabled && "opacity-60", className)}
      onPointerUp={() => {
        if (activeThumbRef.current) {
          commit([start, end]);
          activeThumbRef.current = null;
        }
      }}
      onPointerLeave={() => {
        if (activeThumbRef.current) {
          commit([start, end]);
          activeThumbRef.current = null;
        }
      }}
    >
      <div className="pointer-events-none absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-muted" />
      <div
        className="pointer-events-none absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-primary"
        style={{ left: `${rangeLeft}%`, width: `${rangeWidth}%` }}
      />
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={start}
        disabled={disabled}
        aria-label="Trim start"
        className="range-slider-thumb absolute inset-x-0 w-full appearance-none bg-transparent"
        onChange={(event) => {
          handleStartChange(Number(event.target.value));
        }}
        onPointerDown={() => {
          activeThumbRef.current = "start";
        }}
        onKeyUp={() => {
          commit([start, end]);
        }}
        onBlur={() => {
          commit([start, end]);
        }}
      />
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={end}
        disabled={disabled}
        aria-label="Trim end"
        className="range-slider-thumb absolute inset-x-0 w-full appearance-none bg-transparent"
        onChange={(event) => {
          handleEndChange(Number(event.target.value));
        }}
        onPointerDown={() => {
          activeThumbRef.current = "end";
        }}
        onKeyUp={() => {
          commit([start, end]);
        }}
        onBlur={() => {
          commit([start, end]);
        }}
      />
    </div>
  );
}
