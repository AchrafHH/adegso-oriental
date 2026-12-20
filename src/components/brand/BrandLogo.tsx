import { cn } from "@/lib/cn";
import { storeConfig } from "@/config/store";

const sizes = {
  sm: "h-10 w-10",
  md: "h-12 w-12",
  lg: "h-16 w-16",
} as const;

export function BrandLogo({
  className,
  size = "md",
  withName = false,
  nameClassName,
}: {
  className?: string;
  size?: keyof typeof sizes;
  withName?: boolean;
  nameClassName?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <img
        src={storeConfig.assets.mark}
        alt={storeConfig.name}
        className={cn("rounded-full object-cover", sizes[size])}
      />
      {withName ? (
        <span className={cn("min-w-0 leading-none", nameClassName)}>
          <span className="block font-display text-lg font-bold uppercase tracking-wide sm:text-xl">ADEGSO</span>
          <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.18em] opacity-80">Oriental</span>
        </span>
      ) : null}
    </span>
  );
}
