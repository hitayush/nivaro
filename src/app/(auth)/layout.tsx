import type { ReactNode } from "react";
import Link from "next/link";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-canvas)] px-4 py-12">
      <Link
        href="/"
        className="mb-8 inline-flex items-center gap-2 text-[16px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-[6px] bg-[var(--brand-orange)] text-xs font-semibold text-white">
          N
        </span>
        Nivaro
      </Link>
      <div className="w-full max-w-[440px]">{children}</div>
    </div>
  );
}
