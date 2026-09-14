import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  useListSoundsSoundsGet,
  usePlaySoundPlaybackPost,
  useSchedulerStatusSchedulerStatusGet,
} from "@/api/generated";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { PageHeader } from "@/components/PageHeader";
import { QueryState } from "@/components/QueryState";
import { SoundSelect } from "@/components/SoundSelect";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import type { SchedulerStatusResponse, SoundsResponse } from "@/api/generated/schemas";
import { useFormatters } from "@/hooks/useFormatters";
import { useVolumeControl } from "@/hooks/useVolumeControl";
import { unwrapData } from "@/lib/api-helpers";
import { getSoundLabel } from "@/lib/sounds";
import { toast } from "sonner";

export function ControlsPage() {
  const { t } = useTranslation();
  const { emDash } = useFormatters();
  const schedulerQuery = useSchedulerStatusSchedulerStatusGet();
  const status = unwrapData<SchedulerStatusResponse>(schedulerQuery.data);
  const {
    volumeQuery,
    displayVolume,
    isUpdating: isUpdatingVolume,
    onVolumeChange,
    onVolumeCommit,
  } = useVolumeControl();
  const [sound, setSound] = useState("default");
  const [startOffset, setStartOffset] = useState("");
  const [duration, setDuration] = useState("");
  const [frequency, setFrequency] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const soundsQuery = useListSoundsSoundsGet();
  const sounds = unwrapData<SoundsResponse>(soundsQuery.data);

  const playSound = usePlaySoundPlaybackPost({
    mutation: {
      onSuccess: () => {
        setConfirmOpen(false);
        toast.success(t("toasts.playbackStarted"));
      },
      onError: () => toast.error(t("toasts.playbackFailed")),
    },
  });

  const handlePlay = () => {
    playSound.mutate({
      data: {
        sound,
        start_offset: startOffset === "" ? null : Number(startOffset),
        duration: duration === "" ? null : Number(duration),
        frequency: frequency === "" ? null : Number(frequency),
      },
    });
  };

  return (
    <div>
      <PageHeader
        title={t("controls.title")}
        description={t("controls.description")}
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {t("dashboard.scheduler")}
              <Badge variant={status?.running ? "default" : "secondary"}>
                {status?.running ? t("status.running") : t("status.stopped")}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <QueryState
              isLoading={schedulerQuery.isLoading}
              isError={schedulerQuery.isError}
              skeletonRows={2}
            >
              <p>
                <span className="text-muted-foreground">{t("controls.todaysPreset")} </span>
                {status?.preset_name ?? t("common.none")}
              </p>
              <p>
                <span className="text-muted-foreground">{t("controls.nextEvent")} </span>
                {status?.next_event_description ?? emDash}
              </p>
            </QueryState>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("dashboard.volume")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <QueryState
              isLoading={volumeQuery.isLoading}
              isError={volumeQuery.isError}
              skeletonRows={1}
            >
              <div className="flex items-center justify-between text-sm">
                <span>{t("controls.systemVolume")}</span>
                <span className="font-medium">{displayVolume}%</span>
              </div>
              <Slider
                value={[displayVolume]}
                onValueChange={(v) => onVolumeChange(v[0])}
                onValueCommit={(v) => onVolumeCommit(v[0])}
                max={100}
                step={1}
                disabled={isUpdatingVolume}
              />
            </QueryState>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t("controls.testPlayback")}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label>{t("controls.sound")}</Label>
              <SoundSelect value={sound} onValueChange={setSound} />
            </div>
            <div className="space-y-2">
              <Label>{t("controls.startOffset")}</Label>
              <Input
                type="number"
                min={0}
                step={0.1}
                value={startOffset}
                onChange={(e) => setStartOffset(e.target.value)}
                placeholder={t("common.optional")}
              />
            </div>
            <div className="space-y-2">
              <Label>{t("controls.duration")}</Label>
              <Input
                type="number"
                min={0}
                step={0.1}
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder={t("common.optional")}
              />
            </div>
            <div className="space-y-2">
              <Label>{t("controls.frequency")}</Label>
              <Input
                type="number"
                min={0}
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                placeholder={t("controls.frequencyPlaceholder")}
              />
            </div>
            <div className="sm:col-span-2">
              <Button
                className="w-full sm:w-auto"
                disabled={playSound.isPending}
                onClick={() => setConfirmOpen(true)}
              >
                {t("controls.playSound")}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={t("playback.forceTitle")}
        description={t("playback.confirmDescription", {
          sound: getSoundLabel(sounds, sound),
        })}
        confirmLabel={t("common.play")}
        destructive={false}
        onConfirm={handlePlay}
        isLoading={playSound.isPending}
      />
    </div>
  );
}
