import { useEffect } from "react";
import { translate } from "@/i18n/messages";
import { applyDocumentLocale, useLocaleStore } from "@/stores/localeStore";

export function LocaleSync() {
  const locale = useLocaleStore((state) => state.locale);

  useEffect(() => {
    applyDocumentLocale(locale);
    document.title = translate(locale, "pageTitle");
  }, [locale]);

  return null;
}
