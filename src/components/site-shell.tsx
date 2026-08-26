import Link from "next/link";
import type { ReactNode } from "react";

type SiteShellProps = {
  children: ReactNode;
  /** When set, brand links home and a quiet back cue sits beside it. */
  backHref?: string;
  backLabel?: string;
  /** Home uses a larger brand treatment; inner pages stay quieter. */
  brandSize?: "hero" | "nav";
};

export function SiteShell({
  children,
  backHref,
  backLabel,
  brandSize = "nav",
}: SiteShellProps) {
  const isHero = brandSize === "hero";

  return (
    <div className="flex flex-1 flex-col text-ink">
      <main className="mx-auto flex w-full max-w-[38rem] flex-1 flex-col px-5 pb-20 pt-12 sm:px-6 sm:pt-16">
        <header
          className={`flex flex-col ${isHero ? "mb-10 gap-1 sm:mb-12" : "mb-9 gap-3"}`}
        >
          {backHref && backLabel ? (
            <Link
              href={backHref}
              className="w-fit font-mono text-[11px] tracking-[0.04em] text-ink-muted transition-colors duration-200 hover:text-accent"
            >
              ← {backLabel}
            </Link>
          ) : null}

          <Link
            href="/"
            className={
              isHero
                ? "font-display text-[2.75rem] leading-none tracking-[-0.02em] text-ink transition-colors duration-200 hover:text-accent sm:text-[3.25rem]"
                : "w-fit font-display text-[1.65rem] leading-none tracking-[-0.02em] text-ink transition-colors duration-200 hover:text-accent"
            }
          >
            Insumo
          </Link>

          {isHero ? (
            <div
              className="rule-draw mt-5 h-px w-14 bg-accent"
              aria-hidden="true"
            />
          ) : null}
        </header>

        {children}
      </main>
    </div>
  );
}
