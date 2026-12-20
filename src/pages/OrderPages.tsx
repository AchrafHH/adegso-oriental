import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { useI18n } from "@/hooks/useI18n";
import { formatDate, formatPrice } from "@/lib/format";
import { useCurrentAccount } from "@/stores/authStore";
import { useDbStore } from "@/stores/dbStore";
import type { MessageKey } from "@/i18n/messages";

function useTrackedOrder(token?: string) {
  const local = useDbStore((state) => state.orders.find((item) => item.trackingToken === token));
  const fetchOrderByToken = useDbStore((state) => state.fetchOrderByToken);
  const [checkedToken, setCheckedToken] = useState<string | null>(null);

  useEffect(() => {
    if (!token || local) return;
    let active = true;
    void fetchOrderByToken(token).finally(() => {
      if (active) setCheckedToken(token);
    });
    return () => {
      active = false;
    };
  }, [fetchOrderByToken, local, token]);

  return { order: local, loading: Boolean(token) && !local && checkedToken !== token };
}

export function ConfirmationPage() {
  const { token } = useParams();
  const { order, loading } = useTrackedOrder(token);
  const { t } = useI18n();

  if (loading) {
    return (
      <Container className="py-8">
        <p>{t("loading")}</p>
      </Container>
    );
  }

  if (!order) {
    return (
      <Container className="py-8">
        <p>{t("trackingInvalid")}</p>
      </Container>
    );
  }

  return (
    <Container className="py-8">
      <h1 className="font-display text-4xl font-bold uppercase">{t("orderConfirmed")}</h1>
      <p className="mt-3 max-w-2xl text-muted">{t("orderConfirmedText")}</p>
      {order.orderSource === "whatsapp" ? <p className="mt-2 text-muted">{t("whatsappNotConfirmed")}</p> : null}
      <OrderSummary token={order.trackingToken} />
      <div className="mt-6 flex flex-wrap gap-3">
        <Button to={`/suivi/${order.trackingToken}`}>{t("trackOrder")}</Button>
        <Button to="/catalogue" variant="outline">{t("continueShopping")}</Button>
      </div>
    </Container>
  );
}

export function TrackOrderPage() {
  const { token } = useParams();
  const { order, loading } = useTrackedOrder(token);
  const { t } = useI18n();

  if (loading) {
    return (
      <Container className="py-8">
        <h1 className="font-display text-4xl font-bold uppercase">{t("trackOrder")}</h1>
        <p className="mt-4">{t("loading")}</p>
      </Container>
    );
  }

  if (!order) {
    return (
      <Container className="py-8">
        <h1 className="font-display text-4xl font-bold uppercase">{t("trackOrder")}</h1>
        <p className="mt-4">{t("trackingInvalid")}</p>
      </Container>
    );
  }

  return (
    <Container className="py-8">
      <h1 className="font-display text-4xl font-bold uppercase">{t("trackOrder")}</h1>
      <OrderSummary token={order.trackingToken} />
    </Container>
  );
}

export function AccountOrdersPage() {
  const account = useCurrentAccount();
  const allOrders = useDbStore((state) => state.orders);
  const orders = allOrders.filter((order) => order.userId === account?.id);
  const { t, locale } = useI18n();

  if (!account) {
    return (
      <Container className="py-8">
        <p><Link to="/connexion" className="font-semibold text-adegso">{t("login")}</Link></p>
      </Container>
    );
  }

  return (
    <Container className="py-8">
      <h1 className="font-display text-4xl font-bold uppercase">{t("orders")}</h1>
      {orders.length === 0 ? <p className="mt-4">{t("noOrders")}</p> : (
        <div className="mt-6 space-y-3">
          {orders.map((order) => (
            <Link key={order.id} to={`/suivi/${order.trackingToken}`} className="block rounded-xl border border-line p-4">
              <p className="font-semibold">{order.orderNumber}</p>
              <p className="text-sm text-muted">{formatDate(order.createdAt, locale)} · {formatPrice(order.totalAmount, locale)}</p>
            </Link>
          ))}
        </div>
      )}
    </Container>
  );
}

function OrderSummary({ token }: { token: string }) {
  const order = useDbStore((state) => state.orders.find((item) => item.trackingToken === token));
  const delivery = useDbStore((state) => state.deliveries.find((item) => item.orderId === order?.id));
  const { t, locale } = useI18n();
  if (!order) return null;

  return (
    <div className="mt-6 rounded-xl border border-line p-5">
      <p><strong>{t("orderNumber")} :</strong> {order.orderNumber}</p>
      <p className="mt-2"><strong>{t("orderStatus")} :</strong> {t(order.orderStatus as MessageKey)}</p>
      <p className="mt-2"><strong>{t("paymentStatus")} :</strong> {t(order.paymentStatus as MessageKey)}</p>
      <p className="mt-2"><strong>{t("deliveryStatus")} :</strong> {delivery ? t(delivery.status as MessageKey) : t("pending")}</p>
      <p className="mt-2"><strong>{t("city")} :</strong> {order.shippingCity}</p>
      <p className="mt-2"><strong>{t("address")} :</strong> {order.shippingAddress}</p>
      <ul className="mt-4 space-y-1 text-sm">
        {order.items.map((item) => (
          <li key={item.productId}>{item.name[locale]} × {item.quantity} · {formatPrice(item.lineTotal, locale)}</li>
        ))}
      </ul>
      <p className="mt-4 font-bold">{formatPrice(order.totalAmount, locale)}</p>
      {!order.deliveryFeeConfirmed ? <p className="mt-2 text-sm text-muted">{t("shippingConfirm")}</p> : null}
      <p className="mt-4 break-all text-sm text-muted">
        {t("trackingLink")} :{" "}
        <Link to={`/suivi/${order.trackingToken}`} className="font-semibold text-adegso">
          /suivi/{order.trackingToken}
        </Link>
      </p>
    </div>
  );
}
