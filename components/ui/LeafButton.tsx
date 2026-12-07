import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "dark" | "light" | "ghost";

export function leafClass(variant: Variant = "dark", size: "md" | "sm" = "md", extra = "") {
  return [
    "leaf-btn",
    variant === "light" ? "leaf-btn--light" : "",
    variant === "ghost" ? "leaf-btn--ghost" : "",
    size === "sm" ? "leaf-btn--sm" : "",
    extra,
  ]
    .filter(Boolean)
    .join(" ");
}

export function LeafLink({
  children,
  variant = "dark",
  size = "md",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: "md" | "sm"; children: ReactNode }) {
  return (
    <Link {...props} className={leafClass(variant, size, className)}>
      <span>{children}</span>
      <span className="stem" aria-hidden="true" />
    </Link>
  );
}

export function LeafAnchor({
  children,
  variant = "dark",
  size = "md",
  className = "",
  ...props
}: ComponentProps<"a"> & { variant?: Variant; size?: "md" | "sm"; children: ReactNode }) {
  return (
    <a {...props} className={leafClass(variant, size, className)}>
      <span>{children}</span>
      <span className="stem" aria-hidden="true" />
    </a>
  );
}

export function VineLink({ className = "", ...props }: ComponentProps<typeof Link>) {
  return <Link {...props} className={`vine-link ${className}`} />;
}
