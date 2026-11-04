import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  usePlaySoundPlaybackPost,
  useStopPlaybackPlaybackStopPost,
} from "@/api/generated";
import type { PlaybackRequest } from "@/api/generated/schemas";
import { toast } from "sonner";

interface UseForcePlaybackOptions {
  startedToastKey?: string;
  failedToastKey?: string;
  stoppedToastKey?: string;
  stopFailedToastKey?: string;
}

const BUILTIN_TONE_IDS = new Set(["sine"]);

function estimatePlaybackMs(data: PlaybackRequest): number | null {
  if (data.duration != null && data.duration > 0) {
    return data.duration * 1000;
  }
  if (BUILTIN_TONE_IDS.has(data.sound.trim().toLowerCase())) {
    return 1000;
  }
  return null;
}

export function useForcePlayback(options: UseForcePlaybackOptions = {}) {
  const { t } = useTranslation();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const stoppedByUserRef = useRef(false);
  const activeRequestRef = useRef<PlaybackRequest | null>(null);
  const autoEndTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearAutoEndTimeout = useCallback(() => {
    if (autoEndTimeoutRef.current !== null) {
      clearTimeout(autoEndTimeoutRef.current);
      autoEndTimeoutRef.current = null;
    }
  }, []);

  const endPlaybackSession = useCallback(() => {
    clearAutoEndTimeout();
    activeRequestRef.current = null;
    setIsPlaying(false);
    setDialogOpen(false);
  }, [clearAutoEndTimeout]);

  useEffect(() => () => clearAutoEndTimeout(), [clearAutoEndTimeout]);

  const playSound = usePlaySoundPlaybackPost({
    mutation: {
      onSuccess: () => {
        if (!stoppedByUserRef.current) {
          toast.success(t(options.startedToastKey ?? "toasts.playbackStarted"));
        }
        stoppedByUserRef.current = false;

        clearAutoEndTimeout();
        const request = activeRequestRef.current;
        const estimatedMs = request ? estimatePlaybackMs(request) : null;
        if (estimatedMs !== null) {
          autoEndTimeoutRef.current = setTimeout(() => {
            autoEndTimeoutRef.current = null;
            endPlaybackSession();
          }, estimatedMs);
        }
      },
      onError: () => {
        endPlaybackSession();
        stoppedByUserRef.current = false;
        toast.error(t(options.failedToastKey ?? "toasts.playbackFailed"));
      },
    },
  });

  const stopPlayback = useStopPlaybackPlaybackStopPost({
    mutation: {
      onSuccess: () => {
        endPlaybackSession();
        toast.info(t(options.stoppedToastKey ?? "toasts.playbackStopped"));
      },
      onError: () => {
        toast.error(t(options.stopFailedToastKey ?? "toasts.playbackStopFailed"));
      },
    },
  });

  const openDialog = useCallback(() => {
    stoppedByUserRef.current = false;
    setDialogOpen(true);
  }, []);

  const startPlayback = useCallback(
    (data: PlaybackRequest) => {
      clearAutoEndTimeout();
      activeRequestRef.current = data;
      setIsPlaying(true);
      playSound.mutate({ data });
    },
    [clearAutoEndTimeout, playSound],
  );

  const stopActivePlayback = useCallback(() => {
    if (!isPlaying && !playSound.isPending) {
      return;
    }
    stoppedByUserRef.current = true;
    stopPlayback.mutate(undefined);
  }, [isPlaying, playSound.isPending, stopPlayback]);

  const handleDialogOpenChange = useCallback(
    (open: boolean) => {
      if (!open) {
        if (isPlaying || playSound.isPending) {
          stoppedByUserRef.current = true;
          stopActivePlayback();
        }
        setDialogOpen(false);
        return;
      }
      setDialogOpen(true);
    },
    [isPlaying, playSound.isPending, stopActivePlayback],
  );

  return {
    dialogOpen,
    openDialog,
    handleDialogOpenChange,
    isPlaying: isPlaying || playSound.isPending,
    isStarting: playSound.isPending && !isPlaying,
    isStopping: stopPlayback.isPending,
    startPlayback,
    stopActivePlayback,
  };
}
