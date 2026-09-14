import { useTranslation } from "react-i18next";
import { useListSoundsSoundsGet } from "@/api/generated";
import type { SoundsResponse } from "@/api/generated/schemas";
import { unwrapData } from "@/lib/api-helpers";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

interface SoundSelectProps {
  value: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export function SoundSelect({
  value,
  onValueChange,
  disabled,
  placeholder,
}: SoundSelectProps) {
  const { t } = useTranslation();
  const { data, isLoading } = useListSoundsSoundsGet();
  const sounds = unwrapData<SoundsResponse>(data);

  if (isLoading) return <Skeleton className="h-8 w-full" />;

  return (
    <Select value={value} onValueChange={onValueChange} disabled={disabled}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder={placeholder ?? t("sounds.selectPlaceholder")} />
      </SelectTrigger>
      <SelectContent>
        {sounds?.builtin && sounds.builtin.length > 0 && (
          <SelectGroup>
            <SelectLabel>{t("sounds.builtin")}</SelectLabel>
            {sounds.builtin.map((s) => (
              <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>
            ))}
          </SelectGroup>
        )}
        {sounds?.files && sounds.files.length > 0 && (
          <SelectGroup>
            <SelectLabel>{t("sounds.uploaded")}</SelectLabel>
            {sounds.files.map((s) => (
              <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>
            ))}
          </SelectGroup>
        )}
      </SelectContent>
    </Select>
  );
}
