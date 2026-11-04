import { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  useCreateUserUsersPost,
  useDeleteUserEndpointUsersUserIdDelete,
  useListUsersUsersGet,
  useUpdateUserEndpointUsersUserIdPatch,
} from "@/api/generated";
import type { UserResponse } from "@/api/generated/schemas";
import { UserRole } from "@/api/generated/schemas";
import { PageHeader } from "@/components/PageHeader";
import { QueryState } from "@/components/QueryState";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useFormatters } from "@/hooks/useFormatters";
import { useAuth } from "@/auth/AuthContext";
import { getApiErrorMessage } from "@/lib/errors";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { getListUsersUsersGetQueryKey } from "@/api/generated/users/users";

export function UsersPage() {
  const { t } = useTranslation();
  const { formatDateTime } = useFormatters();
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();
  const { data, isLoading, isError, error } = useListUsersUsersGet();
  const users = data ?? [];
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<UserResponse | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>(UserRole.operator);
  const [isActive, setIsActive] = useState(true);

  const invalidate = () =>
    void queryClient.invalidateQueries({ queryKey: getListUsersUsersGetQueryKey() });

  const createUser = useCreateUserUsersPost({
    mutation: {
      onSuccess: () => {
        toast.success(t("toasts.userCreated"));
        invalidate();
        setDialogOpen(false);
      },
      onError: (error) => toast.error(getApiErrorMessage(error, t("toasts.userCreateFailed"))),
    },
  });

  const updateUser = useUpdateUserEndpointUsersUserIdPatch({
    mutation: {
      onSuccess: () => {
        toast.success(t("toasts.userUpdated"));
        invalidate();
        setDialogOpen(false);
      },
      onError: (error) => toast.error(getApiErrorMessage(error, t("toasts.userUpdateFailed"))),
    },
  });

  const deleteUser = useDeleteUserEndpointUsersUserIdDelete({
    mutation: {
      onSuccess: () => {
        toast.success(t("toasts.userDeleted"));
        invalidate();
        setDeleteId(null);
      },
      onError: (error) => toast.error(getApiErrorMessage(error, t("toasts.userDeleteFailed"))),
    },
  });

  const openCreate = () => {
    setEditing(null);
    setUsername("");
    setPassword("");
    setRole(UserRole.operator);
    setIsActive(true);
    setDialogOpen(true);
  };

  const openEdit = (user: UserResponse) => {
    const isSelf = user.id === currentUser?.id;
    setEditing(user);
    setUsername(user.username);
    setPassword("");
    setRole(user.role);
    setIsActive(isSelf ? true : user.is_active);
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (editing) {
      const isSelf = editing.id === currentUser?.id;
      if (isSelf && !isActive) {
        toast.error(t("toasts.userUpdateFailed"));
        return;
      }
      updateUser.mutate({
        userId: editing.id,
        data: {
          username,
          password: password || null,
          role,
          is_active: isSelf ? true : isActive,
        },
      });
    } else {
      createUser.mutate({
        data: { username, password, role, is_active: isActive },
      });
    }
  };

  const roleLabel = (userRole: UserRole) =>
    userRole === UserRole.admin ? t("roles.admin") : t("roles.operator");

  return (
    <div>
      <PageHeader
        title={t("users.title")}
        description={t("users.description")}
        actions={
          <Button onClick={openCreate}>
            <Plus className="size-4" />
            {t("users.newUser")}
          </Button>
        }
      />
      <QueryState isLoading={isLoading} isError={isError} error={error}>
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("users.username")}</TableHead>
                <TableHead>{t("users.role")}</TableHead>
                <TableHead>{t("users.active")}</TableHead>
                <TableHead className="hidden md:table-cell">{t("users.created")}</TableHead>
                <TableHead className="w-24">{t("common.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => {
                const isSelf = user.id === currentUser?.id;
                return (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">
                    <span className="inline-flex flex-wrap items-center gap-2">
                      {user.username}
                      {isSelf ? <Badge variant="outline">{t("users.you")}</Badge> : null}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{roleLabel(user.role)}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={user.is_active ? "default" : "secondary"}>
                      {user.is_active ? t("status.active") : t("status.inactive")}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-muted-foreground">
                    {formatDateTime(user.created_at)}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon-sm" onClick={() => openEdit(user)}>
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        disabled={isSelf}
                        onClick={() => setDeleteId(user.id)}
                      >
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
              })}
            </TableBody>
          </Table>
        </div>
      </QueryState>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? t("users.editUser") : t("users.newUser")}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>{t("users.username")}</Label>
              <Input value={username} onChange={(e) => setUsername(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>
                {editing ? t("users.newPassword") : t("users.password")}
              </Label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required={!editing}
              />
            </div>
            <div className="space-y-2">
              <Label>{t("users.role")}</Label>
              <Select value={role} onValueChange={(v) => setRole(v as UserRole)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={UserRole.admin}>{t("roles.admin")}</SelectItem>
                  <SelectItem value={UserRole.operator}>{t("roles.operator")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between">
              <Label>{t("users.active")}</Label>
              <Switch
                checked={isActive}
                onCheckedChange={setIsActive}
                disabled={editing?.id === currentUser?.id}
              />
            </div>
            <Button
              className="w-full"
              onClick={handleSave}
              disabled={createUser.isPending || updateUser.isPending}
            >
              {editing ? t("common.saveChanges") : t("users.createUser")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title={t("users.deleteTitle")}
        description={t("users.deleteDescription")}
        onConfirm={() => {
          if (deleteId && deleteId !== currentUser?.id) {
            deleteUser.mutate({ userId: deleteId });
          }
        }}
        isLoading={deleteUser.isPending}
      />
    </div>
  );
}
