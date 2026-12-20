import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useI18n } from "@/hooks/useI18n";
import type { MessageKey } from "@/i18n/messages";
import { useDbStore } from "@/stores/dbStore";

const titles: Array<[string, MessageKey]> = [
  ["/catalogue", "catalog"],
  ["/categories", "categories"],
  ["/adegso", "universe"],
  ["/qawi", "universe"],
  ["/promotions", "promotions"],
  ["/nouveautes", "news"],
  ["/panier", "cart"],
  ["/commande-whatsapp", "whatsappCheckout"],
  ["/commande", "checkoutTitle"],
  ["/confirmation", "orderConfirmed"],
  ["/suivi", "trackOrder"],
  ["/contact", "contact"],
  ["/a-propos", "about"],
  ["/livraison", "shippingReturns"],
  ["/cgv", "terms"],
  ["/confidentialite", "privacy"],
  ["/connexion", "login"],
  ["/inscription", "register"],
  ["/compte/commandes", "orders"],
  ["/compte/adresses", "addresses"],
  ["/compte", "profile"],
  ["/admin", "admin"],
];

export function SeoSync() {
  const { pathname } = useLocation();
  const { t, locale, loc } = useI18n();
  const products = useDbStore((state) => state.products);

  useEffect(() => {
    const productSlug = pathname.startsWith("/produit/") ? pathname.slice("/produit/".length) : "";
    const product = products.find((item) => item.slug === productSlug);
    const match = titles.find(([path]) => pathname === path || pathname.startsWith(`${path}/`));
    const page = product ? loc(product.name) : match ? t(match[1]) : t("pageTitle");
    document.title = product || match ? `${page} | ADEGSO ORIENTAL` : t("pageTitle");
    const description = document.querySelector('meta[name="description"]');
    if (description) {
      description.setAttribute(
        "content",
        locale === "ar"
          ? "ADEGSO ORIENTAL في وجدة: أدوات وإصلاح وضخ ومعدات فلاحية. توصيل في كل المغرب. طلب عبر الموقع أو واتساب."
          : "ADEGSO ORIENTAL à Oujda : outillage, bricolage, pompage et matériel agricole. Livraison dans tout le Maroc. Commande en ligne ou par WhatsApp.",
      );
    }
    document.documentElement.lang = locale;
  }, [loc, locale, pathname, products, t]);

  return null;
}
