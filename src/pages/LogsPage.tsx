import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useGetLogsLogsGet } from "@/api/generated";
import { PageHeader } from "@/components/PageHeader";
import { QueryState } from "@/components/QueryState";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import type { LogsResponse } from "@/api/generated/schemas";
import { unwrapData } from "@/lib/api-helpers";

const LINE_OPTIONS = [200, 500, 1000];

export function LogsPage() {
  const { t } = useTranslation();
  const [lines, setLines] = useState(200);
  const [autoRefresh, setAutoRefresh] = useState(false);

  const { data, isLoading, isError, error, refetch, isFetching } = useGetLogsLogsGet(
    { lines },
    { query: { refetchInterval: autoRefresh ? 5000 : false } },
  );
  const logs = unwrapData<LogsResponse>(data);

  return (
    <div>
      <PageHeader
        title={t("logs.title")}
        description={t("logs.description")}
        actions={
          <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
            {t("common.refresh")}
          </Button>
        }
      />
      <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Label>{t("logs.lines")}</Label>
          <Select value={String(lines)} onValueChange={(v) => setLines(Number(v))}>
            <SelectTrigger className="w-28">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LINE_OPTIONS.map((n) => (
                <SelectItem key={n} value={String(n)}>{n}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <Switch checked={autoRefresh} onCheckedChange={setAutoRefresh} id="auto-refresh" />
          <Label htmlFor="auto-refresh">{t("logs.autoRefresh")}</Label>
        </div>
      </div>
      <QueryState isLoading={isLoading} isError={isError} error={error}>
        <Card>
          <CardContent className="p-0">
            <pre className="max-h-[70vh] overflow-auto p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap break-all">
              {logs?.lines.length ? logs.lines.join("\n") : t("logs.empty")}
            </pre>
          </CardContent>
        </Card>
      </QueryState>
    </div>
  );
}
