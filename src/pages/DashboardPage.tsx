import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  useListPresetsPresetsGet,
  useListSoundsSoundsGet,
  usePlaySoundPlaybackPost,
  useSchedulerStatusSchedulerStatusGet,
} from "@/api/generated";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { NextEventCountdown } from "@/components/NextEventCountdown";
import { PageHeader } from "@/components/PageHeader";
import { QueryState } from "@/components/QueryState";
import { ScheduleTable } from "@/components/ScheduleTable";
import { SoundSelect } from "@/components/SoundSelect";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import type { PresetResponse, SchedulerStatusResponse, SoundsResponse } from "@/api/generated/schemas";
import { useFormatters } from "@/hooks/useFormatters";
import { useVolumeControl } from "@/hooks/useVolumeControl";
import { unwrapData } from "@/lib/api-helpers";
import { getPresetLessons, normalizeBreaks } from "@/lib/schedule";
import { getSoundLabel } from "@/lib/sounds";
import { toast } from "sonner";

export function DashboardPage() {
  const { t } = useTranslation();
  const { emDash } = useFormatters();
  const { data, isLoading, isError, error, refetch } = useSchedulerStatusSchedulerStatusGet({
    query: { refetchInterval: 30000 },
  });
  const status = unwrapData<SchedulerStatusResponse>(data);
  const presetsQuery = useListPresetsPresetsGet();
  const presets = unwrapData<PresetResponse[]>(presetsQuery.data) ?? [];
  const {
    displayVolume,
    isUpdating: isUpdatingVolume,
    onVolumeChange,
    onVolumeCommit,
  } = useVolumeControl();
  const [testSound, setTestSound] = useState("default");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const soundsQuery = useListSoundsSoundsGet();
  const sounds = unwrapData<SoundsResponse>(soundsQuery.data);

  const todayPreset = useMemo(
    () => (status?.preset_id ? presets.find((p) => p.id === status.preset_id) : undefined),
    [status?.preset_id, presets],
  );

  const todayLessons = todayPreset ? getPresetLessons(todayPreset) : [];
  const todayBreaks = todayPreset
    ? normalizeBreaks(todayPreset.breaks, todayPreset.lesson_count, todayPreset.break_length ?? 0)
    : [];

  const playSound = usePlaySoundPlaybackPost({
    mutation: {
      onSuccess: () => {
        setConfirmOpen(false);
        toast.success(t("toasts.soundPlayed"));
      },
      onError: () => toast.error(t("toasts.soundPlayFailed")),
    },
  });

  const pageLoading = isLoading || presetsQuery.isLoading;
  const pageError = isError || presetsQuery.isError;

  return (
    <div>
      <PageHeader
        title={t("dashboard.title")}
        description={t("dashboard.description")}
        actions={
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            {t("common.refresh")}
          </Button>
        }
      />
      <QueryState isLoading={pageLoading} isError={pageError} error={error}>
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                {t("dashboard.scheduler")}
                <Badge variant={status?.running ? "default" : "secondary"}>
                  {status?.running ? t("status.running") : t("status.stopped")}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t("dashboard.today")}</span>
                <span>{status?.today ?? emDash}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t("dashboard.preset")}</span>
                <span>{status?.preset_name ?? t("dashboard.noneAssigned")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t("dashboard.eventsToday")}</span>
                <span>{status?.events_today ?? 0}</span>
              </div>
              {status?.next_event_at ? (
                <NextEventCountdown
                  nextEventAt={status.next_event_at}
                  nextEventDescription={status.next_event_description}
                  onExpired={() => refetch()}
                />
              ) : (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t("dashboard.nextEvent")}</span>
                  <span>{emDash}</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("dashboard.quickControls")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span>{t("dashboard.volume")}</span>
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
              </div>
              <div className="space-y-2">
                <span className="text-sm">{t("dashboard.testSound")}</span>
                <SoundSelect value={testSound} onValueChange={setTestSound} />
                <Button
                  className="w-full"
                  onClick={() => setConfirmOpen(true)}
                  disabled={playSound.isPending}
                >
                  {t("common.play")}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>{t("dashboard.todaysLessons")}</CardTitle>
            </CardHeader>
            <CardContent>
              {todayPreset && todayLessons.length > 0 ? (
                <ScheduleTable
                  lessons={todayLessons}
                  breaks={todayBreaks}
                  mode="view"
                />
              ) : (
                <p className="text-sm text-muted-foreground">
                  {status?.preset_id
                    ? t("dashboard.noLessonsInPreset")
                    : t("dashboard.noPresetForToday")}
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </QueryState>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={t("playback.forceTitle")}
        description={t("playback.confirmDescription", {
          sound: getSoundLabel(sounds, testSound),
        })}
        confirmLabel={t("common.play")}
        destructive={false}
        onConfirm={() => playSound.mutate({ data: { sound: testSound } })}
        isLoading={playSound.isPending}
      />
    </div>
  );
}
