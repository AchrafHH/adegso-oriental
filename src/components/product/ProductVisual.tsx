import { Droplets, Hammer, Sprout, Wrench, Zap } from "lucide-react";
import type { Product } from "@/types/catalog";
import { cn } from "@/lib/cn";

const icons = {
  bricolage: Hammer,
  "outillage-manuel": Wrench,
  "outillage-electrique": Zap,
  "outillage-professionnel": Wrench,
  pompage: Droplets,
  pompes: Droplets,
  agricole: Sprout,
  irrigation: Droplets,
  accessoires: Hammer,
  industriel: Wrench,
};

export function ProductVisual({
  product,
  className,
}: {
  product: Product;
  className?: string;
}) {
  const Icon = icons[product.categoryId as keyof typeof icons] ?? Wrench;
  const isQawi = product.universe === "qawi";

  if (product.imageUrl) {
    return (
      <div className={cn("relative aspect-[4/3] overflow-hidden bg-surface", className)}>
        <img src={product.imageUrl} alt="" className="h-full w-full object-contain bg-white" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative flex aspect-[4/3] items-center justify-center overflow-hidden",
        isQawi ? "bg-qawi-dark" : "bg-adegso",
        className,
      )}
    >
      <div
        className={cn(
          "absolute inset-0 opacity-30",
          isQawi
            ? "bg-[radial-gradient(circle_at_top_right,#F47B20,transparent_55%)]"
            : "bg-[radial-gradient(circle_at_top_right,#2155C4,transparent_55%)]",
        )}
      />
      <Icon className="relative h-16 w-16 text-white" strokeWidth={1.4} />
      <span className="absolute bottom-4 left-5 text-xs font-semibold uppercase tracking-[0.2em] text-white/80">
        {product.manufacturer}
      </span>
    </div>
  );
}
