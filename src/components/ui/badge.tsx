import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline" | "success" | "warning";
}

const variantClasses: Record<string, string> = {
  default: "bg-brand-cyan/15 text-brand-cyan border-brand-cyan/20",
  secondary: "bg-brand-navy/10 text-brand-navy border-brand-navy/20",
  destructive: "bg-red-100 text-red-600 border-red-200",
  outline: "bg-transparent text-brand-navy border-brand-navy/30",
  success: "bg-emerald-100 text-emerald-700 border-emerald-200",
  warning: "bg-amber-100 text-amber-700 border-amber-200",
};

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
        variantClasses[variant],
        className
      )}
      {...props}
    />
  );
}

export { Badge };
