import { Link } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { Container } from "@/components/ui/Container";
import { storeConfig } from "@/config/store";
import { useI18n } from "@/hooks/useI18n";
import { buildContactWhatsAppMessage, getWhatsAppUrl } from "@/lib/whatsapp";
import { useDbStore } from "@/stores/dbStore";

export function Footer() {
  const phone = useDbStore((state) => state.settings.whatsappPhone);
  const { t, locale } = useI18n();

  return (
    <footer className="mt-auto bg-qawi-dark text-white">
      <Container className="grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <BrandLogo imgClassName="h-16" />
          <p className="mt-3 text-sm text-white/80">{t("footerLead")}</p>
        </div>
        <div>
          <p className="font-semibold">{t("shop")}</p>
          <div className="mt-3 flex flex-col gap-2 text-sm text-white/80">
            <Link to="/catalogue">{t("catalog")}</Link>
            <Link to="/adegso">ADEGSO</Link>
            <Link to="/qawi">QAWI</Link>
            <Link to="/promotions">{t("promotions")}</Link>
          </div>
        </div>
        <div>
          <p className="font-semibold">{t("info")}</p>
          <div className="mt-3 flex flex-col gap-2 text-sm text-white/80">
            <Link to="/a-propos">{t("about")}</Link>
            <Link to="/livraison">{t("shippingReturns")}</Link>
            <Link to="/cgv">{t("terms")}</Link>
            <Link to="/confidentialite">{t("privacy")}</Link>
          </div>
        </div>
        <div>
          <p className="font-semibold">{t("contact")}</p>
          <p className="mt-3 text-sm text-white/80">
            {t("cityOujda")}, {t("morocco")}
          </p>
          <p className="mt-1 text-sm text-white/80">{t("deliveryNational")}</p>
          <a
            href={getWhatsAppUrl(buildContactWhatsAppMessage(locale), phone)}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-md bg-whatsapp px-3 py-2 text-sm font-semibold"
          >
            <MessageCircle className="h-4 w-4" />
            +{phone}
          </a>
        </div>
      </Container>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/70">
        © 2026 {storeConfig.name}. {t("rights")}
      </div>
    </footer>
  );
}
