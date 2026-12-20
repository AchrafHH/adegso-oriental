import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { useI18n } from "@/hooks/useI18n";
import { buildContactWhatsAppMessage, getWhatsAppUrl } from "@/lib/whatsapp";
import { useDbStore } from "@/stores/dbStore";

export function Hero() {
  const phone = useDbStore((state) => state.settings.whatsappPhone);
  const { t, locale } = useI18n();

  return (
    <section className="bg-adegso text-white">
      <Container className="grid items-center gap-8 py-10 lg:grid-cols-[1.2fr_0.8fr] lg:py-16">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-white/80">{t("heroKicker")}</p>
          <h1 className="mt-3 font-display text-5xl font-bold uppercase leading-none sm:text-6xl">ADEGSO ORIENTAL</h1>
          <p className="mt-4 max-w-xl text-lg text-white/90">{t("tagline")}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button to="/catalogue" variant="light">
              {t("seeCatalog")}
            </Button>
            <Button
              href={getWhatsAppUrl(buildContactWhatsAppMessage(locale), phone)}
              target="_blank"
              rel="noreferrer"
              variant="whatsapp"
            >
              <MessageCircle className="h-4 w-4" />
              {t("orderWhatsApp")}
            </Button>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          <div className="rounded-xl bg-adegso-bright p-5">
            <p className="text-sm uppercase tracking-[0.18em] text-white/80">{t("universe")}</p>
            <p className="mt-2 font-display text-4xl font-bold">ADEGSO</p>
            <p className="mt-2 text-sm text-white/85">{t("adegsoLead")}</p>
          </div>
          <div className="rounded-xl bg-qawi p-5 text-white">
            <p className="text-sm uppercase tracking-[0.18em] text-white/80">{t("universe")}</p>
            <p className="mt-2 font-display text-4xl font-bold">QAWI</p>
            <p className="mt-2 text-sm text-white/90">{t("qawiLead")}</p>
          </div>
        </div>
      </Container>
    </section>
  );
}
