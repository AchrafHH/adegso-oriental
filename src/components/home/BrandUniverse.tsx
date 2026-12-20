import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { useI18n } from "@/hooks/useI18n";

export function BrandUniverse() {
  const { t } = useI18n();

  return (
    <section className="py-4">
      <Container className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-2xl bg-adegso p-6 text-white sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/80">{t("commercialUniverse")}</p>
          <h2 className="mt-2 font-display text-5xl font-bold uppercase">ADEGSO</h2>
          <p className="mt-4 max-w-md text-white/90">{t("adegsoText")}</p>
          <div className="mt-6">
            <Button to="/adegso" variant="light">
              {t("discoverAdegso")}
            </Button>
          </div>
        </article>
        <article className="rounded-2xl bg-qawi-dark p-6 text-white sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-qawi">{t("commercialUniverse")}</p>
          <h2 className="mt-2 font-display text-5xl font-bold uppercase text-qawi">QAWI</h2>
          <p className="mt-4 max-w-md text-white/90">{t("qawiText")}</p>
          <div className="mt-6">
            <Button to="/qawi" variant="qawi">
              {t("discoverQawi")}
            </Button>
          </div>
        </article>
      </Container>
    </section>
  );
}
