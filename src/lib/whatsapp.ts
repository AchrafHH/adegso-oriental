import { storeConfig } from "@/config/store";
import { formatPrice } from "@/lib/format";
import type { Locale, Localized, Product } from "@/types/catalog";

type WhatsAppLine = {
  name: Localized;
  sku: string;
  quantity: number;
};

export function getWhatsAppUrl(message: string, phone: string = storeConfig.whatsapp.phone) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function buildProductWhatsAppMessage(product: Product, locale: Locale, quantity = 1) {
  const name = product.name[locale];
  if (locale === "ar") {
    return [
      `السلام عليكم ${storeConfig.name}،`,
      "",
      "أرغب في طلب المنتج التالي:",
      "",
      `- المنتج : ${name}`,
      `- المرجع : ${product.sku}`,
      `- الكمية : ${quantity}`,
      `- السعر المعروض : ${formatPrice(product.price, locale)}`,
      "",
      "مدينة التوصيل : وجدة.",
      "",
      "المرجو تأكيد التوفر وطريقة التوصيل.",
    ].join("\n");
  }

  return [
    `Bonjour ${storeConfig.name},`,
    "",
    "Je souhaite commander le produit suivant :",
    "",
    `- Produit : ${name}`,
    `- Référence : ${product.sku}`,
    `- Quantité : ${quantity}`,
    `- Prix affiché : ${formatPrice(product.price, locale)}`,
    "",
    `Ville de livraison : ${storeConfig.city}.`,
    "",
    "Merci de me confirmer la disponibilité et les modalités de livraison.",
  ].join("\n");
}

export function buildCartWhatsAppMessage(lines: WhatsAppLine[], locale: Locale, city: string = storeConfig.city) {
  const items = lines.map((line) =>
    locale === "ar"
      ? `- المنتج : ${line.name.ar}\n- المرجع : ${line.sku}\n- الكمية : ${line.quantity}`
      : `- Produit : ${line.name.fr}\n- Référence : ${line.sku}\n- Quantité : ${line.quantity}`,
  );

  if (locale === "ar") {
    return [
      `السلام عليكم ${storeConfig.name}،`,
      "",
      "أرغب في طلب المنتجات التالية:",
      "",
      items.join("\n\n"),
      "",
      `مدينة التوصيل : ${city}.`,
      "",
      "المرجو تأكيد التوفر وطريقة التوصيل.",
    ].join("\n");
  }

  return [
    `Bonjour ${storeConfig.name},`,
    "",
    "Je souhaite commander les produits suivants :",
    "",
    items.join("\n\n"),
    "",
    `Ville de livraison : ${city}.`,
    "",
    "Merci de me confirmer la disponibilité et les modalités de livraison.",
  ].join("\n");
}

export function buildContactWhatsAppMessage(locale: Locale) {
  if (locale === "ar") {
    return [
      `السلام عليكم ${storeConfig.name}،`,
      "",
      "أرغب في الحصول على معلومات حول منتجاتكم والتوصيل داخل المغرب.",
    ].join("\n");
  }

  return [
    `Bonjour ${storeConfig.name},`,
    "",
    "Je souhaite obtenir des informations sur vos produits et la livraison au Maroc.",
  ].join("\n");
}
