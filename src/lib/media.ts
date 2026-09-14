import { getAccessToken } from "@/auth/authStorage";

export async function fetchMediaBlob(mediaId: string): Promise<Blob> {
  const token = getAccessToken();
  const res = await fetch(`/api/v1/media/${mediaId}/content`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) throw new Error("Failed to load media");
  return res.blob();
}

export type MediaTrim = {
  trim_start: number;
  trim_end: number | null;
};

export async function playMediaPreview(mediaId: string, trim: MediaTrim): Promise<void> {
  const blob = await fetchMediaBlob(mediaId);
  const url = URL.createObjectURL(blob);
  const audio = new Audio(url);

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    URL.revokeObjectURL(url);
    audio.removeEventListener("timeupdate", stopAtTrimEnd);
  };

  const stopAtTrimEnd = () => {
    if (trim.trim_end != null && audio.currentTime >= trim.trim_end) {
      audio.pause();
      cleanup();
    }
  };

  await new Promise<void>((resolve, reject) => {
    audio.addEventListener(
      "loadedmetadata",
      () => {
        if (trim.trim_start > 0) {
          audio.currentTime = trim.trim_start;
        }
        resolve();
      },
      { once: true },
    );
    audio.addEventListener("error", () => reject(new Error("Failed to load media")), {
      once: true,
    });
  });

  if (trim.trim_end != null) {
    audio.addEventListener("timeupdate", stopAtTrimEnd);
  }

  audio.addEventListener("ended", cleanup, { once: true });
  await audio.play();
}
