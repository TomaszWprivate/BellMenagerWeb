import { useEffect, useState } from "react";
import { fetchMediaContentBlob } from "@/api/media";

export function useMediaDuration(mediaId: string): number | null {
  const [duration, setDuration] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;

    void fetchMediaContentBlob(mediaId)
      .then((blob) => {
        if (cancelled) {
          return;
        }
        objectUrl = URL.createObjectURL(blob);
        const audio = new Audio();
        audio.preload = "metadata";
        audio.src = objectUrl;

        return new Promise<number>((resolve, reject) => {
          audio.addEventListener(
            "loadedmetadata",
            () => {
              resolve(audio.duration);
            },
            { once: true },
          );
          audio.addEventListener(
            "error",
            () => {
              reject(new Error("Failed to load audio metadata"));
            },
            { once: true },
          );
        });
      })
      .then((seconds) => {
        if (!cancelled && seconds !== undefined && Number.isFinite(seconds) && seconds > 0) {
          setDuration(Math.floor(seconds));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDuration(null);
        }
      });

    return () => {
      cancelled = true;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [mediaId]);

  return duration;
}
