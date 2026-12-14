import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[6px] text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171717] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-45 cursor-pointer",
  {
    variants: {
      variant: {
        primary:
          "bg-[var(--brand-orange)] text-[var(--text-on-orange)] font-semibold shadow-[0_1px_2px_rgba(23,23,23,0.06)] hover:bg-[var(--brand-orange-hover)] active:bg-[var(--brand-orange-active)]",
        dark:
          "bg-[var(--brand-black)] text-[var(--text-on-dark)] hover:bg-[#2a2a2a]",
        secondary:
          "border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(23,23,23,0.04)] hover:bg-[var(--bg-subtle)]",
        ghost:
          "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]",
        destructive:
          "bg-[#C93B3B] text-white hover:bg-[#AD2F2F]",
      },
      size: {
        sm: "h-8 px-3",
        md: "h-9 px-3.5",
        lg: "h-[42px] px-[18px] text-[14px] rounded-[8px]",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";
