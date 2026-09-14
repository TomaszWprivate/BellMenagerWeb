import type { SoundsResponse } from "@/api/generated/schemas";

export function getSoundLabel(sounds: SoundsResponse | undefined, id: string): string {
  if (!sounds) return id;
  const all = [...(sounds.builtin ?? []), ...(sounds.files ?? [])];
  return all.find((s) => s.id === id)?.label ?? id;
}
