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
      <div className="overflow-hidden border-y border-line bg-ink text-white">
        <div className="brand-ribbon flex w-max py-3 text-sm font-semibold uppercase tracking-[0.28em]">
          {Array.from({ length: 2 }).map((_, copy) => (
            <p key={copy} className="flex gap-10 px-5">
              <span>ADEGSO</span>
              <span className="text-qawi">QAWI</span>
              <span>Oujda</span>
              <span>{t("morocco")}</span>
              <span>WhatsApp</span>
            </p>
          ))}
        </div>
      </div>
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
