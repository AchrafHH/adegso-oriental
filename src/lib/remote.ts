import { resolveAccountRole, resolveAccountRoleForUser } from "@/lib/roles";
import { supabase } from "@/lib/supabase";
import type { Category, Manufacturer, Product } from "@/types/catalog";
import type {
  Account,
  Address,
  AdminActivityLog,
  CheckoutInput,
  Delivery,
  Order,
  OrderStatus,
  ShippingRate,
  ShippingZone,
  StockMovement,
  StoreSettings,
} from "@/types/commerce";
import type { CartItem } from "@/types/catalog";

type ProductRow = {
  id: string;
  slug: string;
  sku: string;
  name_fr: string;
  name_ar: string;
  description_fr: string | null;
  description_ar: string | null;
  price: number;
  compare_at_price: number | null;
  universe: Product["universe"];
  manufacturer: string;
  category_id: string;
  stock: number;
  status: Product["status"];
  is_new: boolean;
  is_popular: boolean;
  is_promo: boolean;
  image_url: string | null;
  attributes: Product["attributes"] | null;
};

function requireClient() {
  if (!supabase) throw new Error("SUPABASE_UNAVAILABLE");
  return supabase;
}

export function mapProduct(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    sku: row.sku,
    name: { fr: row.name_fr, ar: row.name_ar },
    description: { fr: row.description_fr ?? "", ar: row.description_ar ?? "" },
    price: Number(row.price),
    compareAtPrice: row.compare_at_price == null ? undefined : Number(row.compare_at_price),
    universe: row.universe,
    manufacturer: row.manufacturer,
    categoryId: row.category_id,
    stock: row.stock,
    isNew: row.is_new,
    isPopular: row.is_popular,
    isPromo: row.is_promo,
    status: row.status,
    imageUrl: row.image_url ?? undefined,
    attributes: row.attributes ?? { fr: {}, ar: {} },
  };
}

function productRow(product: Product) {
  return {
    id: product.id,
    slug: product.slug,
    sku: product.sku,
    name_fr: product.name.fr,
    name_ar: product.name.ar,
    description_fr: product.description.fr,
    description_ar: product.description.ar,
    price: product.price,
    compare_at_price: product.compareAtPrice ?? null,
    universe: product.universe,
    manufacturer: product.manufacturer,
    category_id: product.categoryId,
    stock: product.stock,
    status: product.status,
    is_new: product.isNew,
    is_popular: product.isPopular,
    is_promo: product.isPromo,
    image_url: product.imageUrl ?? null,
    attributes: product.attributes,
  };
}

function mapOrder(row: Record<string, unknown>, items: Record<string, unknown>[]): Order {
  return {
    id: String(row.id),
    orderNumber: String(row.order_number),
    trackingToken: String(row.tracking_token),
    userId: row.user_id ? String(row.user_id) : null,
    customerName: String(row.customer_name),
    customerPhone: String(row.customer_phone),
    customerEmail: String(row.customer_email ?? ""),
    shippingCity: String(row.shipping_city),
    shippingAddress: String(row.shipping_address),
    postalCode: String(row.postal_code ?? ""),
    subtotal: Number(row.subtotal),
    discountAmount: Number(row.discount_amount ?? 0),
    deliveryFee: row.delivery_fee == null ? null : Number(row.delivery_fee),
    deliveryFeeConfirmed: Boolean(row.delivery_fee_confirmed),
    totalAmount: Number(row.total_amount),
    currency: "MAD",
    paymentMethod: "cod",
    paymentStatus: row.payment_status as Order["paymentStatus"],
    orderStatus: row.order_status as Order["orderStatus"],
    orderSource: row.order_source as Order["orderSource"],
    customerNote: String(row.customer_note ?? ""),
    items: items.map((item) => ({
      productId: String(item.product_id),
      sku: String(item.sku),
      name: { fr: String(item.name_fr), ar: String(item.name_ar) },
      unitPrice: Number(item.unit_price),
      quantity: Number(item.quantity),
      lineTotal: Number(item.line_total ?? Number(item.unit_price) * Number(item.quantity)),
    })),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at ?? row.created_at),
  };
}

function mapDelivery(row: Record<string, unknown> | null): Delivery | null {
  if (!row) return null;
  return {
    id: String(row.id),
    orderId: String(row.order_id),
    status: row.status as Delivery["status"],
    carrier: String(row.carrier ?? ""),
    trackingNumber: String(row.tracking_number ?? ""),
    shippedAt: row.shipped_at ? String(row.shipped_at) : null,
    deliveredAt: row.delivered_at ? String(row.delivered_at) : null,
  };
}

function settingsFromRows(rows: Array<{ key: string; value: string }>, fallback: StoreSettings): StoreSettings {
  const map = Object.fromEntries(rows.map((row) => [row.key, row.value]));
  return {
    storeName: map.store_name || fallback.storeName,
    storeCity: map.store_city || fallback.storeCity,
    storeCountry: map.store_country || fallback.storeCountry,
    currency: "MAD",
    whatsappPhone: map.whatsapp_phone || fallback.whatsappPhone,
    whatsappUrl: map.whatsapp_url || fallback.whatsappUrl,
    shippingScope: "national",
    guestCheckoutEnabled: map.guest_checkout_enabled !== "false",
    freeShippingMinAmount: map.free_shipping_min_amount ? Number(map.free_shipping_min_amount) : null,
  };
}

async function fetchAllRows<T>(table: string) {
  const client = requireClient();
  const pageSize = 1000;
  const rows: T[] = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await client.from(table).select("*").range(from, from + pageSize - 1);
    if (error) throw error;
    const chunk = (data ?? []) as T[];
    rows.push(...chunk);
    if (chunk.length < pageSize) break;
  }
  return rows;
}

export async function fetchCatalog() {
  const client = requireClient();
  const [products, categories, manufacturers, zones, rates, settings] = await Promise.all([
    fetchAllRows<ProductRow>("products"),
    client.from("categories").select("*"),
    client.from("manufacturers").select("*"),
    client.from("shipping_zones").select("*"),
    client.from("shipping_rates").select("*"),
    client.from("store_settings").select("*"),
  ]);

  if (categories.error) throw categories.error;
  if (manufacturers.error) throw manufacturers.error;
  if (zones.error) throw zones.error;
  if (rates.error) throw rates.error;
  if (settings.error) throw settings.error;

  return {
    products: products.map(mapProduct),
    categories: ((categories.data ?? []) as Array<Record<string, string>>).map((row) => ({
      id: row.id,
      slug: row.slug,
      name: { fr: row.name_fr, ar: row.name_ar },
      description: { fr: row.description_fr ?? "", ar: row.description_ar ?? "" },
    })) as Category[],
    manufacturers: ((manufacturers.data ?? []) as Manufacturer[]).map((row) => ({ id: row.id, name: row.name })),
    zones: ((zones.data ?? []) as Array<Record<string, string>>).map((row) => ({
      id: row.id,
      name: { fr: row.name_fr, ar: row.name_ar },
      type: row.type as ShippingZone["type"],
      matchValue: row.match_value,
    })),
    rates: ((rates.data ?? []) as Array<Record<string, string | number>>).map((row) => ({
      id: String(row.id),
      zoneId: String(row.zone_id),
      amount: Number(row.amount),
    })) as ShippingRate[],
    settingsRows: (settings.data ?? []) as Array<{ key: string; value: string }>,
    settingsFromRows,
  };
}

export async function fetchAdminData() {
  const client = requireClient();
  const [orders, items, deliveries, movements, logs, profiles, roles] = await Promise.all([
    client.from("orders").select("*").order("created_at", { ascending: false }),
    client.from("order_items").select("*"),
    client.from("deliveries").select("*"),
    client.from("stock_movements").select("*").order("created_at", { ascending: false }),
    client.from("admin_activity_logs").select("*").order("created_at", { ascending: false }),
    client.from("profiles").select("*"),
    client.from("user_roles").select("*"),
  ]);

  if (orders.error) throw orders.error;
  if (roles.error) throw roles.error;
  if (profiles.error) throw profiles.error;

  const itemRows = (items.data ?? []) as Array<Record<string, unknown>>;
  return {
    orders: ((orders.data ?? []) as Array<Record<string, unknown>>).map((row) =>
      mapOrder(row, itemRows.filter((item) => item.order_id === row.id)),
    ),
    deliveries: ((deliveries.data ?? []) as Array<Record<string, unknown>>).map((row) => mapDelivery(row)).filter(Boolean) as Delivery[],
    stockMovements: ((movements.data ?? []) as Array<Record<string, unknown>>).map((row) => ({
      id: String(row.id),
      productId: String(row.product_id),
      delta: Number(row.delta),
      reason: String(row.reason ?? ""),
      createdAt: String(row.created_at),
    })) as StockMovement[],
    activityLogs: ((logs.data ?? []) as Array<Record<string, unknown>>).map((row) => ({
      id: String(row.id),
      actorId: String(row.actor_id ?? ""),
      action: String(row.action),
      details: String(row.details ?? ""),
      createdAt: String(row.created_at),
    })) as AdminActivityLog[],
    accounts: ((profiles.data ?? []) as Array<Record<string, unknown>>).map((profile) => {
      const role = resolveAccountRoleForUser(
        (roles.data ?? []) as Array<{ user_id: string; role: Account["role"] }>,
        String(profile.id),
      );
      return {
        id: String(profile.id),
        email: String(profile.email ?? ""),
        passwordHash: "",
        fullName: String(profile.full_name ?? ""),
        phone: String(profile.phone ?? ""),
        role,
        createdAt: String(profile.created_at ?? new Date().toISOString()),
      } satisfies Account;
    }),
  };
}

export async function fetchCustomerData(userId: string) {
  const client = requireClient();
  const [orders, items, deliveries, addresses, profile, roles] = await Promise.all([
    client.from("orders").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
    client.from("order_items").select("*"),
    client.from("deliveries").select("*"),
    client.from("addresses").select("*").eq("user_id", userId),
    client.from("profiles").select("*").eq("id", userId).maybeSingle(),
    client.from("user_roles").select("*").eq("user_id", userId),
  ]);

  if (roles.error) throw roles.error;
  if (profile.error) throw profile.error;

  const itemRows = (items.data ?? []) as Array<Record<string, unknown>>;
  const role = resolveAccountRole((roles.data ?? []) as Array<{ role: Account["role"] }>);
  const account: Account = {
    id: userId,
    email: String(profile.data?.email ?? ""),
    passwordHash: "",
    fullName: String(profile.data?.full_name ?? ""),
    phone: String(profile.data?.phone ?? ""),
    role,
    createdAt: String(profile.data?.created_at ?? new Date().toISOString()),
  };

  return {
    account,
    orders: ((orders.data ?? []) as Array<Record<string, unknown>>).map((row) =>
      mapOrder(row, itemRows.filter((item) => item.order_id === row.id)),
    ),
    deliveries: ((deliveries.data ?? []) as Array<Record<string, unknown>>)
      .filter((row) => ((orders.data ?? []) as Array<{ id: string }>).some((order) => order.id === row.order_id))
      .map((row) => mapDelivery(row))
      .filter(Boolean) as Delivery[],
    addresses: ((addresses.data ?? []) as Array<Record<string, unknown>>).map((row) => ({
      id: String(row.id),
      userId: String(row.user_id),
      fullName: String(row.full_name),
      phone: String(row.phone),
      city: String(row.city),
      address: String(row.address),
      postalCode: String(row.postal_code ?? ""),
      isDefault: Boolean(row.is_default),
    })) as Address[],
  };
}

export async function remoteCreateOrder(input: CheckoutInput, items: CartItem[]) {
  const client = requireClient();
  const { data, error } = await client.rpc("create_store_order", {
    payload: {
      customer_name: input.customerName,
      customer_phone: input.customerPhone,
      customer_email: input.customerEmail,
      shipping_city: input.shippingCity,
      shipping_address: input.shippingAddress,
      postal_code: input.postalCode,
      customer_note: input.customerNote,
      order_source: input.orderSource,
      items: items.map((item) => ({ product_id: item.productId, quantity: item.quantity })),
    },
  });
  if (error) throw error;
  const payload = data as { order: Record<string, unknown>; items: Record<string, unknown>[]; delivery: Record<string, unknown> | null };
  return {
    order: mapOrder(payload.order, payload.items ?? []),
    delivery: mapDelivery(payload.delivery),
  };
}

export async function remoteGetOrderByToken(token: string) {
  const client = requireClient();
  const { data, error } = await client.rpc("get_order_by_token", { p_token: token });
  if (error) throw error;
  if (!data) return null;
  const payload = data as { order: Record<string, unknown>; items: Record<string, unknown>[]; delivery: Record<string, unknown> | null };
  if (!payload.order) return null;
  return {
    order: mapOrder(payload.order, payload.items ?? []),
    delivery: mapDelivery(payload.delivery),
  };
}

export async function remoteUpsertProduct(product: Product) {
  const { error } = await requireClient().from("products").upsert(productRow(product));
  if (error) throw error;
}

export async function remoteUpsertProducts(products: Product[]) {
  const client = requireClient();
  const batchSize = 100;
  for (let index = 0; index < products.length; index += batchSize) {
    const chunk = products.slice(index, index + batchSize).map(productRow);
    const { error } = await client.from("products").upsert(chunk);
    if (error) throw error;
  }
}

export async function remoteUpsertCategory(category: Category) {
  const { error } = await requireClient().from("categories").upsert({
    id: category.id,
    slug: category.slug,
    name_fr: category.name.fr,
    name_ar: category.name.ar,
    description_fr: category.description.fr,
    description_ar: category.description.ar,
  });
  if (error) throw error;
}

export async function remoteUpsertManufacturer(manufacturer: Manufacturer) {
  const { error } = await requireClient().from("manufacturers").upsert(manufacturer);
  if (error) throw error;
}

export async function remoteDeleteManufacturer(id: string) {
  const { error } = await requireClient().from("manufacturers").delete().eq("id", id);
  if (error) throw error;
}

export async function remoteSaveRate(rate: ShippingRate) {
  const { error } = await requireClient().from("shipping_rates").upsert({
    id: rate.id,
    zone_id: rate.zoneId,
    amount: rate.amount,
  });
  if (error) throw error;
}

export async function remoteDeleteRate(id: string) {
  const { error } = await requireClient().from("shipping_rates").delete().eq("id", id);
  if (error) throw error;
}

export async function remoteUploadProductImage(file: File, productId: string) {
  const client = requireClient();
  const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${productId}/${Date.now()}.${extension}`;
  const { error } = await client.storage.from("product-images").upload(path, file, {
    upsert: true,
    contentType: file.type || "image/jpeg",
  });
  if (error) throw error;
  return client.storage.from("product-images").getPublicUrl(path).data.publicUrl;
}

export async function remoteUpdateSettings(settings: StoreSettings) {
  const rows = [
    { key: "whatsapp_phone", value: settings.whatsappPhone },
    { key: "whatsapp_url", value: settings.whatsappUrl },
    { key: "free_shipping_min_amount", value: settings.freeShippingMinAmount == null ? "" : String(settings.freeShippingMinAmount) },
  ];
  const { error } = await requireClient().from("store_settings").upsert(rows);
  if (error) throw error;
}

export async function remoteUpdateOrder(order: Order) {
  const { error } = await requireClient().from("orders").update({
    order_status: order.orderStatus,
    payment_status: order.paymentStatus,
    delivery_fee: order.deliveryFee,
    delivery_fee_confirmed: order.deliveryFeeConfirmed,
    total_amount: order.totalAmount,
    updated_at: order.updatedAt,
  }).eq("id", order.id);
  if (error) throw error;
}

export async function remoteUpdateDelivery(delivery: Delivery) {
  const { error } = await requireClient().from("deliveries").update({
    status: delivery.status,
    carrier: delivery.carrier,
    tracking_number: delivery.trackingNumber,
    shipped_at: delivery.shippedAt,
    delivered_at: delivery.deliveredAt,
  }).eq("id", delivery.id);
  if (error) throw error;
}

export async function remoteAdjustStock(productId: string, stock: number, movement: StockMovement) {
  const client = requireClient();
  const product = await client.from("products").update({ stock }).eq("id", productId);
  if (product.error) throw product.error;
  const { error } = await client.from("stock_movements").insert({
    id: movement.id,
    product_id: movement.productId,
    delta: movement.delta,
    reason: movement.reason,
  });
  if (error) throw error;
}

export async function remoteSaveAddress(address: Address) {
  const { error } = await requireClient().from("addresses").upsert({
    id: address.id,
    user_id: address.userId,
    full_name: address.fullName,
    phone: address.phone,
    city: address.city,
    address: address.address,
    postal_code: address.postalCode ?? null,
    is_default: address.isDefault,
  });
  if (error) throw error;
}

export async function remoteDeleteAddress(id: string) {
  const { error } = await requireClient().from("addresses").delete().eq("id", id);
  if (error) throw error;
}

export async function remoteSaveProfile(account: Account) {
  const { error } = await requireClient().from("profiles").update({
    full_name: account.fullName,
    phone: account.phone,
  }).eq("id", account.id);
  if (error) throw error;
}

export async function remoteLog(log: AdminActivityLog) {
  const { error } = await requireClient().from("admin_activity_logs").insert({
    id: log.id,
    actor_id: log.actorId,
    action: log.action,
    details: log.details,
  });
  if (error) throw error;
}

export async function remoteHasAdmin() {
  const { data, error } = await requireClient().rpc("admin_exists");
  if (error) throw error;
  return Boolean(data);
}

export async function remoteBootstrapAdmin(fullName: string, phone: string) {
  const { error } = await requireClient().rpc("bootstrap_admin", { p_full_name: fullName, p_phone: phone });
  if (error) throw error;
}

export async function remoteInsertHistory(orderId: string, status: OrderStatus, note: string) {
  const { error } = await requireClient().from("order_status_history").insert({
    id: `hst-${crypto.randomUUID()}`,
    order_id: orderId,
    status,
    note,
  });
  if (error) throw error;
}
