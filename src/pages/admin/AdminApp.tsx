import { useMemo, useState } from "react";
import { Link, NavLink, Outlet, useNavigate, useParams } from "react-router-dom";
import { LayoutDashboard, Menu, Package, ShoppingBag, Warehouse } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { Button } from "@/components/ui/Button";
import { LanguageSwitch } from "@/components/i18n/LanguageSwitch";
import { useI18n } from "@/hooks/useI18n";
import { formatDate, formatPrice } from "@/lib/format";
import { createId } from "@/lib/ids";
import { remoteUploadProductImage } from "@/lib/remote";
import { isSupabaseConfigured } from "@/lib/supabase";
import { buildCartWhatsAppMessage, getWhatsAppUrl } from "@/lib/whatsapp";
import { useAuthStore, useCurrentAccount } from "@/stores/authStore";
import { useDbStore } from "@/stores/dbStore";
import type { MessageKey } from "@/i18n/messages";
import type { Product } from "@/types/catalog";
import type { DeliveryStatus, OrderStatus } from "@/types/commerce";

const fieldClass = "w-full rounded-md border border-line px-3 py-3 text-base";

function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function toIntlPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("212")) return digits;
  if (digits.startsWith("0")) return `212${digits.slice(1)}`;
  return digits;
}

export function AdminGate() {
  const account = useCurrentAccount();
  const accounts = useDbStore((state) => state.accounts);
  const remoteAdminExists = useAuthStore((state) => state.remoteAdminExists);
  const hasAdmin = remoteAdminExists ?? accounts.some((item) => item.role === "admin");
  if (!hasAdmin) return <AdminSetupPage />;
  if (!account) return <AdminLoginPage />;
  if (account.role !== "admin") return <AdminAccessDenied />;
  return <AdminLayout />;
}

function AdminAccessDenied() {
  const logout = useAuthStore((state) => state.logout);
  const { t } = useI18n();

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="mb-4 flex justify-end"><LanguageSwitch tone="light" /></div>
      <BrandLogo className="mb-6" size="lg" withName nameClassName="text-ink" />
      <h1 className="font-display text-4xl font-bold uppercase">{t("adminLogin")}</h1>
      <p className="mt-4 text-sm text-red-700">{t("adminDenied")}</p>
      <div className="mt-6 flex flex-col gap-3">
        <Button type="button" className="w-full" onClick={() => void logout()}>
          {t("logout")}
        </Button>
        <Button to="/" variant="outline" className="w-full">
          {t("backShop")}
        </Button>
      </div>
    </div>
  );
}

function AdminSetupPage() {
  const setupAdmin = useAuthStore((state) => state.setupAdmin);
  const { t } = useI18n();
  const [form, setForm] = useState({ fullName: "", phone: "", email: "", password: "" });

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="mb-4 flex justify-end"><LanguageSwitch tone="light" /></div>
      <BrandLogo className="mb-6" size="lg" withName nameClassName="text-ink" />
      <h1 className="font-display text-4xl font-bold uppercase">{t("adminSetup")}</h1>
      <form
        className="mt-6 space-y-3"
        onSubmit={async (event) => {
          event.preventDefault();
          await setupAdmin(form);
        }}
      >
        <input className={fieldClass} placeholder={t("fullName")} value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} />
        <input className={fieldClass} placeholder={t("phone")} value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
        <input className={fieldClass} placeholder={t("email")} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
        <input type="password" className={fieldClass} placeholder={t("password")} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
        <Button type="submit" className="w-full">{t("save")}</Button>
      </form>
    </div>
  );
}

function AdminLoginPage() {
  const login = useAuthStore((state) => state.login);
  const logout = useAuthStore((state) => state.logout);
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="mb-4 flex justify-end"><LanguageSwitch tone="light" /></div>
      <BrandLogo className="mb-6" size="lg" withName nameClassName="text-ink" />
      <h1 className="font-display text-4xl font-bold uppercase">{t("adminLogin")}</h1>
      <form
        className="mt-6 space-y-3"
        onSubmit={async (event) => {
          event.preventDefault();
          try {
            const account = await login(email, password);
            if (account.role !== "admin") {
              await logout();
              setError(t("adminDenied"));
            }
          } catch {
            setError(t("invalidLogin"));
          }
        }}
      >
        <input className={fieldClass} placeholder={t("email")} value={email} onChange={(event) => setEmail(event.target.value)} />
        <input type="password" className={fieldClass} placeholder={t("password")} value={password} onChange={(event) => setPassword(event.target.value)} />
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <Button type="submit" className="w-full">{t("login")}</Button>
      </form>
    </div>
  );
}

function AdminLayout() {
  const { t } = useI18n();
  const logout = useAuthStore((state) => state.logout);
  const [moreOpen, setMoreOpen] = useState(false);
  const links = [
    ["/admin", t("dashboard")],
    ["/admin/commandes", t("ordersCount")],
    ["/admin/produits", t("products")],
    ["/admin/stocks", t("stocks")],
    ["/admin/categories", t("categories")],
    ["/admin/fabricants", t("manufacturers")],
    ["/admin/promotions", t("promotionsAdmin")],
    ["/admin/clients", t("customers")],
    ["/admin/livraisons", t("deliveries")],
    ["/admin/parametres", t("settings")],
  ] as const;
  const tabs = [
    { to: "/admin", label: t("dashboard"), icon: LayoutDashboard },
    { to: "/admin/commandes", label: t("ordersCount"), icon: ShoppingBag },
    { to: "/admin/produits", label: t("products"), icon: Package },
    { to: "/admin/stocks", label: t("stocks"), icon: Warehouse },
  ] as const;

  return (
    <div className="min-h-svh bg-surface pb-24 lg:pb-6">
      <header className="sticky top-0 z-30 bg-adegso text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/admin" aria-label="ADEGSO ORIENTAL">
            <BrandLogo size="sm" withName nameClassName="hidden sm:block" />
          </Link>
          <div className="flex items-center gap-3">
            <LanguageSwitch />
            <Link to="/" className="hidden text-sm sm:inline">{t("shop")}</Link>
            <button type="button" className="text-sm font-semibold" onClick={() => logout()}>{t("logout")}</button>
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-4 px-3 py-4 lg:grid-cols-[220px_1fr] lg:px-4">
        <nav className="hidden flex-col gap-2 rounded-xl bg-white p-3 lg:flex">
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === "/admin"} className={({ isActive }) => `rounded-md px-3 py-3 text-sm font-semibold ${isActive ? "bg-adegso text-white" : "text-ink"}`}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="rounded-xl bg-white p-4">
          <Outlet />
        </div>
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        {tabs.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === "/admin"} className={({ isActive }) => `flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold ${isActive ? "text-adegso" : "text-muted"}`}>
            <Icon className="h-5 w-5" />
            {label}
          </NavLink>
        ))}
        <button type="button" className="flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold text-muted" onClick={() => setMoreOpen(true)}>
          <Menu className="h-5 w-5" />
          {t("more")}
        </button>
      </nav>
      {moreOpen ? (
        <div className="fixed inset-0 z-50 bg-ink/40 lg:hidden" onClick={() => setMoreOpen(false)}>
          <div className="absolute inset-x-0 bottom-0 max-h-[80svh] overflow-y-auto rounded-t-2xl bg-white p-4 pb-8" onClick={(event) => event.stopPropagation()}>
            <div className="grid gap-2">
              {links.map(([to, label]) => (
                <NavLink key={to} to={to} end={to === "/admin"} onClick={() => setMoreOpen(false)} className={({ isActive }) => `rounded-md px-3 py-3 text-base font-semibold ${isActive ? "bg-adegso text-white" : "bg-surface text-ink"}`}>
                  {label}
                </NavLink>
              ))}
              <Link to="/" className="rounded-md bg-surface px-3 py-3 text-base font-semibold" onClick={() => setMoreOpen(false)}>{t("shop")}</Link>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function AdminDashboard() {
  const { t, locale } = useI18n();
  const orders = useDbStore((state) => state.orders);
  const products = useDbStore((state) => state.products);
  const accounts = useDbStore((state) => state.accounts);
  const revenue = orders.filter((order) => order.orderStatus === "delivered").reduce((total, order) => total + order.totalAmount, 0);
  const adegso = products.filter((product) => product.universe === "adegso").length;
  const qawi = products.filter((product) => product.universe === "qawi").length;
  const top = useMemo(() => {
    const counts = new Map<string, number>();
    orders.forEach((order) => order.items.forEach((item) => counts.set(item.sku, (counts.get(item.sku) ?? 0) + item.quantity)));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [orders]);

  return (
    <div>
      <h1 className="font-display text-3xl font-bold uppercase">{t("dashboard")}</h1>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label={t("revenue")} value={formatPrice(revenue, locale)} />
        <Stat label={t("ordersCount")} value={String(orders.length)} />
        <Stat label={t("pendingOrders")} value={String(orders.filter((order) => order.orderStatus === "pending").length)} />
        <Stat label={t("deliveredOrders")} value={String(orders.filter((order) => order.orderStatus === "delivered").length)} />
        <Stat label={t("customersCount")} value={String(accounts.filter((item) => item.role === "customer").length)} />
        <Stat label={t("products")} value={String(products.length)} />
        <Stat label={t("lowStock")} value={String(products.filter((product) => product.stock <= 5).length)} />
        <Stat label={t("universeSplit")} value={`${adegso} / ${qawi}`} />
      </div>
      <h2 className="mt-6 font-semibold">{t("topProducts")}</h2>
      <ul className="mt-2 space-y-1 text-sm">
        {top.map(([sku, qty]) => <li key={sku}>{sku} · {qty}</li>)}
      </ul>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-surface p-4">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-xl font-bold">{value}</p>
    </div>
  );
}

export function AdminProductsPage() {
  const products = useDbStore((state) => state.products);
  const setProductStatus = useDbStore((state) => state.setProductStatus);
  const { t, loc, locale } = useI18n();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | Product["status"]>("draft");
  const [visible, setVisible] = useState(40);
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return products.filter((product) => {
      if (status !== "all" && product.status !== status) return false;
      if (!needle) return true;
      return [product.sku, product.name.fr, product.name.ar].some((value) => value.toLowerCase().includes(needle));
    });
  }, [products, query, status]);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-display text-3xl font-bold uppercase">{t("products")}</h1>
        <Button to="/admin/produits/nouveau" className="w-full sm:w-auto">{t("addProduct")}</Button>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_180px]">
        <input
          className={fieldClass}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setVisible(40);
          }}
          placeholder={t("searchPlaceholder")}
        />
        <select
          className={fieldClass}
          value={status}
          onChange={(event) => {
            setStatus(event.target.value as "all" | Product["status"]);
            setVisible(40);
          }}
        >
          <option value="all">{t("all")}</option>
          <option value="draft">{t("draft")}</option>
          <option value="published">{t("published")}</option>
          <option value="archived">{t("archived")}</option>
        </select>
      </div>
      <p className="mt-3 text-sm text-muted">{filtered.length} {t("productsCount")}</p>
      <p className="mt-1 text-sm text-muted">{t("catalogSynced")}</p>
      <div className="mt-4 space-y-3">
        {filtered.slice(0, visible).map((product) => (
          <article key={product.id} className="rounded-xl border border-line p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{product.sku} · {product.universe.toUpperCase()}</p>
            <h2 className="mt-1 text-lg font-semibold">{loc(product.name)}</h2>
            <p className="mt-1 text-sm">{formatPrice(product.price, locale)} · {t("stock")} {product.stock} · {t(product.status as MessageKey)}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button to={`/admin/produits/${product.id}`} variant="outline">{t("edit")}</Button>
              <Button variant="outline" onClick={() => setProductStatus(product.id, product.status === "published" ? "archived" : "published")}>
                {product.status === "published" ? t("archive") : t("publish")}
              </Button>
            </div>
          </article>
        ))}
      </div>
      {visible < filtered.length ? (
        <Button className="mt-4 w-full" variant="outline" onClick={() => setVisible((count) => count + 40)}>{t("showMore")}</Button>
      ) : null}
    </div>
  );
}

export function AdminProductFormPage() {
  const { id } = useParams();
  const products = useDbStore((state) => state.products);
  const categories = useDbStore((state) => state.categories);
  const manufacturers = useDbStore((state) => state.manufacturers);
  const upsertProduct = useDbStore((state) => state.upsertProduct);
  const logActivity = useDbStore((state) => state.logActivity);
  const account = useCurrentAccount();
  const navigate = useNavigate();
  const { t, loc } = useI18n();
  const [uploading, setUploading] = useState(false);
  const existing = products.find((product) => product.id === id);
  const [form, setForm] = useState<Product>(
    existing ?? {
      id: createId("prd"),
      slug: "",
      sku: "",
      name: { fr: "", ar: "" },
      description: { fr: "", ar: "" },
      price: 0,
      universe: "adegso",
      manufacturer: "ADEGSO",
      categoryId: categories[0]?.id ?? "bricolage",
      stock: 0,
      isNew: true,
      isPopular: false,
      isPromo: false,
      status: "draft",
      attributes: { fr: {}, ar: {} },
    },
  );

  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        const slug = form.slug || form.name.fr.toLowerCase().replace(/\s+/g, "-");
        upsertProduct({ ...form, slug });
        logActivity(account?.id ?? "admin", "product_save", form.sku);
        navigate("/admin/produits");
      }}
    >
      <h1 className="font-display text-3xl font-bold uppercase">{existing ? t("edit") : t("addProduct")}</h1>
      <input className={fieldClass} placeholder="SKU" value={form.sku} onChange={(event) => setForm({ ...form, sku: event.target.value })} />
      {form.imageUrl ? <img src={form.imageUrl} alt="" className="h-40 w-full rounded-md object-cover" /> : null}
      <label className="block rounded-md border border-dashed border-line px-3 py-4 text-center text-sm font-semibold">
        {uploading ? t("uploading") : t("choosePhoto")}
        <input
          type="file"
          accept="image/*"
          capture="environment"
          className="mt-2 block w-full text-sm font-normal"
          disabled={uploading}
          onChange={async (event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            setUploading(true);
            try {
              const imageUrl = isSupabaseConfigured
                ? await remoteUploadProductImage(file, form.id)
                : await fileToDataUrl(file);
              setForm((current) => ({ ...current, imageUrl }));
            } finally {
              setUploading(false);
            }
          }}
        />
      </label>
      <input className={fieldClass} placeholder={t("imageUrl")} value={form.imageUrl ?? ""} onChange={(event) => setForm({ ...form, imageUrl: event.target.value || undefined })} />
      <input className={fieldClass} placeholder={t("nameFr")} value={form.name.fr} onChange={(event) => setForm({ ...form, name: { ...form.name, fr: event.target.value } })} />
      <input className={fieldClass} placeholder={t("nameAr")} value={form.name.ar} onChange={(event) => setForm({ ...form, name: { ...form.name, ar: event.target.value } })} />
      <textarea className={fieldClass} placeholder={t("descriptionFr")} value={form.description.fr} onChange={(event) => setForm({ ...form, description: { ...form.description, fr: event.target.value } })} />
      <textarea className={fieldClass} placeholder={t("descriptionAr")} value={form.description.ar} onChange={(event) => setForm({ ...form, description: { ...form.description, ar: event.target.value } })} />
      <input type="number" className={fieldClass} placeholder={t("price")} value={form.price} onChange={(event) => setForm({ ...form, price: Number(event.target.value) })} />
      <input type="number" className={fieldClass} placeholder={t("comparePrice")} value={form.compareAtPrice ?? ""} onChange={(event) => setForm({ ...form, compareAtPrice: event.target.value ? Number(event.target.value) : undefined })} />
      <input type="number" className={fieldClass} placeholder={t("stock")} value={form.stock} onChange={(event) => setForm({ ...form, stock: Number(event.target.value) })} />
      <select className={fieldClass} value={form.universe} onChange={(event) => setForm({ ...form, universe: event.target.value as Product["universe"] })}>
        <option value="adegso">ADEGSO</option>
        <option value="qawi">QAWI</option>
      </select>
      <select className={fieldClass} value={form.manufacturer} onChange={(event) => setForm({ ...form, manufacturer: event.target.value })}>
        {manufacturers.map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}
      </select>
      <select className={fieldClass} value={form.categoryId} onChange={(event) => setForm({ ...form, categoryId: event.target.value })}>
        {categories.map((category) => <option key={category.id} value={category.id}>{loc(category.name)}</option>)}
      </select>
      <select className={fieldClass} value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as Product["status"] })}>
        <option value="published">{t("published")}</option>
        <option value="draft">{t("draft")}</option>
        <option value="archived">{t("archived")}</option>
      </select>
      <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={form.isNew} onChange={(event) => setForm({ ...form, isNew: event.target.checked })} /> {t("flagNew")}</label>
      <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={form.isPopular} onChange={(event) => setForm({ ...form, isPopular: event.target.checked })} /> {t("flagPopular")}</label>
      <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={form.isPromo} onChange={(event) => setForm({ ...form, isPromo: event.target.checked })} /> {t("flagPromo")}</label>
      <Button type="submit" className="w-full">{t("save")}</Button>
    </form>
  );
}

export function AdminCategoriesPage() {
  const categories = useDbStore((state) => state.categories);
  const upsertCategory = useDbStore((state) => state.upsertCategory);
  const { t, loc } = useI18n();
  const [nameFr, setNameFr] = useState("");
  const [nameAr, setNameAr] = useState("");

  return (
    <div>
      <h1 className="font-display text-3xl font-bold uppercase">{t("categories")}</h1>
      <div className="mt-4 space-y-2">
        {categories.map((category) => (
          <article key={category.id} className="rounded-xl border border-line p-4">
            <p className="font-semibold">{loc(category.name)}</p>
            <p className="text-sm text-muted">{category.name.fr} · {category.name.ar}</p>
          </article>
        ))}
      </div>
      <form
        className="mt-4 space-y-2"
        onSubmit={(event) => {
          event.preventDefault();
          const slug = nameFr.toLowerCase().replace(/\s+/g, "-");
          upsertCategory({ id: slug, slug, name: { fr: nameFr, ar: nameAr }, description: { fr: nameFr, ar: nameAr } });
          setNameFr("");
          setNameAr("");
        }}
      >
        <input className={fieldClass} placeholder={t("nameFr")} value={nameFr} onChange={(event) => setNameFr(event.target.value)} />
        <input className={fieldClass} placeholder={t("nameAr")} value={nameAr} onChange={(event) => setNameAr(event.target.value)} />
        <Button type="submit" className="w-full">{t("save")}</Button>
      </form>
    </div>
  );
}

export function AdminOrdersPage() {
  const orders = useDbStore((state) => state.orders);
  const { t, locale } = useI18n();
  return (
    <div>
      <h1 className="font-display text-3xl font-bold uppercase">{t("ordersCount")}</h1>
      <div className="mt-4 space-y-3">
        {orders.map((order) => (
          <Link key={order.id} to={`/admin/commandes/${order.id}`} className="block rounded-xl border border-line p-4">
            <p className="font-semibold">{order.orderNumber} · {order.customerName}</p>
            <p className="text-sm text-muted">{formatDate(order.createdAt, locale)} · {t(order.orderStatus as MessageKey)} · {formatPrice(order.totalAmount, locale)}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function AdminOrderDetailPage() {
  const { id } = useParams();
  const order = useDbStore((state) => state.orders.find((item) => item.id === id));
  const delivery = useDbStore((state) => state.deliveries.find((item) => item.orderId === id));
  const updateOrderStatus = useDbStore((state) => state.updateOrderStatus);
  const updateDelivery = useDbStore((state) => state.updateDelivery);
  const confirmDeliveryFee = useDbStore((state) => state.confirmDeliveryFee);
  const updatePaymentStatus = useDbStore((state) => state.updatePaymentStatus);
  const account = useCurrentAccount();
  const { t, locale } = useI18n();
  const [carrier, setCarrier] = useState(delivery?.carrier ?? "");
  const [trackingNumber, setTrackingNumber] = useState(delivery?.trackingNumber ?? "");
  const [fee, setFee] = useState(order?.deliveryFee?.toString() ?? "");

  if (!order) return <p>{t("productMissing")}</p>;

  const actions: Array<[OrderStatus, MessageKey]> = [
    ["confirmed", "confirm"],
    ["preparing", "prepare"],
    ["shipped", "ship"],
    ["delivered", "markDelivered"],
    ["cancelled", "cancel"],
  ];

  return (
    <div>
      <h1 className="font-display text-3xl font-bold uppercase">{order.orderNumber}</h1>
      <p className="mt-2">{order.customerName}</p>
      <p>{order.shippingAddress}, {order.shippingCity}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button href={`tel:+${toIntlPhone(order.customerPhone)}`} variant="outline">{t("call")}</Button>
        <Button
          href={getWhatsAppUrl(buildCartWhatsAppMessage(order.items.map((item) => ({ name: item.name, sku: item.sku, quantity: item.quantity })), locale, order.shippingCity), toIntlPhone(order.customerPhone))}
          target="_blank"
          rel="noreferrer"
          variant="whatsapp"
        >
          {t("messageCustomer")}
        </Button>
      </div>
      <p className="mt-2">{t("orderStatus")} : {t(order.orderStatus as MessageKey)}</p>
      <p>{t("paymentStatus")} : {t(order.paymentStatus as MessageKey)}</p>
      {order.paymentStatus !== "paid" ? (
        <Button className="mt-3 w-full" variant="outline" onClick={() => updatePaymentStatus(order.id, "paid")}>{t("markPaid")}</Button>
      ) : null}
      <p>{t("deliveryStatus")} : {delivery ? t(delivery.status as MessageKey) : t("pending")}</p>
      <ul className="mt-4 space-y-1 text-sm">
        {order.items.map((item) => <li key={item.productId}>{item.name[locale]} × {item.quantity}</li>)}
      </ul>
      <div className="mt-4 grid grid-cols-2 gap-2">
        {actions.map(([status, label]) => (
          <Button key={status} variant="outline" onClick={() => updateOrderStatus(order.id, status, account?.id ?? "admin")}>{t(label)}</Button>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {(["failed", "returned"] as DeliveryStatus[]).map((status) => (
          <Button key={status} variant="outline" onClick={() => updateDelivery(order.id, { status })}>
            {status === "failed" ? t("markFailed") : t("markReturned")}
          </Button>
        ))}
      </div>
      <form
        className="mt-6 space-y-2"
        onSubmit={(event) => {
          event.preventDefault();
          updateDelivery(order.id, { carrier, trackingNumber });
        }}
      >
        <input className={fieldClass} placeholder={t("carrier")} value={carrier} onChange={(event) => setCarrier(event.target.value)} />
        <input className={fieldClass} placeholder={t("trackingNumber")} value={trackingNumber} onChange={(event) => setTrackingNumber(event.target.value)} />
        <Button type="submit" className="w-full">{t("save")}</Button>
      </form>
      <form
        className="mt-4 space-y-2"
        onSubmit={(event) => {
          event.preventDefault();
          confirmDeliveryFee(order.id, Number(fee) || 0);
        }}
      >
        <input className={fieldClass} type="number" min="0" placeholder={t("feeAmount")} value={fee} onChange={(event) => setFee(event.target.value)} />
        <Button type="submit" className="w-full">{t("confirmFee")}</Button>
      </form>
    </div>
  );
}

export function AdminCustomersPage() {
  const allAccounts = useDbStore((state) => state.accounts);
  const accounts = allAccounts.filter((item) => item.role === "customer");
  const orders = useDbStore((state) => state.orders);
  const { t } = useI18n();
  const guests = orders.filter((order) => !order.userId);

  return (
    <div>
      <h1 className="font-display text-3xl font-bold uppercase">{t("customers")}</h1>
      <div className="mt-4 space-y-3">
        {accounts.map((account) => (
          <article key={account.id} className="rounded-xl border border-line p-4">
            <p className="font-semibold">{account.fullName}</p>
            <p className="text-sm text-muted">{account.email} · {account.phone}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button href={`tel:+${toIntlPhone(account.phone)}`} variant="outline">{t("call")}</Button>
              <Button href={getWhatsAppUrl(account.fullName, toIntlPhone(account.phone))} target="_blank" rel="noreferrer" variant="whatsapp">{t("whatsapp")}</Button>
            </div>
          </article>
        ))}
      </div>
      <h2 className="mt-6 font-semibold">{t("guest")}</h2>
      <div className="mt-2 space-y-3">
        {guests.map((order) => (
          <article key={order.id} className="rounded-xl border border-line p-4">
            <p className="font-semibold">{order.customerName}</p>
            <p className="text-sm text-muted">{order.customerPhone}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button href={`tel:+${toIntlPhone(order.customerPhone)}`} variant="outline">{t("call")}</Button>
              <Button href={getWhatsAppUrl(order.customerName, toIntlPhone(order.customerPhone))} target="_blank" rel="noreferrer" variant="whatsapp">{t("whatsapp")}</Button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function AdminStockPage() {
  const products = useDbStore((state) => state.products);
  const movements = useDbStore((state) => state.stockMovements);
  const adjustStock = useDbStore((state) => state.adjustStock);
  const { t, loc } = useI18n();

  return (
    <div>
      <h1 className="font-display text-3xl font-bold uppercase">{t("stocks")}</h1>
      <div className="mt-4 space-y-3">
        {products.map((product) => (
          <div key={product.id} className="rounded-xl border border-line p-4">
            <p className="font-semibold">{loc(product.name)}</p>
            <p className="text-sm text-muted">{product.sku} · {t("stock")} {product.stock}</p>
            <input
              type="number"
              className={`${fieldClass} mt-3`}
              defaultValue={product.stock}
              onBlur={(event) => adjustStock(product.id, Number(event.target.value), "admin")}
            />
          </div>
        ))}
      </div>
      <h2 className="mt-6 font-semibold">{t("activity")}</h2>
      <ul className="mt-2 space-y-1 text-sm">
        {movements.slice(0, 12).map((item) => <li key={item.id}>{item.productId} · {item.delta} · {item.reason}</li>)}
      </ul>
    </div>
  );
}

export function AdminShippingPage() {
  const zones = useDbStore((state) => state.zones);
  const rates = useDbStore((state) => state.rates);
  const saveRate = useDbStore((state) => state.saveRate);
  const deleteRate = useDbStore((state) => state.deleteRate);
  const settings = useDbStore((state) => state.settings);
  const updateSettings = useDbStore((state) => state.updateSettings);
  const { t, loc } = useI18n();
  const [zoneId, setZoneId] = useState(zones[0]?.id ?? "national");
  const [amount, setAmount] = useState("");
  const [freeFrom, setFreeFrom] = useState(settings.freeShippingMinAmount?.toString() ?? "");

  return (
    <div>
      <h1 className="font-display text-3xl font-bold uppercase">{t("deliveries")}</h1>
      <h2 className="mt-4 font-semibold">{t("shippingZones")}</h2>
      <ul className="mt-2 space-y-1 text-sm">{zones.map((zone) => <li key={zone.id}>{loc(zone.name)}</li>)}</ul>
      <h2 className="mt-4 font-semibold">{t("shippingRates")}</h2>
      {rates.length === 0 ? <p className="text-sm text-muted">{t("noRate")}</p> : (
        <div className="mt-2 space-y-2">
          {rates.map((rate) => (
            <div key={rate.id} className="flex items-center justify-between rounded-xl border border-line p-3 text-sm">
              <p>{rate.zoneId} · {rate.amount} MAD</p>
              <button type="button" className="font-semibold text-adegso" onClick={() => deleteRate(rate.id)}>{t("delete")}</button>
            </div>
          ))}
        </div>
      )}
      <form
        className="mt-4 space-y-2"
        onSubmit={(event) => {
          event.preventDefault();
          saveRate({ id: createId("rate"), zoneId, amount: Number(amount) });
          setAmount("");
        }}
      >
        <select className={fieldClass} value={zoneId} onChange={(event) => setZoneId(event.target.value)}>
          {zones.map((zone) => <option key={zone.id} value={zone.id}>{loc(zone.name)}</option>)}
        </select>
        <input className={fieldClass} placeholder={t("amount")} value={amount} onChange={(event) => setAmount(event.target.value)} />
        <Button type="submit" className="w-full">{t("addRate")}</Button>
      </form>
      <form
        className="mt-6 space-y-2"
        onSubmit={(event) => {
          event.preventDefault();
          updateSettings({ freeShippingMinAmount: freeFrom ? Number(freeFrom) : null });
        }}
      >
        <input className={fieldClass} placeholder={t("freeFrom")} value={freeFrom} onChange={(event) => setFreeFrom(event.target.value)} />
        <Button type="submit" className="w-full">{t("save")}</Button>
      </form>
    </div>
  );
}

export function AdminManufacturersPage() {
  const manufacturers = useDbStore((state) => state.manufacturers);
  const upsertManufacturer = useDbStore((state) => state.upsertManufacturer);
  const deleteManufacturer = useDbStore((state) => state.deleteManufacturer);
  const { t } = useI18n();
  const [name, setName] = useState("");

  return (
    <div>
      <h1 className="font-display text-3xl font-bold uppercase">{t("manufacturers")}</h1>
      <div className="mt-4 space-y-2">
        {manufacturers.map((item) => (
          <article key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-line p-4">
            <p className="font-semibold">{item.name}</p>
            <button type="button" className="font-semibold text-adegso" onClick={() => deleteManufacturer(item.id)}>{t("delete")}</button>
          </article>
        ))}
      </div>
      <form
        className="mt-4 space-y-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (!name.trim()) return;
          upsertManufacturer({ id: createId("mfr"), name: name.trim() });
          setName("");
        }}
      >
        <input className={fieldClass} placeholder={t("addManufacturer")} value={name} onChange={(event) => setName(event.target.value)} />
        <Button type="submit" className="w-full">{t("save")}</Button>
      </form>
    </div>
  );
}

export function AdminPromotionsPage() {
  const products = useDbStore((state) => state.products);
  const upsertProduct = useDbStore((state) => state.upsertProduct);
  const { t, loc, locale } = useI18n();
  const promoProducts = products.filter((product) => product.isPromo);

  return (
    <div>
      <h1 className="font-display text-3xl font-bold uppercase">{t("promotionsAdmin")}</h1>
      <h2 className="mt-4 font-semibold">{t("promoProducts")}</h2>
      {promoProducts.length === 0 ? <p className="mt-2 text-sm text-muted">{t("noPromo")}</p> : null}
      <div className="mt-4 space-y-3">
        {products.map((product) => (
          <article key={product.id} className="rounded-xl border border-line p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{product.sku}</p>
            <h2 className="mt-1 text-lg font-semibold">{loc(product.name)}</h2>
            <p className="mt-1 text-sm">{formatPrice(product.price, locale)}{product.compareAtPrice ? ` · ${formatPrice(product.compareAtPrice, locale)}` : ""}</p>
            <label className="mt-3 flex min-h-12 items-center gap-3 text-base font-semibold">
              <input
                type="checkbox"
                className="h-5 w-5"
                checked={product.isPromo}
                onChange={(event) => upsertProduct({ ...product, isPromo: event.target.checked })}
              />
              {t("flagPromo")}
            </label>
            <input
              type="number"
              className={`${fieldClass} mt-2`}
              placeholder={t("comparePrice")}
              defaultValue={product.compareAtPrice ?? ""}
              onBlur={(event) => upsertProduct({
                ...product,
                compareAtPrice: event.target.value ? Number(event.target.value) : undefined,
              })}
            />
          </article>
        ))}
      </div>
    </div>
  );
}

export function AdminSettingsPage() {
  const settings = useDbStore((state) => state.settings);
  const updateSettings = useDbStore((state) => state.updateSettings);
  const logs = useDbStore((state) => state.activityLogs);
  const { t } = useI18n();
  const [phone, setPhone] = useState(settings.whatsappPhone);
  const [freeFrom, setFreeFrom] = useState(settings.freeShippingMinAmount?.toString() ?? "");

  return (
    <div>
      <h1 className="font-display text-3xl font-bold uppercase">{t("settings")}</h1>
      <form
        className="mt-4 space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          const normalized = phone.replace(/\D/g, "");
          updateSettings({
            whatsappPhone: normalized,
            whatsappUrl: `https://wa.me/${normalized}`,
            freeShippingMinAmount: freeFrom ? Number(freeFrom) : null,
          });
        }}
      >
        <label className="block text-sm font-semibold">
          {t("whatsappSettings")}
          <input className={`mt-1 ${fieldClass} font-normal`} value={phone} onChange={(event) => setPhone(event.target.value)} />
        </label>
        <label className="block text-sm font-semibold">
          {t("freeFrom")}
          <input className={`mt-1 ${fieldClass} font-normal`} value={freeFrom} onChange={(event) => setFreeFrom(event.target.value)} />
        </label>
        <Button type="submit" className="w-full">{t("save")}</Button>
      </form>
      <h2 className="mt-8 font-semibold">{t("activity")}</h2>
      <ul className="mt-2 space-y-1 text-sm">
        {logs.slice(0, 20).map((log) => <li key={log.id}>{log.action} · {log.details}</li>)}
      </ul>
    </div>
  );
}