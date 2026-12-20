import { Advantages } from "@/components/home/Advantages";
import { BrandUniverse } from "@/components/home/BrandUniverse";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { Hero } from "@/components/home/Hero";
import { ProductRail } from "@/components/home/ProductRail";
import { StoreSection } from "@/components/home/StoreSection";
import { WhatsAppCta } from "@/components/home/WhatsAppCta";
import { useI18n } from "@/hooks/useI18n";
import { getPublishedProducts, useDbStore } from "@/stores/dbStore";

export function HomePage() {
  const products = getPublishedProducts(useDbStore((state) => state.products));
  const { t } = useI18n();
  const popular = products.filter((product) => product.isPopular).slice(0, 4);
  const newest = products.filter((product) => product.isNew).slice(0, 4);
  const promotions = products.filter((product) => product.isPromo).slice(0, 4);

  return (
    <>
      <Hero />
      <CategoryGrid />
      <ProductRail
        eyebrow={t("selection")}
        title={t("popular")}
        description={t("popularLead")}
        products={popular}
        actionTo="/catalogue?tri=popularite"
      />
      <ProductRail
        eyebrow={t("arrivals")}
        title={t("news")}
        description={t("newsLead")}
        products={newest}
        actionTo="/nouveautes"
        surface
      />
      <ProductRail
        eyebrow={t("offers")}
        title={t("promotions")}
        description={t("promoLead")}
        products={promotions}
        actionTo="/promotions"
        tone="qawi"
      />
      <BrandUniverse />
      <Advantages />
      <StoreSection />
      <WhatsAppCta />
    </>
  );
}
