import { Link } from "react-router-dom";
import { useI18n } from "@/hooks/useI18n";

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  actionTo?: string;
  tone?: "adegso" | "qawi";
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  actionLabel,
  actionTo,
  tone = "adegso",
}: SectionHeadingProps) {
  const { t } = useI18n();
  return (
    <div className="mb-6 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? (
          <p
            className={`mb-1 text-sm font-semibold uppercase tracking-[0.18em] ${
              tone === "qawi" ? "text-qawi" : "text-adegso"
            }`}
          >
            {eyebrow}
          </p>
        ) : null}
        <h2 className="font-display text-3xl font-bold uppercase tracking-wide text-ink sm:text-4xl">
          {title}
        </h2>
        {description ? <p className="mt-2 max-w-2xl text-muted">{description}</p> : null}
      </div>
      {actionTo ? (
        <Link
          to={actionTo}
          className={`text-sm font-semibold ${tone === "qawi" ? "text-qawi" : "text-adegso"}`}
        >
          {actionLabel ?? t("seeAll")}
        </Link>
      ) : null}
    </div>
  );
}
