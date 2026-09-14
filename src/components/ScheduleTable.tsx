import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { LessonSchema } from "@/api/generated/schemas";
import { SoundSelect } from "@/components/SoundSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface ScheduleTableProps {
  lessons: LessonSchema[];
  breaks?: number[];
  mode: "edit" | "view";
  onBreakChange?: (index: number, value: number) => void;
  onLessonChange?: (index: number, lesson: LessonSchema) => void;
}

export function ScheduleTable({
  lessons,
  breaks = [],
  mode,
  onBreakChange,
  onLessonChange,
}: ScheduleTableProps) {
  const { t } = useTranslation();
  const [editingBreak, setEditingBreak] = useState<number | null>(null);
  const [breakDraft, setBreakDraft] = useState("");

  if (lessons.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {t("schedule.table.empty")}
      </p>
    );
  }

  const startBreakEdit = (index: number) => {
    setEditingBreak(index);
    setBreakDraft(String(breaks[index] ?? 0));
  };

  const saveBreakEdit = (index: number) => {
    const value = Math.max(0, Number(breakDraft) || 0);
    onBreakChange?.(index, value);
    setEditingBreak(null);
  };

  const showSounds = mode === "edit";
  const showBreaks = mode === "edit" || breaks.length > 0;

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>#</TableHead>
            <TableHead>{t("common.start")}</TableHead>
            <TableHead>{t("common.end")}</TableHead>
            {showBreaks && <TableHead>{t("schedule.table.break")}</TableHead>}
            {showSounds && <TableHead>{t("schedule.table.startSound")}</TableHead>}
            {showSounds && <TableHead>{t("schedule.table.endSound")}</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {lessons.map((lesson, index) => {
            const breakIndex = lesson.idx - 1;
            const isLastLesson = index === lessons.length - 1;
            const breakValue = breaks[breakIndex];

            return (
              <TableRow key={lesson.idx}>
                <TableCell>{lesson.idx}</TableCell>
                <TableCell>{lesson.start}</TableCell>
                <TableCell>{lesson.end}</TableCell>
                {showBreaks && (
                  <TableCell>
                    {isLastLesson ? (
                      t("common.emDash")
                    ) : mode === "edit" && editingBreak === breakIndex ? (
                      <div className="flex items-center gap-1">
                        <Input
                          type="number"
                          min={0}
                          className="h-8 w-16"
                          value={breakDraft}
                          onChange={(e) => setBreakDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") saveBreakEdit(breakIndex);
                            if (e.key === "Escape") setEditingBreak(null);
                          }}
                          autoFocus
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => saveBreakEdit(breakIndex)}
                        >
                          {t("common.save")}
                        </Button>
                      </div>
                    ) : mode === "edit" ? (
                      <button
                        type="button"
                        className="text-sm hover:underline"
                        onClick={() => startBreakEdit(breakIndex)}
                      >
                        {t("common.minutes", { count: breakValue ?? 0 })}
                      </button>
                    ) : (
                      <span>{t("common.minutes", { count: breakValue ?? 0 })}</span>
                    )}
                  </TableCell>
                )}
                {showSounds && (
                  <TableCell>
                    <SoundSelect
                      value={lesson.start_sound ?? "default"}
                      onValueChange={(v) =>
                        onLessonChange?.(index, { ...lesson, start_sound: v })
                      }
                    />
                  </TableCell>
                )}
                {showSounds && (
                  <TableCell>
                    <SoundSelect
                      value={lesson.end_sound ?? "default"}
                      onValueChange={(v) =>
                        onLessonChange?.(index, { ...lesson, end_sound: v })
                      }
                    />
                  </TableCell>
                )}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
