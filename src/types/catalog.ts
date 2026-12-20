export type Locale = "fr" | "ar";

export type Localized = {
  fr: string;
  ar: string;
};

export type BrandUniverse = "adegso" | "qawi";

export type ProductStatus = "published" | "draft" | "archived";

export type Category = {
  id: string;
  slug: string;
  name: Localized;
  description: Localized;
};

export type Manufacturer = {
  id: string;
  name: string;
};

export type Product = {
  id: string;
  slug: string;
  sku: string;
  name: Localized;
  description: Localized;
  price: number;
  compareAtPrice?: number;
  universe: BrandUniverse;
  manufacturer: string;
  categoryId: string;
  stock: number;
  isNew: boolean;
  isPopular: boolean;
  isPromo: boolean;
  status: ProductStatus;
  imageUrl?: string;
  attributes: {
    fr: Record<string, string>;
    ar: Record<string, string>;
  };
};

export type CartItem = {
  productId: string;
  quantity: number;
};
