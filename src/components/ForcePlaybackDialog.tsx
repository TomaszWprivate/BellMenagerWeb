import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface ForcePlaybackDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  soundLabel: string;
  isPlaying: boolean;
  isStarting: boolean;
  isStopping: boolean;
  onConfirm: () => void;
  onStop: () => void;
}

export function ForcePlaybackDialog({
  open,
  onOpenChange,
  soundLabel,
  isPlaying,
  isStarting,
  isStopping,
  onConfirm,
  onStop,
}: ForcePlaybackDialogProps) {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("playback.forceTitle")}</DialogTitle>
          <DialogDescription>
            {isPlaying
              ? t("playback.playingDescription", { sound: soundLabel })
              : t("playback.confirmDescription", { sound: soundLabel })}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-0">
          {isPlaying ? (
            <Button variant="destructive" onClick={onStop} disabled={isStopping}>
              {t("playback.stop")}
            </Button>
          ) : (
            <>
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isStarting}
              >
                {t("common.cancel")}
              </Button>
              <Button onClick={onConfirm} disabled={isStarting}>
                {t("common.play")}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
