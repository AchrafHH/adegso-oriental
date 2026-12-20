import { storeConfig } from "@/config/store";
import type { Category, Manufacturer, Product } from "@/types/catalog";
import type { ShippingZone, StoreSettings } from "@/types/commerce";

export const seedCategories: Category[] = [
  { id: "bricolage", slug: "bricolage", name: { fr: "Bricolage", ar: "الإصلاح" }, description: { fr: "Matériel pour les travaux du quotidien.", ar: "معدات للأشغال اليومية." } },
  { id: "outillage-manuel", slug: "outillage-manuel", name: { fr: "Outillage manuel", ar: "أدوات يدوية" }, description: { fr: "Pinces, clés, tournevis et outils d'atelier.", ar: "كماشات ومفاتيح ومفكات وأدوات الورشة." } },
  { id: "outillage-electrique", slug: "outillage-electrique", name: { fr: "Outillage électrique", ar: "أدوات كهربائية" }, description: { fr: "Perceuses, meuleuses et machines portatives.", ar: "مثاقب ومجلخات وآلات محمولة." } },
  { id: "outillage-professionnel", slug: "outillage-professionnel", name: { fr: "Outillage professionnel", ar: "أدوات مهنية" }, description: { fr: "Équipements pour artisans et chantiers.", ar: "معدات للحرفيين والأوراش." } },
  { id: "pompage", slug: "pompage", name: { fr: "Pompage", ar: "الضخ" }, description: { fr: "Matériel de pompage pour l'eau et l'irrigation.", ar: "معدات ضخ الماء والري." } },
  { id: "pompes", slug: "pompes-a-eau", name: { fr: "Pompes à eau", ar: "مضخات الماء" }, description: { fr: "Pompes de surface et pompes immergées.", ar: "مضخات سطحية ومضخات غاطسة." } },
  { id: "agricole", slug: "materiel-agricole", name: { fr: "Matériel agricole", ar: "معدات فلاحية" }, description: { fr: "Équipements pour l'exploitation agricole.", ar: "معدات للمستثمرة الفلاحية." } },
  { id: "irrigation", slug: "irrigation", name: { fr: "Irrigation", ar: "الري" }, description: { fr: "Accessoires et kits d'irrigation.", ar: "لوازم وأطقم الري." } },
  { id: "accessoires", slug: "accessoires", name: { fr: "Accessoires", ar: "لوازم" }, description: { fr: "Consommables et accessoires techniques.", ar: "مستهلكات ولوازم تقنية." } },
  { id: "industriel", slug: "equipements-industriels", name: { fr: "Équipements industriels", ar: "معدات صناعية" }, description: { fr: "Matériel technique pour l'industrie.", ar: "معدات تقنية للصناعة." } },
];

export const seedManufacturers: Manufacturer[] = [
  { id: "adegso", name: "ADEGSO" },
  { id: "qawi", name: "QAWI" },
];

export const seedProducts: Product[] = [
  {
    id: "p-out-001", slug: "pince-universelle-adegso", sku: "OUT-001",
    name: { fr: "Pince universelle ADEGSO", ar: "كماشة متعددة الاستعمال ADEGSO" },
    description: { fr: "Pince universelle robuste pour les travaux de bricolage et d'atelier.", ar: "كماشة متينة لأشغال الإصلاح والورشة." },
    price: 89, universe: "adegso", manufacturer: "ADEGSO", categoryId: "outillage-manuel", stock: 24,
    isNew: false, isPopular: true, isPromo: false, status: "published",
    attributes: { fr: { Longueur: "180 mm", Matière: "Acier" }, ar: { الطول: "180 مم", المادة: "فولاذ" } },
  },
  {
    id: "p-bri-014", slug: "jeu-tournevis-adegso", sku: "BRI-014",
    name: { fr: "Jeu de tournevis ADEGSO", ar: "طقم مفكات ADEGSO" },
    description: { fr: "Assortiment de tournevis pour vis fendues et cruciformes.", ar: "مجموعة مفكات للبراغي المشقوقة والمتصالبة." },
    price: 129, compareAtPrice: 159, universe: "adegso", manufacturer: "ADEGSO", categoryId: "bricolage", stock: 18,
    isNew: false, isPopular: true, isPromo: true, status: "published",
    attributes: { fr: { Pièces: "8", Manche: "Bi-matière" }, ar: { القطع: "8", المقبض: "ثنائي المادة" } },
  },
  {
    id: "p-bri-008", slug: "marteau-menuisier-adegso", sku: "BRI-008",
    name: { fr: "Marteau de menuisier", ar: "مطرقة نجارة" },
    description: { fr: "Marteau équilibré pour l'atelier et les travaux de menuiserie.", ar: "مطرقة متوازنة للورشة وأشغال النجارة." },
    price: 75, universe: "adegso", manufacturer: "ADEGSO", categoryId: "bricolage", stock: 30,
    isNew: true, isPopular: false, isPromo: false, status: "published",
    attributes: { fr: { Poids: "500 g" }, ar: { الوزن: "500 غ" } },
  },
  {
    id: "p-bri-021", slug: "metre-ruban-5m", sku: "BRI-021",
    name: { fr: "Mètre ruban 5 m", ar: "متر شريطي 5 م" },
    description: { fr: "Mètre ruban compact avec blocage, adapté aux mesures de chantier.", ar: "متر شريطي مدمج مع قفل مناسب لقياسات الورش." },
    price: 39, universe: "adegso", manufacturer: "ADEGSO", categoryId: "accessoires", stock: 42,
    isNew: true, isPopular: true, isPromo: false, status: "published",
    attributes: { fr: { Longueur: "5 m" }, ar: { الطول: "5 م" } },
  },
  {
    id: "p-pro-040", slug: "niveau-bulle-60", sku: "PRO-040",
    name: { fr: "Niveau à bulle 60 cm", ar: "ميزان ماء 60 سم" },
    description: { fr: "Niveau professionnel pour l'alignement et la pose.", ar: "ميزان مهني للمحاذاة والتركيب." },
    price: 95, universe: "adegso", manufacturer: "ADEGSO", categoryId: "outillage-professionnel", stock: 12,
    isNew: false, isPopular: false, isPromo: false, status: "published",
    attributes: { fr: { Longueur: "60 cm" }, ar: { الطول: "60 سم" } },
  },
  {
    id: "p-elc-001", slug: "perceuse-electrique-qawi", sku: "ELC-001",
    name: { fr: "Perceuse électrique QAWI", ar: "مثقاب كهربائي QAWI" },
    description: { fr: "Perceuse électrique pour perçage dans le bois, le métal et la maçonnerie légère.", ar: "مثقاب كهربائي للثقب في الخشب والمعدن والبناء الخفيف." },
    price: 649, compareAtPrice: 749, universe: "qawi", manufacturer: "QAWI", categoryId: "outillage-electrique", stock: 9,
    isNew: false, isPopular: true, isPromo: true, status: "published",
    attributes: { fr: { Puissance: "750 W", Mandrin: "13 mm" }, ar: { القدرة: "750 واط", الظرف: "13 مم" } },
  },
  {
    id: "p-elc-012", slug: "meuleuse-angle-qawi", sku: "ELC-012",
    name: { fr: "Meuleuse d'angle QAWI", ar: "مجلخة زاوية QAWI" },
    description: { fr: "Meuleuse compacte pour la découpe et l'ébarbage.", ar: "مجلخة مدمجة للقطع وإزالة الزوائد." },
    price: 589, universe: "qawi", manufacturer: "QAWI", categoryId: "outillage-electrique", stock: 7,
    isNew: true, isPopular: true, isPromo: false, status: "published",
    attributes: { fr: { Disque: "125 mm", Puissance: "900 W" }, ar: { القرص: "125 مم", القدرة: "900 واط" } },
  },
  {
    id: "p-pom-004", slug: "pompe-surface-qawi", sku: "POM-004",
    name: { fr: "Pompe à eau de surface QAWI", ar: "مضخة ماء سطحية QAWI" },
    description: { fr: "Pompe de surface pour l'arrosage et le transfert d'eau.", ar: "مضخة سطحية للسقي ونقل الماء." },
    price: 1290, universe: "qawi", manufacturer: "QAWI", categoryId: "pompes", stock: 5,
    isNew: false, isPopular: true, isPromo: false, status: "published",
    attributes: { fr: { Usage: "Surface", Application: "Irrigation" }, ar: { الاستعمال: "سطحي", التطبيق: "الري" } },
  },
  {
    id: "p-pom-011", slug: "pompe-immergee-qawi", sku: "POM-011",
    name: { fr: "Pompe immergée QAWI", ar: "مضخة غاطسة QAWI" },
    description: { fr: "Pompe immergée pour puits et forages.", ar: "مضخة غاطسة للآبار وعمليات الحفر." },
    price: 1890, compareAtPrice: 2090, universe: "qawi", manufacturer: "QAWI", categoryId: "pompage", stock: 4,
    isNew: true, isPopular: false, isPromo: true, status: "published",
    attributes: { fr: { Usage: "Immergée" }, ar: { الاستعمال: "غاطسة" } },
  },
  {
    id: "p-irr-006", slug: "kit-irrigation-goutte-a-goutte", sku: "IRR-006",
    name: { fr: "Kit d'irrigation goutte-à-goutte", ar: "طقم ري بالتنقيط" },
    description: { fr: "Kit complet pour l'irrigation localisée des cultures.", ar: "طقم كامل للري الموضعي للمحاصيل." },
    price: 320, universe: "qawi", manufacturer: "QAWI", categoryId: "irrigation", stock: 15,
    isNew: true, isPopular: false, isPromo: false, status: "published",
    attributes: { fr: { Type: "Goutte-à-goutte" }, ar: { النوع: "تنقيط" } },
  },
  {
    id: "p-agr-009", slug: "pulverisateur-agricole", sku: "AGR-009",
    name: { fr: "Pulvérisateur agricole", ar: "مرش فلاحي" },
    description: { fr: "Pulvérisateur pour le traitement et l'entretien des cultures.", ar: "مرش لمعالجة المحاصيل والعناية بها." },
    price: 245, universe: "qawi", manufacturer: "QAWI", categoryId: "agricole", stock: 11,
    isNew: false, isPopular: true, isPromo: false, status: "published",
    attributes: { fr: { Capacité: "16 L" }, ar: { السعة: "16 لتر" } },
  },
  {
    id: "p-ind-003", slug: "coffret-douilles-industriel", sku: "IND-003",
    name: { fr: "Coffret de douilles industriel", ar: "صندوق لقم صناعي" },
    description: { fr: "Coffret de douilles pour la maintenance technique et industrielle.", ar: "صندوق لقم للصيانة التقنية والصناعية." },
    price: 410, compareAtPrice: 469, universe: "adegso", manufacturer: "ADEGSO", categoryId: "industriel", stock: 6,
    isNew: false, isPopular: false, isPromo: true, status: "published",
    attributes: { fr: { Pièces: "24" }, ar: { القطع: "24" } },
  },
];

export const seedZones: ShippingZone[] = [
  { id: "national", name: { fr: "Maroc", ar: "المغرب" }, type: "national", matchValue: "MA" },
  { id: "oujda", name: { fr: "Oujda", ar: "وجدة" }, type: "city", matchValue: "Oujda" },
  { id: "nador", name: { fr: "Nador", ar: "الناظور" }, type: "city", matchValue: "Nador" },
  { id: "berkane", name: { fr: "Berkane", ar: "بركان" }, type: "city", matchValue: "Berkane" },
  { id: "fes", name: { fr: "Fès", ar: "فاس" }, type: "city", matchValue: "Fès" },
  { id: "rabat", name: { fr: "Rabat", ar: "الرباط" }, type: "city", matchValue: "Rabat" },
  { id: "casablanca", name: { fr: "Casablanca", ar: "الدار البيضاء" }, type: "city", matchValue: "Casablanca" },
  { id: "tanger", name: { fr: "Tanger", ar: "طنجة" }, type: "city", matchValue: "Tanger" },
  { id: "marrakech", name: { fr: "Marrakech", ar: "مراكش" }, type: "city", matchValue: "Marrakech" },
  { id: "agadir", name: { fr: "Agadir", ar: "أكادير" }, type: "city", matchValue: "Agadir" },
  { id: "meknes", name: { fr: "Meknès", ar: "مكناس" }, type: "city", matchValue: "Meknès" },
  { id: "tetouan", name: { fr: "Tétouan", ar: "تطوان" }, type: "city", matchValue: "Tétouan" },
];

export const seedSettings: StoreSettings = {
  storeName: storeConfig.name,
  storeCity: storeConfig.city,
  storeCountry: storeConfig.country,
  currency: "MAD",
  whatsappPhone: storeConfig.whatsapp.phone,
  whatsappUrl: storeConfig.whatsapp.url,
  shippingScope: "national",
  guestCheckoutEnabled: true,
  freeShippingMinAmount: null,
};

export const suggestedCities = seedZones.filter((zone) => zone.type === "city").map((zone) => zone.matchValue);
