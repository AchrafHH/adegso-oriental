import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { storeConfig } from "@/config/store";
import { useI18n } from "@/hooks/useI18n";
import { buildContactWhatsAppMessage, getWhatsAppUrl } from "@/lib/whatsapp";
import { useDbStore } from "@/stores/dbStore";

export function WhatsAppCta() {
  const phone = useDbStore((state) => state.settings.whatsappPhone);
  const { t, locale } = useI18n();

  return (
    <section className="pb-12">
      <Container className="rounded-2xl bg-adegso px-6 py-8 text-white sm:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/80">{t("quickContact")}</p>
        <h2 className="mt-2 font-display text-4xl font-bold uppercase">{t("talkToStore")}</h2>
        <p className="mt-3 max-w-2xl text-white/90">
          {t("talkText")} {storeConfig.whatsapp.displayPhone}
        </p>
        <div className="mt-6">
          <Button
            href={getWhatsAppUrl(buildContactWhatsAppMessage(locale), phone)}
            target="_blank"
            rel="noreferrer"
            variant="whatsapp"
          >
            <MessageCircle className="h-4 w-4" />
            {t("openWhatsApp")}
          </Button>
        </div>
      </Container>
    </section>
  );
}
