import type { LessonSchema } from "@/api/generated/schemas";

export interface ScheduleParams {
  start: string;
  lesson_length: number;
  lesson_count: number;
  break_length?: number;
  breaks?: number[];
  global_start_sound?: string;
  global_end_sound?: string;
  lessons?: LessonSchema[];
}

function coerceNonNegativeInt(value: unknown, defaultValue = 0): number {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return defaultValue;
  return Math.floor(n);
}

export function parseTimeToMinutes(hhmm: string): number {
  const parts = hhmm.split(":", 2);
  if (parts.length !== 2) throw new Error("Time must be in HH:MM format");
  const hours = Number(parts[0]);
  const minutes = Number(parts[1]);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) {
    throw new Error("Time must be in HH:MM format");
  }
  if (minutes < 0 || minutes >= 60) throw new Error("Minutes must be between 0 and 59");
  if (hours < 0) throw new Error("Hour must be non-negative");
  return hours * 60 + minutes;
}

export function formatMinutesToTime(totalMin: number): string {
  const hh = Math.floor(totalMin / 60).toString().padStart(2, "0");
  const mm = (totalMin % 60).toString().padStart(2, "0");
  return `${hh}:${mm}`;
}

export function normalizeBreaks(
  breaks: number[] | undefined,
  lessonCount: number,
  defaultBreak: number,
): number[] {
  const target = Math.max(0, lessonCount - 1);
  const normalized = (breaks ?? []).map((entry) => coerceNonNegativeInt(entry, defaultBreak));
  if (normalized.length < target) {
    normalized.push(...Array(target - normalized.length).fill(defaultBreak));
  }
  return normalized.slice(0, target);
}

export function generateLessonsFromParams(
  params: ScheduleParams,
  existingLessons?: LessonSchema[],
): LessonSchema[] {
  const lessonLength = coerceNonNegativeInt(params.lesson_length, 0);
  const lessonCount = coerceNonNegativeInt(params.lesson_count, 0);
  const defaultBreak = coerceNonNegativeInt(params.break_length, 0);
  const defaultStartSound = params.global_start_sound ?? "default";
  const defaultEndSound = params.global_end_sound ?? "default";

  if (!params.start || lessonLength <= 0 || lessonCount <= 0) {
    return [];
  }

  let startMinutes: number;
  try {
    startMinutes = parseTimeToMinutes(params.start);
  } catch {
    return [];
  }

  const breaks = normalizeBreaks(params.breaks, lessonCount, defaultBreak);
  const prev = existingLessons ?? [];
  let current = startMinutes;
  const generated: LessonSchema[] = [];

  for (let i = 0; i < lessonCount; i++) {
    const idx = i + 1;
    const lessonStart = current;
    const lessonEnd = current + lessonLength;
    const prevItem = prev.find((entry) => entry.idx === idx);

    generated.push({
      idx,
      start: formatMinutesToTime(lessonStart),
      end: formatMinutesToTime(lessonEnd),
      start_sound: prevItem?.start_sound ?? defaultStartSound,
      end_sound: prevItem?.end_sound ?? defaultEndSound,
    });

    if (i < breaks.length) {
      current = lessonEnd + breaks[i];
    } else {
      current = lessonEnd;
    }
  }

  return generated;
}

export function getPresetLessons(params: ScheduleParams): LessonSchema[] {
  const stored = params.lessons ?? [];
  if (stored.length > 0) {
    return stored;
  }
  return generateLessonsFromParams(params);
}

export function createDefaultBreaks(lessonCount: number, breakLength: number): number[] {
  return normalizeBreaks([], lessonCount, breakLength);
}
