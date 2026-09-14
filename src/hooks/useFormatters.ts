import { useTranslation } from "react-i18next";
import { formatBytes, formatDateTime } from "@/lib/api-helpers";

export function useFormatters() {
  const { i18n, t } = useTranslation();
  const locale = i18n.language === "pl" ? "pl-PL" : "en-US";

  return {
    formatDateTime: (iso: string | null | undefined) => formatDateTime(iso, locale),
    formatBytes: (bytes: number) =>
      formatBytes(bytes, {
        bytes: t("units.bytes"),
        kilobytes: t("units.kilobytes"),
        megabytes: t("units.megabytes"),
      }),
    emDash: t("common.emDash"),
  };
}
