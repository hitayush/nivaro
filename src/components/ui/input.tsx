import * as React from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", ...props }, ref) => {
    return (
      <input
        type={type}
        ref={ref}
        className={cn(
          "flex h-10 w-full rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] shadow-[0_1px_2px_rgba(23,23,23,0.04)] transition-colors duration-150 focus-visible:border-[var(--brand-black)] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[rgba(255,107,53,0.22)] disabled:cursor-not-allowed disabled:bg-[var(--bg-subtle)] disabled:text-[var(--text-disabled)]",
          className,
        )}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";
