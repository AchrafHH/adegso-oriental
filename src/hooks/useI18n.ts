import { translate, type MessageKey } from "@/i18n/messages";
import { useLocaleStore } from "@/stores/localeStore";
import type { Localized } from "@/types/catalog";

export function useI18n() {
  const locale = useLocaleStore((state) => state.locale);
  const setLocale = useLocaleStore((state) => state.setLocale);

  return {
    locale,
    setLocale,
    dir: locale === "ar" ? "rtl" : "ltr",
    t: (key: MessageKey) => translate(locale, key),
    loc: (value: Localized) => value[locale],
  };
}
