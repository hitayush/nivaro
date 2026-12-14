import * as React from "react";
import { cn } from "@/lib/utils";

interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "error" | "info" | "success" | "warning";
}

const variantClasses: Record<NonNullable<AlertProps["variant"]>, string> = {
  error:
    "border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] text-[var(--status-danger-fg)]",
  info: "border-[var(--brand-orange-border)] bg-[var(--brand-orange-subtle)] text-[var(--brand-orange-text)]",
  success:
    "border-[var(--status-success-border)] bg-[var(--status-success-bg)] text-[var(--status-success-fg)]",
  warning:
    "border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] text-[var(--status-warning-fg)]",
};

export function Alert({ className, variant = "info", ...props }: AlertProps) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-[8px] border px-3.5 py-2.5 text-[13px] leading-[1.5]",
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  );
}
