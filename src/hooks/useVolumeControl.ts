import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";
import {
  getGetVolumeVolumeGetQueryKey,
  useGetVolumeVolumeGet,
  useUpdateVolumeVolumePut,
} from "@/api/generated";
import type { VolumeResponse } from "@/api/generated/schemas";
import { unwrapData } from "@/lib/api-helpers";
import { toast } from "sonner";

export function useVolumeControl() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const volumeQuery = useGetVolumeVolumeGet();
  const volume = unwrapData<VolumeResponse>(volumeQuery.data)?.volume ?? 50;
  const [dragVolume, setDragVolume] = useState<number | null>(null);
  const displayVolume = dragVolume ?? volume;

  const updateVolume = useUpdateVolumeVolumePut({
    mutation: {
      onSuccess: (response) => {
        queryClient.setQueryData(getGetVolumeVolumeGetQueryKey(), response);
        setDragVolume(null);
        toast.success(t("toasts.volumeUpdated"));
      },
      onError: () => {
        setDragVolume(null);
        toast.error(t("toasts.volumeUpdateFailed"));
      },
    },
  });

  const onVolumeChange = (value: number) => {
    setDragVolume(value);
  };

  const onVolumeCommit = (value: number) => {
    setDragVolume(value);
    updateVolume.mutate({ data: { volume: value } });
  };

  return {
    volumeQuery,
    displayVolume,
    isUpdating: updateVolume.isPending,
    onVolumeChange,
    onVolumeCommit,
  };
}
