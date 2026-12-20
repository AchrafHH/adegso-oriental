import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type BadgeProps = {
  children: ReactNode;
  tone?: "adegso" | "qawi" | "promo" | "neutral" | "success";
};

const tones = {
  adegso: "bg-adegso text-white",
  qawi: "bg-qawi text-white",
  promo: "bg-qawi text-white",
  neutral: "bg-surface text-qawi-anthracite",
  success: "bg-emerald-50 text-emerald-800",
};

export function Badge({ children, tone = "neutral" }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold uppercase tracking-wide",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}
