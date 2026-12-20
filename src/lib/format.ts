import { storeConfig } from "@/config/store";
import type { Locale } from "@/types/catalog";

export function formatPrice(amount: number, locale: Locale = "fr") {
  return new Intl.NumberFormat(locale === "ar" ? "ar-MA" : "fr-MA", {
    style: "currency",
    currency: storeConfig.currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(value: string, locale: Locale = "fr") {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-MA" : "fr-MA", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}
