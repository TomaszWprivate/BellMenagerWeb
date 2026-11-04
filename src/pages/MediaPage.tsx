import { useRef, useState } from "react";
import { Play, Trash2, Upload } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  useDeleteMediaEndpointMediaMediaIdDelete,
  useListMediaMediaGet,
  useUpdateMediaEndpointMediaMediaIdPatch,
  useUploadMediaMediaPost,
} from "@/api/generated";
import type { MediaResponse } from "@/api/generated/schemas";
import { PageHeader } from "@/components/PageHeader";
import { QueryState } from "@/components/QueryState";
import { EmptyState } from "@/components/EmptyState";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { MediaTrimEditor } from "@/components/MediaTrimEditor";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useFormatters } from "@/hooks/useFormatters";
import { playMediaPreview } from "@/lib/media";
import { getApiErrorMessage } from "@/lib/errors";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { getListMediaMediaGetQueryKey } from "@/api/generated/media/media";

export function MediaPage() {
  const { t } = useTranslation();
  const { formatBytes, formatDateTime } = useFormatters();
  const fileRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();
  const { data, isLoading, isError, error } = useListMediaMediaGet();
  const media = data ?? [];
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editItem, setEditItem] = useState<MediaResponse | null>(null);
  const [editName, setEditName] = useState("");
  const [editTrimStart, setEditTrimStart] = useState(0);
  const [editTrimEnd, setEditTrimEnd] = useState<number | null>(null);

  const upload = useUploadMediaMediaPost({
    mutation: {
      onSuccess: () => {
        toast.success(t("toasts.fileUploaded"));
        void queryClient.invalidateQueries({ queryKey: getListMediaMediaGetQueryKey() });
      },
      onError: (error) => toast.error(getApiErrorMessage(error, t("toasts.uploadFailed"))),
    },
  });

  const updateMedia = useUpdateMediaEndpointMediaMediaIdPatch({
    mutation: {
      onSuccess: () => {
        toast.success(t("toasts.mediaUpdated"));
        void queryClient.invalidateQueries({ queryKey: getListMediaMediaGetQueryKey() });
        setEditItem(null);
      },
      onError: (error) => toast.error(getApiErrorMessage(error, t("toasts.updateFailed"))),
    },
  });

  const deleteMedia = useDeleteMediaEndpointMediaMediaIdDelete({
    mutation: {
      onSuccess: () => {
        toast.success(t("toasts.mediaDeleted"));
        void queryClient.invalidateQueries({ queryKey: getListMediaMediaGetQueryKey() });
        setDeleteId(null);
      },
      onError: (error) => toast.error(getApiErrorMessage(error, t("toasts.deleteFailed"))),
    },
  });

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) upload.mutate({ data: { file } });
    e.target.value = "";
  };

  const openEdit = (item: MediaResponse) => {
    setEditItem(item);
    setEditName(item.original_name);
    setEditTrimStart(item.trim_start);
    setEditTrimEnd(item.trim_end);
  };

  const handlePlay = async (item: MediaResponse) => {
    try {
      await playMediaPreview(item.id, {
        trim_start: item.trim_start,
        trim_end: item.trim_end,
      });
    } catch {
      toast.error(t("toasts.playMediaFailed"));
    }
  };

  return (
    <div>
      <PageHeader
        title={t("media.title")}
        description={t("media.description")}
        actions={
          <>
            <input
              ref={fileRef}
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={handleUpload}
            />
            <Button onClick={() => fileRef.current?.click()} disabled={upload.isPending}>
              <Upload className="size-4" />
              {t("common.upload")}
            </Button>
          </>
        }
      />
      <QueryState isLoading={isLoading} isError={isError} error={error}>
        {media.length === 0 ? (
          <EmptyState
            title={t("media.emptyTitle")}
            description={t("media.emptyDescription")}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {media.map((item) => (
              <Card key={item.id}>
                <CardContent className="space-y-3 pt-4">
                  <div>
                    <p className="font-medium truncate">{item.original_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatBytes(item.size_bytes)} · {formatDateTime(item.created_at)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" onClick={() => handlePlay(item)}>
                      <Play className="size-4" />
                      {t("common.play")}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => openEdit(item)}>
                      {t("common.edit")}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setDeleteId(item.id)}>
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </QueryState>

      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title={t("media.deleteTitle")}
        description={t("media.deleteDescription")}
        onConfirm={() => deleteId && deleteMedia.mutate({ mediaId: deleteId })}
        isLoading={deleteMedia.isPending}
      />

      <Dialog open={editItem !== null} onOpenChange={(open) => !open && setEditItem(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("media.editTitle")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>{t("media.displayName")}</Label>
              <Input value={editName} onChange={(e) => setEditName(e.target.value)} />
            </div>
            {editItem ? (
              <MediaTrimEditor
                item={editItem}
                trimStart={editTrimStart}
                trimEnd={editTrimEnd}
                labels={{
                  section: t("media.trimSection"),
                  start: t("media.trimStart"),
                  end: t("media.trimEnd"),
                  endPlaceholder: t("media.trimEndPlaceholder"),
                }}
                onChange={({ trimStart, trimEnd }) => {
                  setEditTrimStart(trimStart);
                  setEditTrimEnd(trimEnd);
                }}
              />
            ) : null}
            <Button
              className="w-full"
              disabled={updateMedia.isPending}
              onClick={() =>
                editItem &&
                updateMedia.mutate({
                  mediaId: editItem.id,
                  data: {
                    original_name: editName,
                    trim_start: editTrimStart,
                    trim_end: editTrimEnd,
                  },
                })
              }
            >
              {t("common.save")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
