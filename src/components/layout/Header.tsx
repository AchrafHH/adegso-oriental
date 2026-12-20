import { useState, type FormEvent } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, MessageCircle, Search, ShoppingCart, User, X } from "lucide-react";
import { LanguageSwitch } from "@/components/i18n/LanguageSwitch";
import { Container } from "@/components/ui/Container";
import { storeConfig } from "@/config/store";
import { useI18n } from "@/hooks/useI18n";
import { buildContactWhatsAppMessage, getWhatsAppUrl } from "@/lib/whatsapp";
import { useCurrentAccount } from "@/stores/authStore";
import { getCartCount, useCartStore } from "@/stores/cartStore";
import { useDbStore } from "@/stores/dbStore";

export function Header() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const items = useCartStore((state) => state.items);
  const phone = useDbStore((state) => state.settings.whatsappPhone);
  const account = useCurrentAccount();
  const cartCount = getCartCount(items);
  const { t, locale } = useI18n();

  const navItems = [
    { to: "/catalogue", label: t("catalog") },
    { to: "/categories", label: t("categories") },
    { to: "/adegso", label: "ADEGSO" },
    { to: "/qawi", label: "QAWI" },
    { to: "/promotions", label: t("promotions") },
    { to: "/nouveautes", label: t("news") },
    { to: "/contact", label: t("contact") },
  ];

  function onSearch(event: FormEvent) {
    event.preventDefault();
    const value = query.trim();
    navigate(value ? `/catalogue?q=${encodeURIComponent(value)}` : "/catalogue");
    setOpen(false);
  }

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-adegso text-white">
      <div className="bg-adegso-bright">
        <Container className="flex items-center justify-between gap-3 py-2 text-xs sm:text-sm">
          <p>
            {t("cityOujda")} · {t("deliveryNational")}
          </p>
          <div className="flex items-center gap-3">
            <LanguageSwitch />
            <a
              href={getWhatsAppUrl(buildContactWhatsAppMessage(locale), phone)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
          </div>
        </Container>
      </div>

      <Container className="flex items-center gap-3 py-3">
        <button
          type="button"
          className="rounded-md p-2 lg:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? t("menuClose") : t("menuOpen")}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>

        <Link to="/" className="min-w-0">
          <p className="font-display text-2xl font-bold uppercase leading-none tracking-wide">
            {storeConfig.name}
          </p>
          <p className="text-xs text-white/80">ADEGSO · QAWI</p>
        </Link>

        <form onSubmit={onSearch} className="ms-auto hidden min-w-0 flex-1 items-center gap-2 md:flex">
          <label className="relative block min-w-0 flex-1">
            <span className="sr-only">{t("search")}</span>
            <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("searchPlaceholder")}
              className="w-full rounded-md border-0 bg-white py-2.5 ps-10 pe-3 text-sm text-ink"
            />
          </label>
          <button type="submit" className="rounded-md bg-white px-3 py-2.5 text-sm font-semibold text-adegso">
            {t("search")}
          </button>
        </form>

        <div className="ms-auto flex items-center gap-1 md:ms-0">
          <Link
            to={account ? "/compte" : "/connexion"}
            className="rounded-md p-2"
            aria-label={t("account")}
          >
            <User className="h-5 w-5" />
          </Link>
          <Link to="/panier" className="relative rounded-md p-2" aria-label={t("cart")}>
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 ? (
              <span className="absolute top-0 end-0 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-qawi px-1 text-[11px] font-bold">
                {cartCount}
              </span>
            ) : null}
          </Link>
        </div>
      </Container>

      <form onSubmit={onSearch} className="flex gap-2 border-t border-white/10 px-4 py-3 md:hidden">
        <label className="relative block min-w-0 flex-1">
          <span className="sr-only">{t("search")}</span>
          <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("searchPlaceholderShort")}
            className="w-full rounded-md border-0 bg-white py-2.5 ps-10 pe-3 text-sm text-ink"
          />
        </label>
        <button type="submit" className="rounded-md bg-white px-3 py-2.5 text-sm font-semibold text-adegso">
          {t("search")}
        </button>
      </form>

      <nav className="hidden border-t border-white/10 lg:block">
        <Container className="flex items-center gap-5 py-3 text-sm font-semibold">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => (isActive ? "text-white" : "text-white/80 hover:text-white")}
            >
              {item.label}
            </NavLink>
          ))}
        </Container>
      </nav>

      {open ? (
        <nav className="border-t border-white/10 lg:hidden">
          <Container className="flex flex-col py-3">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className="py-2 text-sm font-semibold"
              >
                {item.label}
              </NavLink>
            ))}
          </Container>
        </nav>
      ) : null}
    </header>
  );
}
