import { MessageCircle, ShoppingCart } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ProductVisual } from "@/components/product/ProductVisual";
import { useI18n } from "@/hooks/useI18n";
import { formatPrice } from "@/lib/format";
import { buildProductWhatsAppMessage, getWhatsAppUrl } from "@/lib/whatsapp";
import { useCartStore } from "@/stores/cartStore";
import { useDbStore } from "@/stores/dbStore";
import type { Product } from "@/types/catalog";

export function ProductCard({ product }: { product: Product }) {
  const addItem = useCartStore((state) => state.addItem);
  const whatsappPhone = useDbStore((state) => state.settings.whatsappPhone);
  const { t, loc, locale } = useI18n();
  const inStock = product.stock > 0;

  return (
    <article className="product-card flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white shadow-sm">
      <Link to={`/produit/${product.slug}`} className="block overflow-hidden">
        <ProductVisual product={product} className="product-visual" />
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-wrap gap-2">
          <Badge tone={product.universe === "qawi" ? "qawi" : "adegso"}>
            {product.universe === "qawi" ? "QAWI" : "ADEGSO"}
          </Badge>
          {product.isPromo ? <Badge tone="promo">{t("promo")}</Badge> : null}
          {product.isNew ? <Badge>{t("isNew")}</Badge> : null}
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">{product.sku}</p>
          <Link to={`/produit/${product.slug}`}>
            <h3 className="mt-1 text-lg font-semibold leading-snug text-ink">{loc(product.name)}</h3>
          </Link>
        </div>
        <div className="mt-auto">
          <div className="flex items-baseline gap-2">
            <p className="text-xl font-bold text-adegso">{formatPrice(product.price, locale)}</p>
            {product.compareAtPrice ? (
              <p className="text-sm text-muted line-through">{formatPrice(product.compareAtPrice, locale)}</p>
            ) : null}
          </div>
          <p className={`mt-1 text-sm ${inStock ? "text-emerald-700" : "text-red-700"}`}>
            {inStock ? `${t("inStock")} · ${product.stock}` : t("outOfStock")}
          </p>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Button
            variant={product.universe === "qawi" ? "qawi" : "primary"}
            disabled={!inStock}
            onClick={() => addItem(product.id)}
          >
            <ShoppingCart className="h-4 w-4" />
            {t("add")}
          </Button>
          <Button
            href={getWhatsAppUrl(buildProductWhatsAppMessage(product, locale), whatsappPhone)}
            target="_blank"
            rel="noreferrer"
            variant="whatsapp"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </Button>
        </div>
      </div>
    </article>
  );
}
