import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { useI18n } from "@/hooks/useI18n";

export function StoreSection() {
  const { t } = useI18n();

  return (
    <section className="py-12">
      <Container className="grid items-center gap-8 rounded-2xl border border-line bg-white p-6 sm:p-8 lg:grid-cols-2">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-adegso">{t("theStore")}</p>
          <h2 className="mt-2 font-display text-4xl font-bold uppercase">{t("storeTitle")}</h2>
          <p className="mt-4 text-muted">{t("storeText")}</p>
          <div className="mt-6">
            <Button to="/a-propos" variant="outline">
              {t("learnMore")}
            </Button>
          </div>
        </div>
        <dl className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-surface p-4">
            <dt className="text-sm text-muted">{t("city")}</dt>
            <dd className="mt-1 text-lg font-semibold">Oujda</dd>
          </div>
          <div className="rounded-xl bg-surface p-4">
            <dt className="text-sm text-muted">{t("country")}</dt>
            <dd className="mt-1 text-lg font-semibold">{t("morocco")}</dd>
          </div>
          <div className="rounded-xl bg-surface p-4">
            <dt className="text-sm text-muted">{t("delivery")}</dt>
            <dd className="mt-1 text-lg font-semibold">{t("allMorocco")}</dd>
          </div>
          <div className="rounded-xl bg-surface p-4">
            <dt className="text-sm text-muted">{t("currency")}</dt>
            <dd className="mt-1 text-lg font-semibold">MAD</dd>
          </div>
        </dl>
      </Container>
    </section>
  );
}
