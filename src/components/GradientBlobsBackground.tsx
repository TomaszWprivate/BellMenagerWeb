import { cn } from "@/lib/utils";

type GradientBlobsBackgroundProps = {
  variant?: "default" | "kiosk";
};

export function GradientBlobsBackground({ variant = "default" }: GradientBlobsBackgroundProps) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        variant === "kiosk" ? "gradient-blobs--kiosk bg-ctp-crust" : "bg-background",
      )}
    >
      <div className="gradient-blob gradient-blob-1" />
      <div className="gradient-blob gradient-blob-2" />
      <div className="gradient-blob gradient-blob-3" />
      <div className="gradient-blob gradient-blob-4" />
    </div>
  );
}
