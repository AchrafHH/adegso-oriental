import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { MessageCircle, ShoppingCart } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductVisual } from "@/components/product/ProductVisual";
import { useI18n } from "@/hooks/useI18n";
import { formatPrice } from "@/lib/format";
import { buildProductWhatsAppMessage, getWhatsAppUrl } from "@/lib/whatsapp";
import { useCartStore } from "@/stores/cartStore";
import { getPublishedProducts, useDbStore } from "@/stores/dbStore";

export function ProductPage() {
  const { slug } = useParams();
  const products = getPublishedProducts(useDbStore((state) => state.products));
  const categories = useDbStore((state) => state.categories);
  const product = products.find((item) => item.slug === slug);
  const addItem = useCartStore((state) => state.addItem);
  const phone = useDbStore((state) => state.settings.whatsappPhone);
  const [quantity, setQuantity] = useState(1);
  const { t, loc, locale } = useI18n();

  if (!product) {
    return (
      <Container className="py-12">
        <h1 className="font-display text-4xl font-bold uppercase">{t("productMissing")}</h1>
        <Link to="/catalogue" className="mt-4 inline-block font-semibold text-adegso">{t("backCatalog")}</Link>
      </Container>
    );
  }

  const category = categories.find((item) => item.id === product.categoryId);
  const related = products.filter((item) => item.id !== product.id && item.categoryId === product.categoryId).slice(0, 4);
  const inStock = product.stock > 0;

  return (
    <Container className="py-8">
      <div className="grid gap-8 lg:grid-cols-2">
        <ProductVisual product={product} className="rounded-2xl" />
        <div>
          <div className="flex flex-wrap gap-2">
            <Badge tone={product.universe === "qawi" ? "qawi" : "adegso"}>
              {product.universe === "qawi" ? "QAWI" : "ADEGSO"}
            </Badge>
            {product.isPromo ? <Badge tone="promo">{t("promotion")}</Badge> : null}
          </div>
          <h1 className="mt-3 font-display text-4xl font-bold uppercase">{loc(product.name)}</h1>
          <p className="mt-2 text-sm text-muted">{t("sku")} {product.sku}</p>
          <p className="mt-4 text-muted">{loc(product.description)}</p>
          <div className="mt-4 flex items-baseline gap-3">
            <p className="text-3xl font-bold text-adegso">{formatPrice(product.price, locale)}</p>
            {product.compareAtPrice ? <p className="text-muted line-through">{formatPrice(product.compareAtPrice, locale)}</p> : null}
          </div>
          <p className="mt-2 text-sm">
            {t("manufacturer")} : {product.manufacturer} · {t("category")} : {category ? loc(category.name) : ""}
          </p>
          <p className={`mt-1 text-sm ${inStock ? "text-emerald-700" : "text-red-700"}`}>
            {inStock ? `${t("inStock")} · ${product.stock}` : t("unavailable")}
          </p>
          <dl className="mt-6 grid gap-2 sm:grid-cols-2">
            {Object.entries(product.attributes[locale]).map(([label, value]) => (
              <div key={label} className="rounded-lg bg-surface px-3 py-2">
                <dt className="text-xs uppercase tracking-wide text-muted">{label}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <label className="mt-6 block text-sm font-semibold">
            {t("quantity")}
            <input type="number" min={1} max={product.stock} value={quantity} onChange={(event) => setQuantity(Number(event.target.value) || 1)} className="mt-1 block w-24 rounded-md border border-line px-3 py-2" />
          </label>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Button variant={product.universe === "qawi" ? "qawi" : "primary"} disabled={!inStock} onClick={() => addItem(product.id, quantity)}>
              <ShoppingCart className="h-4 w-4" />
              {t("addToCart")}
            </Button>
            <Button href={getWhatsAppUrl(buildProductWhatsAppMessage(product, locale, quantity), phone)} target="_blank" rel="noreferrer" variant="whatsapp">
              <MessageCircle className="h-4 w-4" />
              {t("orderWhatsApp")}
            </Button>
          </div>
        </div>
      </div>
      {related.length > 0 ? (
        <section className="mt-12">
          <h2 className="font-display text-3xl font-bold uppercase">{t("similar")}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </Container>
  );
}
