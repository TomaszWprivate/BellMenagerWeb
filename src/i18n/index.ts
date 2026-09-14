import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import pl from "./locales/pl.json";
import en from "./locales/en.json";

const LOCALE_STORAGE_KEY = "bell_manager_locale";

function getStoredLocale(): string | null {
  try {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (stored === "pl" || stored === "en") return stored;
  } catch {
    // ignore
  }
  return null;
}

i18n.use(initReactI18next).init({
  resources: {
    pl: { translation: pl },
    en: { translation: en },
  },
  lng: getStoredLocale() ?? "pl",
  fallbackLng: "en",
  supportedLngs: ["pl", "en"],
  interpolation: { escapeValue: false },
});

i18n.on("languageChanged", (lng) => {
  document.documentElement.lang = lng;
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, lng);
  } catch {
    // ignore
  }
});

document.documentElement.lang = i18n.language;

export default i18n;
