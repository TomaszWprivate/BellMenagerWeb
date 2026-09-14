import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  useGetWeeklyAssignmentsWeeklyAssignmentsGet,
  useListPresetsPresetsGet,
  useUpdateWeeklyAssignmentsWeeklyAssignmentsPut,
} from "@/api/generated";
import type {
  PresetResponse,
  WeeklyAssignmentsResponse,
  WeeklyAssignmentsUpdate,
} from "@/api/generated/schemas";
import { PageHeader } from "@/components/PageHeader";
import { QueryState } from "@/components/QueryState";
import { ScheduleTable } from "@/components/ScheduleTable";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { unwrapData } from "@/lib/api-helpers";
import { getPresetLessons, normalizeBreaks } from "@/lib/schedule";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const DAYS: { key: keyof WeeklyAssignmentsUpdate; labelKey: string }[] = [
  { key: "monday", labelKey: "schedule.days.monday" },
  { key: "tuesday", labelKey: "schedule.days.tuesday" },
  { key: "wednesday", labelKey: "schedule.days.wednesday" },
  { key: "thursday", labelKey: "schedule.days.thursday" },
  { key: "friday", labelKey: "schedule.days.friday" },
  { key: "saturday", labelKey: "schedule.days.saturday" },
  { key: "sunday", labelKey: "schedule.days.sunday" },
];

function toForm(assignments: WeeklyAssignmentsResponse | undefined): WeeklyAssignmentsUpdate {
  return {
    monday: assignments?.monday ?? null,
    tuesday: assignments?.tuesday ?? null,
    wednesday: assignments?.wednesday ?? null,
    thursday: assignments?.thursday ?? null,
    friday: assignments?.friday ?? null,
    saturday: assignments?.saturday ?? null,
    sunday: assignments?.sunday ?? null,
  };
}

function DayAssignment({
  label,
  presetId,
  presets,
  onPresetChange,
}: {
  label: string;
  presetId: string | null;
  presets: PresetResponse[];
  onPresetChange: (value: string | null) => void;
}) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const preset = presetId ? presets.find((p) => p.id === presetId) : undefined;
  const lessons = preset ? getPresetLessons(preset) : [];
  const breaks = preset
    ? normalizeBreaks(preset.breaks, preset.lesson_count, preset.break_length ?? 0)
    : [];

  return (
    <div className="space-y-2 rounded-lg border p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Label className="sm:w-32">{label}</Label>
        <Select
          value={presetId ?? "none"}
          onValueChange={(v) => onPresetChange(v === "none" ? null : v)}
        >
          <SelectTrigger className="w-full sm:max-w-md">
            <SelectValue placeholder={t("schedule.noPreset")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">{t("schedule.noPreset")}</SelectItem>
            {presets.map((p) => (
              <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {preset && lessons.length > 0 && (
        <div>
          <button
            type="button"
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            onClick={() => setExpanded((v) => !v)}
          >
            <ChevronDown
              className={cn("size-4 transition-transform", expanded && "rotate-180")}
            />
            {expanded ? t("schedule.hideLessons") : t("schedule.showLessons")}{" "}
            {t("schedule.lessonCount", { count: lessons.length })}
          </button>
          {expanded && (
            <div className="mt-3">
              <ScheduleTable
                lessons={lessons}
                breaks={breaks}
                mode="view"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function WeeklySchedulePage() {
  const { t } = useTranslation();
  const assignmentsQuery = useGetWeeklyAssignmentsWeeklyAssignmentsGet();
  const presetsQuery = useListPresetsPresetsGet();
  const assignments = unwrapData<WeeklyAssignmentsResponse>(assignmentsQuery.data);
  const presets = unwrapData<PresetResponse[]>(presetsQuery.data) ?? [];

  const [overrides, setOverrides] = useState<WeeklyAssignmentsUpdate>({});
  const form = useMemo(
    () => ({ ...toForm(assignments), ...overrides }),
    [assignments, overrides],
  );

  const updateAssignments = useUpdateWeeklyAssignmentsWeeklyAssignmentsPut({
    mutation: {
      onSuccess: () => {
        toast.success(t("toasts.scheduleSaved"));
        setOverrides({});
      },
      onError: () => toast.error(t("toasts.scheduleSaveFailed")),
    },
  });

  const isLoading = assignmentsQuery.isLoading || presetsQuery.isLoading;
  const isError = assignmentsQuery.isError || presetsQuery.isError;

  return (
    <div>
      <PageHeader
        title={t("schedule.title")}
        description={t("schedule.description")}
      />
      <QueryState isLoading={isLoading} isError={isError}>
        <Card>
          <CardHeader>
            <CardTitle>{t("schedule.dayAssignments")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {DAYS.map(({ key, labelKey }) => (
              <DayAssignment
                key={key}
                label={t(labelKey)}
                presetId={form[key] ?? null}
                presets={presets}
                onPresetChange={(value) =>
                  setOverrides((prev) => ({ ...prev, [key]: value }))
                }
              />
            ))}
            <div className="flex justify-end pt-2">
              <Button
                onClick={() => updateAssignments.mutate({ data: form })}
                disabled={updateAssignments.isPending}
              >
                {updateAssignments.isPending ? t("common.saving") : t("schedule.saveSchedule")}
              </Button>
            </div>
          </CardContent>
        </Card>
      </QueryState>
    </div>
  );
}
