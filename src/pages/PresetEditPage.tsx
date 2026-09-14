import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  useCreatePresetPresetsPost,
  useGetPresetEndpointPresetsPresetIdGet,
  useReplacePresetPresetsPresetIdPut,
} from "@/api/generated";
import type { LessonSchema, PresetCreate, PresetResponse } from "@/api/generated/schemas";
import { PageHeader } from "@/components/PageHeader";
import { QueryState } from "@/components/QueryState";
import { ScheduleTable } from "@/components/ScheduleTable";
import { SoundSelect } from "@/components/SoundSelect";
import { TimeInput } from "@/components/TimeInput";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { unwrapData } from "@/lib/api-helpers";
import {
  createDefaultBreaks,
  generateLessonsFromParams,
  getPresetLessons,
  normalizeBreaks,
} from "@/lib/schedule";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { getListPresetsPresetsGetQueryKey } from "@/api/generated/presets/presets";

const defaultForm: PresetCreate = {
  name: "",
  start: "08:00",
  lesson_length: 45,
  lesson_count: 8,
  break_length: 10,
  breaks: [],
  global_start_sound: "default",
  global_end_sound: "default",
  lessons: [],
};

function toForm(preset: PresetResponse): PresetCreate {
  const breakLength = preset.break_length ?? 0;
  return {
    name: preset.name,
    start: preset.start,
    lesson_length: preset.lesson_length,
    lesson_count: preset.lesson_count,
    break_length: breakLength,
    breaks: normalizeBreaks(preset.breaks, preset.lesson_count, breakLength),
    global_start_sound: preset.global_start_sound,
    global_end_sound: preset.global_end_sound,
    lessons: preset.lessons.length > 0 ? preset.lessons : getPresetLessons(preset),
  };
}

export function PresetEditPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const isNew = id === "new";
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const presetQuery = useGetPresetEndpointPresetsPresetIdGet(id!, {
    query: { enabled: !isNew && !!id },
  });
  const existing = unwrapData<PresetResponse>(presetQuery.data);

  const initialForm = useMemo(
    () => (existing ? toForm(existing) : defaultForm),
    [existing],
  );

  const [dirtyForm, setDirtyForm] = useState<PresetCreate | null>(null);
  const form = dirtyForm ?? initialForm;

  const displayLessons = useMemo(() => {
    if ((form.lessons?.length ?? 0) > 0) {
      return form.lessons!;
    }
    return getPresetLessons(form);
  }, [form]);

  const displayBreaks = useMemo(
    () => normalizeBreaks(form.breaks, form.lesson_count, form.break_length ?? 0),
    [form.breaks, form.lesson_count, form.break_length],
  );

  const createPreset = useCreatePresetPresetsPost({
    mutation: {
      onSuccess: () => {
        toast.success(t("toasts.presetCreated"));
        void queryClient.invalidateQueries({ queryKey: getListPresetsPresetsGetQueryKey() });
        navigate("/presets");
      },
      onError: () => toast.error(t("toasts.presetCreateFailed")),
    },
  });

  const replacePreset = useReplacePresetPresetsPresetIdPut({
    mutation: {
      onSuccess: () => {
        toast.success(t("toasts.presetSaved"));
        void queryClient.invalidateQueries({ queryKey: getListPresetsPresetsGetQueryKey() });
        navigate("/presets");
      },
      onError: () => toast.error(t("toasts.presetSaveFailed")),
    },
  });

  const updateForm = (updater: (prev: PresetCreate) => PresetCreate) => {
    setDirtyForm((prev) => updater(prev ?? initialForm));
  };

  const updateField = <K extends keyof PresetCreate>(key: K, value: PresetCreate[K]) => {
    updateForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleGenerate = () => {
    const breaks = createDefaultBreaks(form.lesson_count, form.break_length ?? 0);
    const lessons = generateLessonsFromParams({ ...form, breaks }, displayLessons);
    updateForm((prev) => ({ ...prev, breaks, lessons }));
  };

  const handleBreakChange = (index: number, value: number) => {
    const breaks = [...displayBreaks];
    breaks[index] = value;
    const lessons = generateLessonsFromParams({ ...form, breaks }, displayLessons);
    updateForm((prev) => ({ ...prev, breaks, lessons }));
  };

  const handleLessonChange = (index: number, lesson: LessonSchema) => {
    const lessons = [...displayLessons];
    lessons[index] = lesson;
    updateForm((prev) => ({ ...prev, lessons }));
  };

  const applyQuickPreset = (lessonLength: number, lessonCount: number) => {
    updateForm((prev) => ({
      ...prev,
      start: "07:10",
      lesson_length: lessonLength,
      lesson_count: lessonCount,
      break_length: 5,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: PresetCreate = {
      ...form,
      breaks: displayBreaks,
      lessons: displayLessons,
    };
    if (isNew) {
      createPreset.mutate({ data: payload });
    } else if (id) {
      replacePreset.mutate({ presetId: id, data: payload });
    }
  };

  const isSaving = createPreset.isPending || replacePreset.isPending;

  return (
    <div>
      <PageHeader
        title={isNew ? t("presets.newPreset") : t("presets.editPreset")}
        description={t("presets.configureDescription")}
        actions={
          <Button variant="outline" asChild>
            <Link to="/presets">{t("common.cancel")}</Link>
          </Button>
        }
      />
      {!isNew && (
        <QueryState
          isLoading={presetQuery.isLoading}
          isError={presetQuery.isError}
          error={presetQuery.error}
        >
          <span />
        </QueryState>
      )}
      {(!presetQuery.isLoading || isNew) && (
        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{t("presets.general")}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="name">{t("common.name")}</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  required
                />
              </div>
              <div className="flex flex-wrap gap-2 sm:col-span-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => applyQuickPreset(45, 12)}
                >
                  {t("common.minutes", { count: 45 })}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => applyQuickPreset(30, 14)}
                >
                  {t("common.minutes", { count: 30 })}
                </Button>
              </div>
              <div className="space-y-2">
                <Label htmlFor="start">{t("presets.firstLessonStart")}</Label>
                <TimeInput
                  id="start"
                  value={form.start}
                  onChange={(v) => updateField("start", v)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lesson_count">{t("presets.lessonCount")}</Label>
                <Input
                  id="lesson_count"
                  type="number"
                  min={1}
                  value={form.lesson_count}
                  onChange={(e) => updateField("lesson_count", Number(e.target.value))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lesson_length">{t("presets.lessonLengthMin")}</Label>
                <Input
                  id="lesson_length"
                  type="number"
                  min={1}
                  value={form.lesson_length}
                  onChange={(e) => updateField("lesson_length", Number(e.target.value))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="break_length">{t("presets.defaultBreak")}</Label>
                <Input
                  id="break_length"
                  type="number"
                  min={0}
                  value={form.break_length ?? 0}
                  onChange={(e) => updateField("break_length", Number(e.target.value))}
                />
              </div>
              <div className="space-y-2">
                <Label>{t("presets.globalStartSound")}</Label>
                <SoundSelect
                  value={form.global_start_sound ?? "default"}
                  onValueChange={(v) => updateField("global_start_sound", v)}
                />
              </div>
              <div className="space-y-2">
                <Label>{t("presets.globalEndSound")}</Label>
                <SoundSelect
                  value={form.global_end_sound ?? "default"}
                  onValueChange={(v) => updateField("global_end_sound", v)}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle>{t("presets.lessons")}</CardTitle>
              <Button type="button" variant="outline" size="sm" onClick={handleGenerate}>
                {t("presets.generateSchedule")}
              </Button>
            </CardHeader>
            <CardContent>
              <ScheduleTable
                lessons={displayLessons}
                breaks={displayBreaks}
                mode="edit"
                onBreakChange={handleBreakChange}
                onLessonChange={handleLessonChange}
              />
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button type="submit" disabled={isSaving}>
              {isSaving
                ? t("common.saving")
                : isNew
                  ? t("presets.createPreset")
                  : t("common.saveChanges")}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
