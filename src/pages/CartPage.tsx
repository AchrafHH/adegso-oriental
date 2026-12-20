import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { useI18n } from "@/hooks/useI18n";
import { formatPrice } from "@/lib/format";
import { getCartLines, useCartStore } from "@/stores/cartStore";
import { useDbStore } from "@/stores/dbStore";

export function CartPage() {
  const items = useCartStore((state) => state.items);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const products = useDbStore((state) => state.products);
  const { t, loc, locale } = useI18n();
  const lines = getCartLines(items, products);
  const subtotal = lines.reduce((total, line) => total + line.lineTotal, 0);
  const discount = lines.reduce((total, line) => total + line.discount, 0);

  return (
    <Container className="py-8">
      <h1 className="font-display text-4xl font-bold uppercase">{t("cart")}</h1>
      <p className="mt-2 text-muted">{t("cartLead")}</p>
      {lines.length === 0 ? (
        <div className="mt-8 rounded-xl bg-surface p-6">
          <p>{t("emptyCart")}</p>
          <div className="mt-4"><Button to="/catalogue">{t("seeCatalog")}</Button></div>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-4">
            {lines.map((line) => (
              <article key={line.product.id} className="flex flex-col gap-3 rounded-xl border border-line p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted">{line.product.sku}</p>
                  <h2 className="text-lg font-semibold">{loc(line.product.name)}</h2>
                  <p className="text-sm text-muted">{formatPrice(line.product.price, locale)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <input type="number" min={1} max={line.product.stock} value={line.quantity} onChange={(event) => setQuantity(line.product.id, Number(event.target.value))} className="w-20 rounded-md border border-line px-3 py-2" />
                  <p className="w-24 text-end font-semibold">{formatPrice(line.lineTotal, locale)}</p>
                  <button type="button" className="text-sm font-semibold text-adegso" onClick={() => removeItem(line.product.id)}>{t("remove")}</button>
                </div>
              </article>
            ))}
          </div>
          <aside className="h-fit rounded-xl border border-line p-5">
            <h2 className="text-lg font-semibold">{t("summary")}</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt>{t("subtotal")}</dt><dd>{formatPrice(subtotal, locale)}</dd></div>
              <div className="flex justify-between"><dt>{t("discounts")}</dt><dd>{formatPrice(discount, locale)}</dd></div>
              <div className="flex justify-between"><dt>{t("delivery")}</dt><dd>{t("toConfirm")}</dd></div>
              <div className="flex justify-between border-t border-line pt-2 text-base font-bold"><dt>{t("productsTotal")}</dt><dd>{formatPrice(subtotal, locale)}</dd></div>
            </dl>
            <p className="mt-3 text-sm text-muted">{t("shippingConfirm")}</p>
            <div className="mt-4 flex flex-col gap-2">
              <Button to="/commande">{t("checkout")}</Button>
              <Button to="/commande-whatsapp" variant="whatsapp">{t("orderWhatsApp")}</Button>
            </div>
          </aside>
        </div>
      )}
    </Container>
  );
}
