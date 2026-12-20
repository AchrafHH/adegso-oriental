import { useMemo, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { useI18n } from "@/hooks/useI18n";
import { formatPrice } from "@/lib/format";
import { resolveShippingFee } from "@/lib/shipping";
import { buildCartWhatsAppMessage, getWhatsAppUrl } from "@/lib/whatsapp";
import { useCurrentAccount } from "@/stores/authStore";
import { getCartLines, useCartStore } from "@/stores/cartStore";
import { useDbStore } from "@/stores/dbStore";

export function CheckoutPage({ source = "web" }: { source?: "web" | "whatsapp" }) {
  const { t, locale } = useI18n();
  const navigate = useNavigate();
  const account = useCurrentAccount();
  const items = useCartStore((state) => state.items);
  const clear = useCartStore((state) => state.clear);
  const products = useDbStore((state) => state.products);
  const zones = useDbStore((state) => state.zones);
  const cityOptions = zones.filter((zone) => zone.type === "city");
  const rates = useDbStore((state) => state.rates);
  const settings = useDbStore((state) => state.settings);
  const createOrder = useDbStore((state) => state.createOrder);
  const lines = getCartLines(items, products);
  const subtotal = lines.reduce((total, line) => total + line.lineTotal, 0);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const schema = useMemo(
    () =>
      z.object({
        customerName: z.string().min(2, t("required")),
        customerPhone: z.string().min(8, t("invalidPhone")),
        customerEmail: z.string().email().or(z.literal("")),
        shippingCity: z.string().min(2, t("required")),
        shippingAddress: z.string().min(5, t("required")),
        postalCode: z.string(),
        customerNote: z.string(),
      }),
    [t],
  );

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      customerName: account?.fullName ?? "",
      customerPhone: account?.phone ?? "",
      customerEmail: account?.email ?? "",
      shippingCity: "",
      shippingAddress: "",
      postalCode: "",
      customerNote: "",
    },
  });

  const city = form.watch("shippingCity");
  const shipping = resolveShippingFee(city, subtotal, zones, rates, settings);

  if (lines.length === 0) {
    return (
      <Container className="py-8">
        <h1 className="font-display text-4xl font-bold uppercase">{t("checkoutTitle")}</h1>
        <p className="mt-4">{t("emptyCart")}</p>
      </Container>
    );
  }

  async function onSubmit(values: z.infer<typeof schema>) {
    if (submitting) {
      setError(t("orderLocked"));
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const order = await createOrder(
        {
          ...values,
          paymentMethod: "cod",
          orderSource: source,
          userId: account?.id ?? null,
        },
        items,
      );
      clear();
      if (source === "whatsapp") {
        const message = buildCartWhatsAppMessage(
          lines.map((line) => ({ name: line.product.name, sku: line.product.sku, quantity: line.quantity })),
          locale,
          values.shippingCity,
        );
        window.open(getWhatsAppUrl(message, settings.whatsappPhone), "_blank", "noopener,noreferrer");
      }
      navigate(`/confirmation/${order.trackingToken}`);
    } catch {
      setError(t("outOfStock"));
      setSubmitting(false);
    }
  }

  return (
    <Container className="py-8">
      <h1 className="font-display text-4xl font-bold uppercase">
        {source === "whatsapp" ? t("whatsappCheckout") : t("checkoutTitle")}
      </h1>
      <p className="mt-2 text-muted">{source === "whatsapp" ? t("whatsappCheckoutLead") : t("guestLead")}</p>

      <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4 rounded-xl border border-line p-5">
          <Field label={t("fullName")} error={form.formState.errors.customerName?.message}>
            <input className="w-full rounded-md border border-line px-3 py-2" {...form.register("customerName")} />
          </Field>
          <Field label={t("phone")} error={form.formState.errors.customerPhone?.message}>
            <input className="w-full rounded-md border border-line px-3 py-2" {...form.register("customerPhone")} />
          </Field>
          <Field label={t("emailOptional")} error={form.formState.errors.customerEmail?.message}>
            <input className="w-full rounded-md border border-line px-3 py-2" {...form.register("customerEmail")} />
          </Field>
          <Field label={t("city")} error={form.formState.errors.shippingCity?.message}>
            <input list="cities" className="w-full rounded-md border border-line px-3 py-2" {...form.register("shippingCity")} />
            <datalist id="cities">
              {cityOptions.map((zone) => (
                <option key={zone.id} value={zone.name[locale]} />
              ))}
            </datalist>
          </Field>
          <Field label={t("address")} error={form.formState.errors.shippingAddress?.message}>
            <textarea className="w-full rounded-md border border-line px-3 py-2" rows={3} {...form.register("shippingAddress")} />
          </Field>
          <Field label={t("postalCode")}>
            <input className="w-full rounded-md border border-line px-3 py-2" {...form.register("postalCode")} />
          </Field>
          <Field label={t("note")}>
            <textarea className="w-full rounded-md border border-line px-3 py-2" rows={2} {...form.register("customerNote")} />
          </Field>
          <p className="text-sm font-semibold">{t("shippingChoice")}</p>
          <p className="text-sm text-muted">{t("deliveryNational")}</p>
          <p className="text-sm font-semibold">{t("payment")}</p>
          <p className="text-sm">{t("cod")}</p>
        </div>

        <aside className="h-fit rounded-xl border border-line p-5">
          <h2 className="font-semibold">{t("summary")}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {lines.map((line) => (
              <li key={line.product.id} className="flex justify-between gap-3">
                <span>{line.product.name[locale]} × {line.quantity}</span>
                <span>{formatPrice(line.lineTotal, locale)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex justify-between text-sm">
            <span>{t("delivery")}</span>
            <span>{shipping.confirmed ? formatPrice(shipping.fee ?? 0, locale) : t("toConfirm")}</span>
          </p>
          <p className="mt-2 flex justify-between font-bold">
            <span>{t("productsTotal")}</span>
            <span>{formatPrice(subtotal + (shipping.fee ?? 0), locale)}</span>
          </p>
          {!shipping.confirmed ? <p className="mt-3 text-sm text-muted">{t("shippingConfirm")}</p> : null}
          {source === "whatsapp" ? <p className="mt-3 text-sm text-muted">{t("whatsappNotConfirmed")}</p> : null}
          {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}
          <div className="mt-4">
            <Button type="submit" variant={source === "whatsapp" ? "whatsapp" : "primary"} disabled={submitting}>
              {source === "whatsapp" ? t("saveAndWhatsApp") : t("confirmOrder")}
            </Button>
          </div>
        </aside>
      </form>
    </Container>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <div className="mt-1 font-normal">{children}</div>
      {error ? <span className="text-xs text-red-700">{error}</span> : null}
    </label>
  );
}
