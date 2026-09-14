import { useCallback, useRef, useState } from "react";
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

export function useForcePlayback(options: UseForcePlaybackOptions = {}) {
  const { t } = useTranslation();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const stoppedByUserRef = useRef(false);

  const playSound = usePlaySoundPlaybackPost({
    mutation: {
      onSuccess: () => {
        setIsPlaying(false);
        setDialogOpen(false);
        if (!stoppedByUserRef.current) {
          toast.success(t(options.startedToastKey ?? "toasts.playbackStarted"));
        }
        stoppedByUserRef.current = false;
      },
      onError: () => {
        setIsPlaying(false);
        setDialogOpen(false);
        stoppedByUserRef.current = false;
        toast.error(t(options.failedToastKey ?? "toasts.playbackFailed"));
      },
    },
  });

  const stopPlayback = useStopPlaybackPlaybackStopPost({
    mutation: {
      onSuccess: () => {
        stoppedByUserRef.current = true;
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
      setIsPlaying(true);
      playSound.mutate({ data });
    },
    [playSound],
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
