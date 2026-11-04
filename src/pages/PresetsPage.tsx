import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useDeletePresetPresetsPresetIdDelete, useListPresetsPresetsGet } from "@/api/generated";
import { PageHeader } from "@/components/PageHeader";
import { QueryState } from "@/components/QueryState";
import { EmptyState } from "@/components/EmptyState";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import axios from "axios";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/errors";
import { useQueryClient } from "@tanstack/react-query";
import { getListPresetsPresetsGetQueryKey } from "@/api/generated/presets/presets";

export function PresetsPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { data, isLoading, isError, error } = useListPresetsPresetsGet();
  const presets = data ?? [];
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const deletePreset = useDeletePresetPresetsPresetIdDelete({
    mutation: {
      onSuccess: () => {
        toast.success(t("toasts.presetDeleted"));
        void queryClient.invalidateQueries({ queryKey: getListPresetsPresetsGetQueryKey() });
        setDeleteId(null);
      },
      onError: (error) => {
        setDeleteId(null);
        if (axios.isAxiosError(error) && error.response?.status === 409) {
          toast.error(t("toasts.presetDeleteAssigned"));
          return;
        }
        toast.error(getApiErrorMessage(error, t("toasts.presetDeleteFailed")));
      },
    },
  });

  return (
    <div>
      <PageHeader
        title={t("presets.title")}
        description={t("presets.description")}
        actions={
          <Button asChild>
            <Link to="/presets/new">
              <Plus className="size-4" />
              {t("presets.newPreset")}
            </Link>
          </Button>
        }
      />
      <QueryState isLoading={isLoading} isError={isError} error={error}>
        {presets.length === 0 ? (
          <EmptyState
            title={t("presets.emptyTitle")}
            description={t("presets.emptyDescription")}
          />
        ) : (
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("common.name")}</TableHead>
                  <TableHead>{t("common.start")}</TableHead>
                  <TableHead>{t("presets.lessons")}</TableHead>
                  <TableHead className="hidden sm:table-cell">{t("presets.lessonLength")}</TableHead>
                  <TableHead className="w-24">{t("common.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {presets.map((preset) => (
                  <TableRow key={preset.id}>
                    <TableCell className="font-medium">{preset.name}</TableCell>
                    <TableCell>{preset.start}</TableCell>
                    <TableCell>{preset.lesson_count}</TableCell>
                    <TableCell className="hidden sm:table-cell">
                      {t("common.minutes", { count: preset.lesson_length })}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon-sm" asChild>
                          <Link to={`/presets/${preset.id}`}>
                            <Pencil className="size-4" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => setDeleteId(preset.id)}
                        >
                          <Trash2 className="size-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </QueryState>
      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title={t("presets.deleteTitle")}
        description={t("presets.deleteDescription")}
        onConfirm={() => deleteId && deletePreset.mutate({ presetId: deleteId })}
        isLoading={deletePreset.isPending}
      />
    </div>
  );
}
