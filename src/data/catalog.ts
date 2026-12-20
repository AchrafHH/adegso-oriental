import { seedCategories, seedProducts } from "@/data/seed";
import type { Product } from "@/types/catalog";

export const categories = seedCategories;
export const products = seedProducts;

export function getCategoryById(id: string, list = seedCategories) {
  return list.find((category) => category.id === id);
}

export function getProductBySlug(slug: string, list = seedProducts) {
  return list.find((product) => product.slug === slug);
}

export function getRelatedProducts(product: Product, list = seedProducts, limit = 4) {
  return list
    .filter((item) => item.id !== product.id && item.categoryId === product.categoryId && item.status === "published")
    .slice(0, limit);
}
