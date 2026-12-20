import { useI18n } from "@/hooks/useI18n";

export function LanguageSwitch({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const { locale, setLocale, t } = useI18n();
  const border = tone === "light" ? "border-line" : "border-white/40";
  const idle = tone === "light" ? "text-ink" : "text-white";
  const active = tone === "light" ? "bg-adegso text-white" : "bg-white text-adegso";

  return (
    <div className={`inline-flex overflow-hidden rounded-md border text-xs font-semibold ${border}`}>
      <button
        type="button"
        className={`px-2 py-1 ${locale === "fr" ? active : idle}`}
        onClick={() => setLocale("fr")}
        aria-label={t("french")}
      >
        FR
      </button>
      <button
        type="button"
        className={`px-2 py-1 ${locale === "ar" ? active : idle}`}
        onClick={() => setLocale("ar")}
        aria-label={t("arabic")}
      >
        AR
      </button>
    </div>
  );
}
