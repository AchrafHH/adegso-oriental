import { Container } from "@/components/ui/Container";
import { storeConfig } from "@/config/store";
import { useI18n } from "@/hooks/useI18n";
import { buildContactWhatsAppMessage, getWhatsAppUrl } from "@/lib/whatsapp";
import { useDbStore } from "@/stores/dbStore";

export function AboutPage() {
  const { t } = useI18n();
  return (
    <Container className="py-8">
      <h1 className="font-display text-4xl font-bold uppercase">{t("about")}</h1>
      <p className="mt-4 max-w-3xl text-muted">{t("aboutText")}</p>
    </Container>
  );
}

export function ContactPage() {
  const phone = useDbStore((state) => state.settings.whatsappPhone);
  const { t, locale } = useI18n();
  return (
    <Container className="py-8">
      <h1 className="font-display text-4xl font-bold uppercase">{t("contact")}</h1>
      <p className="mt-4 text-muted">{storeConfig.name} · {t("cityOujda")}, {t("morocco")}</p>
      <p className="mt-2 text-muted">WhatsApp : +{phone}</p>
      <a href={getWhatsAppUrl(buildContactWhatsAppMessage(locale), phone)} target="_blank" rel="noreferrer" className="mt-6 inline-flex rounded-md bg-whatsapp px-4 py-2.5 text-sm font-semibold text-white">
        {t("contactWrite")}
      </a>
    </Container>
  );
}

export function ShippingPage() {
  const { t } = useI18n();
  return (
    <Container className="py-8">
      <h1 className="font-display text-4xl font-bold uppercase">{t("shippingReturns")}</h1>
      <div className="mt-4 max-w-3xl space-y-4 text-muted">
        <p>{t("shippingText1")}</p>
        <p>{t("shippingText2")}</p>
        <p>{t("shippingText3")}</p>
        <p>{t("returnsText")}</p>
      </div>
    </Container>
  );
}

export function TermsPage() {
  const { t } = useI18n();
  return (
    <Container className="py-8">
      <h1 className="font-display text-4xl font-bold uppercase">{t("terms")}</h1>
      <p className="mt-4 max-w-3xl text-muted">{t("termsText")}</p>
    </Container>
  );
}

export function PrivacyPage() {
  const { t } = useI18n();
  return (
    <Container className="py-8">
      <h1 className="font-display text-4xl font-bold uppercase">{t("privacy")}</h1>
      <p className="mt-4 max-w-3xl text-muted">{t("privacyText")}</p>
    </Container>
  );
}
