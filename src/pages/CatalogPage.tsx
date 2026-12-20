import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Container } from "@/components/ui/Container";
import { ProductCard } from "@/components/product/ProductCard";
import { useI18n } from "@/hooks/useI18n";
import { getPublishedProducts, useDbStore } from "@/stores/dbStore";
import type { BrandUniverse } from "@/types/catalog";

export function CatalogPage({
  titleKey = "catalog",
  preset,
}: {
  titleKey?: "catalog" | "promotions" | "news";
  preset?: "promotions" | "nouveautes" | BrandUniverse;
}) {
  const [params, setParams] = useSearchParams();
  const products = getPublishedProducts(useDbStore((state) => state.products));
  const categories = useDbStore((state) => state.categories);
  const { t, loc } = useI18n();
  const query = params.get("q")?.toLowerCase() ?? "";
  const categorySlug = params.get("categorie") ?? "";
  const universe =
    (params.get("univers") as BrandUniverse | null) ??
    (preset === "adegso" || preset === "qawi" ? preset : "");
  const manufacturer = params.get("fabricant") ?? "";
  const availability = params.get("disponibilite") ?? "";
  const promoOnly = params.get("promo") === "1" || preset === "promotions";
  const sort = params.get("tri") ?? (preset === "nouveautes" ? "nouveautes" : "popularite");
  const maxPrice = Number(params.get("prix") ?? "");
  const manufacturers = [...new Set(products.map((product) => product.manufacturer))];
  const title =
    preset === "adegso" ? "ADEGSO" : preset === "qawi" ? "QAWI" : t(titleKey);

  const filtered = useMemo(() => {
    const category = categories.find((item) => item.slug === categorySlug);
    const list = products.filter((product) => {
      const haystack = `${product.name.fr} ${product.name.ar} ${product.sku} ${product.description.fr} ${product.description.ar}`.toLowerCase();
      const matchesQuery = !query || haystack.includes(query);
      const matchesCategory = !category || product.categoryId === category.id;
      const matchesUniverse = !universe || product.universe === universe;
      const matchesManufacturer = !manufacturer || product.manufacturer === manufacturer;
      const matchesAvailability =
        !availability || (availability === "stock" ? product.stock > 0 : product.stock <= 0);
      const matchesPromo = !promoOnly || product.isPromo;
      const matchesNew = preset !== "nouveautes" || product.isNew;
      const matchesPrice = !maxPrice || product.price <= maxPrice;
      return (
        matchesQuery &&
        matchesCategory &&
        matchesUniverse &&
        matchesManufacturer &&
        matchesAvailability &&
        matchesPromo &&
        matchesNew &&
        matchesPrice
      );
    });

    return list.sort((a, b) => {
      if (sort === "prix-asc") return a.price - b.price;
      if (sort === "prix-desc") return b.price - a.price;
      if (sort === "nouveautes") return Number(b.isNew) - Number(a.isNew);
      return Number(b.isPopular) - Number(a.isPopular);
    });
  }, [availability, categories, categorySlug, manufacturer, maxPrice, preset, products, promoOnly, query, sort, universe]);

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  }

  return (
    <Container className="py-8">
      <h1 className="font-display text-4xl font-bold uppercase">{title}</h1>
      <p className="mt-2 text-muted">{t("catalogIntro")}</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="space-y-4 rounded-xl border border-line bg-white p-4">
          <label className="block text-sm font-semibold">
            {t("category")}
            <select className="mt-1 w-full rounded-md border border-line px-3 py-2 font-normal" value={categorySlug} onChange={(event) => updateParam("categorie", event.target.value)}>
              <option value="">{t("all")}</option>
              {categories.map((category) => (
                <option key={category.id} value={category.slug}>{loc(category.name)}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-semibold">
            {t("universe")}
            <select className="mt-1 w-full rounded-md border border-line px-3 py-2 font-normal" value={universe} onChange={(event) => updateParam("univers", event.target.value)} disabled={preset === "adegso" || preset === "qawi"}>
              <option value="">{t("allMasculine")}</option>
              <option value="adegso">ADEGSO</option>
              <option value="qawi">QAWI</option>
            </select>
          </label>
          <label className="block text-sm font-semibold">
            {t("manufacturer")}
            <select className="mt-1 w-full rounded-md border border-line px-3 py-2 font-normal" value={manufacturer} onChange={(event) => updateParam("fabricant", event.target.value)}>
              <option value="">{t("allMasculine")}</option>
              {manufacturers.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-semibold">
            {t("maxPrice")}
            <input type="number" min="0" className="mt-1 w-full rounded-md border border-line px-3 py-2 font-normal" value={params.get("prix") ?? ""} onChange={(event) => updateParam("prix", event.target.value)} />
          </label>
          <label className="block text-sm font-semibold">
            {t("availability")}
            <select className="mt-1 w-full rounded-md border border-line px-3 py-2 font-normal" value={availability} onChange={(event) => updateParam("disponibilite", event.target.value)}>
              <option value="">{t("all")}</option>
              <option value="stock">{t("inStock")}</option>
              <option value="rupture">{t("outOfStock")}</option>
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={promoOnly} disabled={preset === "promotions"} onChange={(event) => updateParam("promo", event.target.checked ? "1" : "")} />
            {t("promoOnly")}
          </label>
          <label className="block text-sm font-semibold">
            {t("sort")}
            <select className="mt-1 w-full rounded-md border border-line px-3 py-2 font-normal" value={sort} onChange={(event) => updateParam("tri", event.target.value)}>
              <option value="nouveautes">{t("sortNews")}</option>
              <option value="popularite">{t("sortPopular")}</option>
              <option value="prix-asc">{t("sortPriceAsc")}</option>
              <option value="prix-desc">{t("sortPriceDesc")}</option>
            </select>
          </label>
        </aside>

        <div>
          <p className="mb-4 text-sm text-muted">{filtered.length} {t("productsCount")}</p>
          {filtered.length === 0 ? (
            <p className="rounded-xl bg-surface p-6">{t("noProducts")}</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Container>
  );
}
