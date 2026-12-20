import { Link } from "react-router-dom";
import { Container } from "@/components/ui/Container";
import { useI18n } from "@/hooks/useI18n";
import { getPublishedProducts, useDbStore } from "@/stores/dbStore";

export function CategoriesPage() {
  const categories = useDbStore((state) => state.categories);
  const products = getPublishedProducts(useDbStore((state) => state.products));
  const { t, loc } = useI18n();

  return (
    <Container className="py-8">
      <h1 className="font-display text-4xl font-bold uppercase">{t("categories")}</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => {
          const count = products.filter((product) => product.categoryId === category.id).length;
          return (
            <Link key={category.id} to={`/catalogue?categorie=${category.slug}`} className="rounded-xl border border-line p-5 hover:border-adegso">
              <h2 className="text-xl font-semibold">{loc(category.name)}</h2>
              <p className="mt-2 text-sm text-muted">{loc(category.description)}</p>
              <p className="mt-3 text-sm font-semibold text-adegso">{count} {t("productsCount")}</p>
            </Link>
          );
        })}
      </div>
    </Container>
  );
}
