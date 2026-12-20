import { Link } from "react-router-dom";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useI18n } from "@/hooks/useI18n";
import { useDbStore } from "@/stores/dbStore";

export function CategoryGrid() {
  const categories = useDbStore((state) => state.categories);
  const { t, loc } = useI18n();

  return (
    <section className="py-12">
      <Container>
        <SectionHeading
          eyebrow={t("aisles")}
          title={t("categories")}
          description={t("catalogLead")}
          actionLabel={t("allCategories")}
          actionTo="/categories"
        />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
          {categories.map((category, index) => (
            <Reveal key={category.id} delay={index * 40}>
              <Link
                to={`/catalogue?categorie=${category.slug}`}
                className="block h-full rounded-xl border border-line bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:border-adegso hover:shadow-lg"
              >
                <p className="font-semibold text-ink">{loc(category.name)}</p>
                <p className="mt-2 text-sm text-muted">{loc(category.description)}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
