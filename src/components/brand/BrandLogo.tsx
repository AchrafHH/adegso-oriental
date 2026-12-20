import { cn } from "@/lib/cn";
import { storeConfig } from "@/config/store";

export function BrandLogo({
  className,
  imgClassName,
}: {
  className?: string;
  imgClassName?: string;
}) {
  return (
    <span className={cn("inline-flex overflow-hidden rounded-md bg-[#F5EDE0]", className)}>
      <img
        src={storeConfig.assets.logo}
        alt={storeConfig.name}
        className={cn("w-auto max-w-full object-contain", imgClassName ?? "h-11 sm:h-12")}
      />
    </span>
  );
}
