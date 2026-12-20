import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductCard } from "@/components/product/ProductCard";
import type { Product } from "@/types/catalog";

type ProductRailProps = {
  eyebrow: string;
  title: string;
  description: string;
  products: Product[];
  actionTo: string;
  tone?: "adegso" | "qawi";
  surface?: boolean;
};

export function ProductRail({
  eyebrow,
  title,
  description,
  products,
  actionTo,
  tone = "adegso",
  surface = false,
}: ProductRailProps) {
  return (
    <section className={surface ? "bg-surface py-12" : "py-12"}>
      <Container>
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={description}
          actionLabel={actionTo ? undefined : undefined}
          actionTo={actionTo}
          tone={tone}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product, index) => (
            <Reveal key={product.id} delay={index * 70}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
