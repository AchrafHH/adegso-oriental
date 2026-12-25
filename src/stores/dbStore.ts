import { create } from "zustand";
import { persist } from "zustand/middleware";
import { retiredDemoProductIds, seedCategories, seedManufacturers, seedProducts, seedSettings, seedZones } from "@/data/seed";
import { createId, createOrderNumber, createTrackingToken } from "@/lib/ids";
import {
  fetchAdminData,
  fetchCatalog,
  fetchCustomerData,
  remoteAdjustStock,
  remoteCreateOrder,
  remoteDeleteAddress,
  remoteDeleteManufacturer,
  remoteDeleteRate,
  remoteGetOrderByToken,
  remoteInsertHistory,
  remoteLog,
  remoteSaveAddress,
  remoteSaveProfile,
  remoteSaveRate,
  remoteUpdateDelivery,
  remoteUpdateOrder,
  remoteUpdateSettings,
  remoteUpsertCategory,
  remoteUpsertManufacturer,
  remoteUpsertProduct,
  remoteUpsertProducts,
} from "@/lib/remote";
import { resolveShippingFee } from "@/lib/shipping";
import { isSupabaseConfigured } from "@/lib/supabase";
import type { Category, Manufacturer, Product } from "@/types/catalog";
import type {
  Account,
  Address,
  AdminActivityLog,
  CheckoutInput,
  Delivery,
  Order,
  OrderStatus,
  OrderStatusHistory,
  ShippingRate,
  ShippingZone,
  StockMovement,
  StoreSettings,
} from "@/types/commerce";
import type { CartItem } from "@/types/catalog";

type DbState = {
  products: Product[];
  categories: Category[];
  manufacturers: Manufacturer[];
  accounts: Account[];
  addresses: Address[];
  orders: Order[];
  deliveries: Delivery[];
  zones: ShippingZone[];
  rates: ShippingRate[];
  stockMovements: StockMovement[];
  orderHistory: OrderStatusHistory[];
  activityLogs: AdminActivityLog[];
  settings: StoreSettings;
  orderSequence: number;
  upsertProduct: (product: Product) => void;
  setProductStatus: (id: string, status: Product["status"]) => void;
  adjustStock: (productId: string, stock: number, reason: string) => void;
  upsertCategory: (category: Category) => void;
  upsertManufacturer: (manufacturer: Manufacturer) => void;
  deleteManufacturer: (id: string) => void;
  saveAccount: (account: Account) => void;
  saveAddress: (address: Address) => void;
  deleteAddress: (id: string) => void;
  hydrateRemote: (userId?: string | null, role?: Account["role"] | null) => Promise<void>;
  rememberRemoteOrder: (order: Order, delivery: Delivery | null) => void;
  fetchOrderByToken: (token: string) => Promise<Order | null>;
  createOrder: (input: CheckoutInput, items: CartItem[]) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: OrderStatus, actorId: string) => void;
  updateDelivery: (orderId: string, patch: Partial<Delivery>) => void;
  confirmDeliveryFee: (orderId: string, fee: number) => void;
  updatePaymentStatus: (orderId: string, status: Order["paymentStatus"]) => void;
  saveRate: (rate: ShippingRate) => void;
  deleteRate: (id: string) => void;
  saveZone: (zone: ShippingZone) => void;
  updateSettings: (patch: Partial<StoreSettings>) => void;
  logActivity: (actorId: string, action: string, details: string) => void;
};

const now = () => new Date().toISOString();
const seedProductById = new Map(seedProducts.map((product) => [product.id, product]));
const retiredDemoIds = new Set(retiredDemoProductIds);

function productChanged(product: Product, seed: Product) {
  return (
    product.price !== seed.price ||
    product.stock !== seed.stock ||
    product.status !== seed.status ||
    product.imageUrl !== seed.imageUrl ||
    product.name.fr !== seed.name.fr ||
    product.name.ar !== seed.name.ar ||
    product.description.fr !== seed.description.fr ||
    product.description.ar !== seed.description.ar ||
    product.categoryId !== seed.categoryId ||
    product.universe !== seed.universe
  );
}

export function mergeCatalogProducts(stored?: Product[]) {
  if (!stored?.length) return seedProducts;
  const storedById = new Map(stored.map((product) => [product.id, product]));
  const merged = seedProducts.map((product) => storedById.get(product.id) ?? product);
  const extras = stored.filter((product) => !seedProductById.has(product.id) && !retiredDemoIds.has(product.id));
  return [...merged, ...extras];
}

function persistableProducts(products: Product[]) {
  return products.filter((product) => {
    const seed = seedProductById.get(product.id);
    return !seed || productChanged(product, seed);
  });
}

function mergeRemoteProducts(remote: Product[], local: Product[]) {
  if (!remote.length) return local;
  const remoteById = new Map(remote.map((product) => [product.id, product]));
  const localIds = new Set(local.map((product) => product.id));
  return [...local.map((product) => remoteById.get(product.id) ?? product), ...remote.filter((product) => !localIds.has(product.id))];
}

export const useDbStore = create<DbState>()(
  persist(
    (set, get) => ({
      products: seedProducts,
      categories: seedCategories,
      manufacturers: seedManufacturers,
      accounts: [],
      addresses: [],
      orders: [],
      deliveries: [],
      zones: seedZones,
      rates: [],
      stockMovements: [],
      orderHistory: [],
      activityLogs: [],
      settings: seedSettings,
      orderSequence: 1,
      hydrateRemote: async (userId, role) => {
        if (!isSupabaseConfigured) return;
        const catalog = await fetchCatalog();
        set({
          products: mergeRemoteProducts(catalog.products, get().products),
          categories: catalog.categories.length > 0 ? catalog.categories : get().categories,
          manufacturers: catalog.manufacturers.length > 0 ? catalog.manufacturers : get().manufacturers,
          zones: catalog.zones.length > 0 ? catalog.zones : get().zones,
          rates: catalog.rates,
          settings: catalog.settingsFromRows(catalog.settingsRows, get().settings),
        });
        if (userId && role === "admin") {
          const remoteIds = new Set(catalog.products.map((product) => product.id));
          const missing = get().products.filter((product) => !remoteIds.has(product.id));
          if (missing.length > 0) {
            await remoteUpsertProducts(missing);
            const refreshed = await fetchCatalog();
            set({ products: mergeRemoteProducts(refreshed.products, get().products) });
          }
          const admin = await fetchAdminData();
          const current = get().accounts.find((item) => item.id === userId);
          set({
            orders: admin.orders,
            deliveries: admin.deliveries,
            stockMovements: admin.stockMovements,
            activityLogs: admin.activityLogs,
            accounts: admin.accounts.some((item) => item.id === userId)
              ? admin.accounts.map((item) =>
                  item.id === userId && (item.role === "admin" || current?.role === "admin" || role === "admin")
                    ? { ...item, role: "admin" }
                    : item,
                )
              : current
                ? [...admin.accounts, { ...current, role: "admin" }]
                : admin.accounts,
          });
          return;
        }
        if (userId) {
          const customer = await fetchCustomerData(userId);
          set({
            orders: customer.orders,
            deliveries: customer.deliveries,
            addresses: customer.addresses,
            accounts: customer.account
              ? [...get().accounts.filter((item) => item.id !== customer.account?.id), customer.account]
              : get().accounts,
          });
        }
      },
      rememberRemoteOrder: (order, delivery) => {
        set({
          orders: [order, ...get().orders.filter((item) => item.id !== order.id)],
          deliveries: delivery ? [delivery, ...get().deliveries.filter((item) => item.id !== delivery.id)] : get().deliveries,
        });
      },
      fetchOrderByToken: async (token) => {
        const local = get().orders.find((item) => item.trackingToken === token);
        if (local || !isSupabaseConfigured) return local ?? null;
        const remote = await remoteGetOrderByToken(token);
        if (!remote) return null;
        get().rememberRemoteOrder(remote.order, remote.delivery);
        return remote.order;
      },
      upsertProduct: (product) => {
        const exists = get().products.some((item) => item.id === product.id);
        set({
          products: exists
            ? get().products.map((item) => (item.id === product.id ? product : item))
            : [...get().products, product],
        });
        if (isSupabaseConfigured) void remoteUpsertProduct(product);
      },
      setProductStatus: (id, status) => {
        set({
          products: get().products.map((item) => (item.id === id ? { ...item, status } : item)),
        });
        const product = get().products.find((item) => item.id === id);
        if (isSupabaseConfigured && product) void remoteUpsertProduct(product);
      },
      adjustStock: (productId, stock, reason) => {
        const product = get().products.find((item) => item.id === productId);
        if (!product) return;
        const delta = stock - product.stock;
        const movement = { id: createId("stk"), productId, delta, reason, createdAt: now() };
        set({
          products: get().products.map((item) => (item.id === productId ? { ...item, stock } : item)),
          stockMovements: [
            movement,
            ...get().stockMovements,
          ],
        });
        if (isSupabaseConfigured) void remoteAdjustStock(productId, stock, movement);
      },
      upsertCategory: (category) => {
        const exists = get().categories.some((item) => item.id === category.id);
        set({
          categories: exists
            ? get().categories.map((item) => (item.id === category.id ? category : item))
            : [...get().categories, category],
        });
        if (isSupabaseConfigured) void remoteUpsertCategory(category);
      },
      upsertManufacturer: (manufacturer) => {
        const exists = get().manufacturers.some((item) => item.id === manufacturer.id);
        set({
          manufacturers: exists
            ? get().manufacturers.map((item) => (item.id === manufacturer.id ? manufacturer : item))
            : [...get().manufacturers, manufacturer],
        });
        if (isSupabaseConfigured) void remoteUpsertManufacturer(manufacturer);
      },
      deleteManufacturer: (id) => {
        set({ manufacturers: get().manufacturers.filter((item) => item.id !== id) });
        if (isSupabaseConfigured) void remoteDeleteManufacturer(id);
      },
      saveAccount: (account) => {
        const exists = get().accounts.some((item) => item.id === account.id);
        set({
          accounts: exists
            ? get().accounts.map((item) => (item.id === account.id ? account : item))
            : [...get().accounts, account],
        });
        if (isSupabaseConfigured) void remoteSaveProfile(account);
      },
      saveAddress: (address) => {
        const exists = get().addresses.some((item) => item.id === address.id);
        set({
          addresses: exists
            ? get().addresses.map((item) => (item.id === address.id ? address : item))
            : [...get().addresses, address],
        });
        if (isSupabaseConfigured) void remoteSaveAddress(address);
      },
      deleteAddress: (id) => {
        set({ addresses: get().addresses.filter((item) => item.id !== id) });
        if (isSupabaseConfigured) void remoteDeleteAddress(id);
      },
      createOrder: async (input, items) => {
        if (isSupabaseConfigured) {
          const remote = await remoteCreateOrder(input, items);
          set({
            orders: [remote.order, ...get().orders],
            deliveries: remote.delivery ? [remote.delivery, ...get().deliveries] : get().deliveries,
            products: get().products.map((product) => {
              const line = items.find((item) => item.productId === product.id);
              return line ? { ...product, stock: product.stock - line.quantity } : product;
            }),
          });
          return remote.order;
        }
        const products = get().products;
        const lines = items.map((item) => {
          const product = products.find((entry) => entry.id === item.productId);
          if (!product || product.status !== "published") {
            throw new Error("PRODUCT_UNAVAILABLE");
          }
          if (product.stock < item.quantity) {
            throw new Error("STOCK");
          }
          return { product, quantity: item.quantity };
        });

        const subtotal = lines.reduce((total, line) => total + line.product.price * line.quantity, 0);
        const discountAmount = lines.reduce((total, line) => {
          const compare = line.product.compareAtPrice ?? line.product.price;
          return total + Math.max(0, compare - line.product.price) * line.quantity;
        }, 0);
        const shipping = resolveShippingFee(
          input.shippingCity,
          subtotal,
          get().zones,
          get().rates,
          get().settings,
        );
        const deliveryFee = shipping.fee;
        const order: Order = {
          id: createId("ord"),
          orderNumber: createOrderNumber(get().orderSequence),
          trackingToken: createTrackingToken(),
          userId: input.userId,
          customerName: input.customerName,
          customerPhone: input.customerPhone,
          customerEmail: input.customerEmail,
          shippingCity: input.shippingCity,
          shippingAddress: input.shippingAddress,
          postalCode: input.postalCode,
          subtotal,
          discountAmount,
          deliveryFee,
          deliveryFeeConfirmed: shipping.confirmed,
          totalAmount: subtotal + (deliveryFee ?? 0),
          currency: "MAD",
          paymentMethod: "cod",
          paymentStatus: "pending",
          orderStatus: "pending",
          orderSource: input.orderSource,
          customerNote: input.customerNote,
          items: lines.map((line) => ({
            productId: line.product.id,
            sku: line.product.sku,
            name: line.product.name,
            unitPrice: line.product.price,
            quantity: line.quantity,
            lineTotal: line.product.price * line.quantity,
          })),
          createdAt: now(),
          updatedAt: now(),
        };

        set({
          orders: [order, ...get().orders],
          deliveries: [
            {
              id: createId("dlv"),
              orderId: order.id,
              status: "pending",
              carrier: "",
              trackingNumber: "",
              shippedAt: null,
              deliveredAt: null,
            },
            ...get().deliveries,
          ],
          products: get().products.map((product) => {
            const line = lines.find((item) => item.product.id === product.id);
            return line ? { ...product, stock: product.stock - line.quantity } : product;
          }),
          stockMovements: [
            ...lines.map((line) => ({
              id: createId("stk"),
              productId: line.product.id,
              delta: -line.quantity,
              reason: `order:${order.orderNumber}`,
              createdAt: now(),
            })),
            ...get().stockMovements,
          ],
          orderHistory: [
            { id: createId("hst"), orderId: order.id, status: "pending", note: "created", createdAt: now() },
            ...get().orderHistory,
          ],
          orderSequence: get().orderSequence + 1,
        });

        return order;
      },
      updateOrderStatus: (orderId, status, actorId) => {
        const order = get().orders.find((item) => item.id === orderId);
        if (!order) return;

        let products = get().products;
        if (status === "cancelled" && order.orderStatus !== "cancelled") {
          products = products.map((product) => {
            const line = order.items.find((item) => item.productId === product.id);
            return line ? { ...product, stock: product.stock + line.quantity } : product;
          });
        }

        const deliveryStatus =
          status === "shipped" ? "shipped" : status === "delivered" ? "delivered" : status === "preparing" ? "processing" : undefined;

        set({
          products,
          orders: get().orders.map((item) =>
            item.id === orderId
              ? {
                  ...item,
                  orderStatus: status,
                  paymentStatus: status === "delivered" ? "paid" : item.paymentStatus,
                  updatedAt: now(),
                }
              : item,
          ),
          deliveries: get().deliveries.map((item) =>
            item.orderId === orderId && deliveryStatus
              ? {
                  ...item,
                  status: deliveryStatus,
                  shippedAt: status === "shipped" ? now() : item.shippedAt,
                  deliveredAt: status === "delivered" ? now() : item.deliveredAt,
                }
              : item,
          ),
          orderHistory: [
            { id: createId("hst"), orderId, status, note: actorId, createdAt: now() },
            ...get().orderHistory,
          ],
        });
        get().logActivity(actorId, "order_status", `${order.orderNumber} -> ${status}`);
        const updated = get().orders.find((item) => item.id === orderId);
        const delivery = get().deliveries.find((item) => item.orderId === orderId);
        if (isSupabaseConfigured && updated) void remoteUpdateOrder(updated);
        if (isSupabaseConfigured && delivery) void remoteUpdateDelivery(delivery);
        if (isSupabaseConfigured) void remoteInsertHistory(orderId, status, actorId);
        if (isSupabaseConfigured && status === "cancelled") {
          order.items.forEach((line) => {
            const product = get().products.find((item) => item.id === line.productId);
            if (product) void remoteUpsertProduct(product);
          });
        }
      },
      updateDelivery: (orderId, patch) => {
        set({
          deliveries: get().deliveries.map((item) => (item.orderId === orderId ? { ...item, ...patch } : item)),
        });
        const delivery = get().deliveries.find((item) => item.orderId === orderId);
        if (isSupabaseConfigured && delivery) void remoteUpdateDelivery(delivery);
      },
      updatePaymentStatus: (orderId, status) => {
        set({
          orders: get().orders.map((order) =>
            order.id === orderId ? { ...order, paymentStatus: status, updatedAt: now() } : order,
          ),
        });
        const updated = get().orders.find((item) => item.id === orderId);
        if (isSupabaseConfigured && updated) void remoteUpdateOrder(updated);
      },
      confirmDeliveryFee: (orderId, fee) => {
        set({
          orders: get().orders.map((order) =>
            order.id === orderId
              ? {
                  ...order,
                  deliveryFee: fee,
                  deliveryFeeConfirmed: true,
                  totalAmount: order.subtotal + fee,
                  updatedAt: now(),
                }
              : order,
          ),
        });
        const updated = get().orders.find((item) => item.id === orderId);
        if (isSupabaseConfigured && updated) void remoteUpdateOrder(updated);
      },
      saveRate: (rate) => {
        const exists = get().rates.some((item) => item.id === rate.id);
        set({
          rates: exists ? get().rates.map((item) => (item.id === rate.id ? rate : item)) : [...get().rates, rate],
        });
        if (isSupabaseConfigured) void remoteSaveRate(rate);
      },
      deleteRate: (id) => {
        set({ rates: get().rates.filter((item) => item.id !== id) });
        if (isSupabaseConfigured) void remoteDeleteRate(id);
      },
      saveZone: (zone) => {
        const exists = get().zones.some((item) => item.id === zone.id);
        set({
          zones: exists ? get().zones.map((item) => (item.id === zone.id ? zone : item)) : [...get().zones, zone],
        });
      },
      updateSettings: (patch) => {
        const settings = { ...get().settings, ...patch };
        set({ settings });
        if (isSupabaseConfigured) void remoteUpdateSettings(settings);
      },
      logActivity: (actorId, action, details) => {
        const log = { id: createId("log"), actorId, action, details, createdAt: now() };
        set({
          activityLogs: [
            log,
            ...get().activityLogs,
          ],
        });
        if (isSupabaseConfigured) void remoteLog(log);
      },
    }),
    {
      name: "adegso-oriental-db-v2",
      merge: (persisted, current) => {
        const stored = (persisted ?? {}) as Partial<DbState>;
        return {
          ...current,
          ...stored,
          products: mergeCatalogProducts(stored.products),
        };
      },
      partialize: (state) => ({
        ...state,
        products: persistableProducts(state.products),
      }),
    },
  ),
);

export function getPublishedProducts(products: Product[]) {
  return products.filter((product) => product.status === "published");
}
