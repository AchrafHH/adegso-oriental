import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { storeConfig } from "@/config/store";
import { useI18n } from "@/hooks/useI18n";

export function StoreSection() {
  const { t } = useI18n();

  return (
    <section className="py-12">
      <Container>
        <Reveal>
          <div className="grid overflow-hidden rounded-3xl bg-ink text-white lg:grid-cols-2">
            <img src={storeConfig.assets.storeImage} alt="" className="h-72 w-full object-cover lg:h-full" />
            <div className="p-6 sm:p-10">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-qawi">{t("theStore")}</p>
              <h2 className="mt-2 font-display text-4xl font-bold uppercase">{t("storeTitle")}</h2>
              <p className="mt-4 text-white/80">{t("storeText")}</p>
              <dl className="mt-6 grid gap-3 sm:grid-cols-2">
                <div>
                  <dt className="text-sm text-white/60">{t("city")}</dt>
                  <dd className="text-lg font-semibold">Oujda</dd>
                </div>
                <div>
                  <dt className="text-sm text-white/60">{t("country")}</dt>
                  <dd className="text-lg font-semibold">{t("morocco")}</dd>
                </div>
                <div>
                  <dt className="text-sm text-white/60">{t("delivery")}</dt>
                  <dd className="text-lg font-semibold">{t("allMorocco")}</dd>
                </div>
                <div>
                  <dt className="text-sm text-white/60">{t("currency")}</dt>
                  <dd className="text-lg font-semibold">MAD</dd>
                </div>
              </dl>
              <div className="mt-6">
                <Button to="/a-propos" variant="light">
                  {t("learnMore")}
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
