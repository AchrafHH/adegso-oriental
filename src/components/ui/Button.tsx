import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/cn";

type Variant = "primary" | "qawi" | "outline" | "ghost" | "whatsapp" | "light";

const variants: Record<Variant, string> = {
  primary: "bg-adegso text-white hover:bg-adegso-bright",
  qawi: "bg-qawi text-white hover:bg-[#de6c16]",
  outline: "border border-adegso text-adegso hover:bg-adegso hover:text-white",
  ghost: "text-adegso hover:bg-surface",
  whatsapp: "bg-whatsapp text-white hover:bg-[#188a46]",
  light: "bg-white text-adegso hover:bg-surface",
};

type CommonProps = {
  variant?: Variant;
  className?: string;
  children: ReactNode;
};

type ButtonProps = CommonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    to?: never;
    href?: never;
  };

type LinkProps = CommonProps & {
  to: string;
  href?: never;
};

type AnchorProps = CommonProps & {
  href: string;
  to?: never;
  target?: string;
  rel?: string;
};

export function Button(props: ButtonProps | LinkProps | AnchorProps) {
  const { variant = "primary", className, children } = props;
  const classes = cn(
    "inline-flex items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50",
    variants[variant],
    className,
  );

  if ("to" in props && props.to) {
    return (
      <Link to={props.to} className={classes}>
        {children}
      </Link>
    );
  }

  if ("href" in props && props.href) {
    return (
      <a href={props.href} target={props.target} rel={props.rel} className={classes}>
        {children}
      </a>
    );
  }

  const buttonProps = props as ButtonProps;
  return (
    <button
      type={buttonProps.type ?? "button"}
      className={classes}
      disabled={buttonProps.disabled}
      onClick={buttonProps.onClick}
    >
      {children}
    </button>
  );
}
