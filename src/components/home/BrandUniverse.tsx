import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { useI18n } from "@/hooks/useI18n";

export function BrandUniverse() {
  const { t } = useI18n();

  return (
    <section className="py-4">
      <Container className="grid gap-4 lg:grid-cols-2">
        <Reveal>
        <article className="rounded-2xl bg-adegso p-6 text-white transition duration-300 hover:-translate-y-1 sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/80">{t("commercialUniverse")}</p>
          <h2 className="mt-2 font-display text-5xl font-bold uppercase">ADEGSO</h2>
          <p className="mt-4 max-w-md text-white/90">{t("adegsoText")}</p>
          <div className="mt-6">
            <Button to="/adegso" variant="light">
              {t("discoverAdegso")}
            </Button>
          </div>
        </article>
        </Reveal>
        <Reveal delay={120}>
        <article className="rounded-2xl bg-qawi-dark p-6 text-white transition duration-300 hover:-translate-y-1 sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-qawi">{t("commercialUniverse")}</p>
          <h2 className="mt-2 font-display text-5xl font-bold uppercase text-qawi">QAWI</h2>
          <p className="mt-4 max-w-md text-white/90">{t("qawiText")}</p>
          <div className="mt-6">
            <Button to="/qawi" variant="qawi">
              {t("discoverQawi")}
            </Button>
          </div>
        </article>
        </Reveal>
      </Container>
    </section>
  );
}
