import Link from "next/link";
import { SiteShell } from "@/components/site-shell";
import { WaitlistForm } from "@/components/waitlist-form";
import { reportTypes } from "@/lib/reports";

export default function Home() {
  return (
    <SiteShell brandSize="hero">
      <div className="flex flex-col gap-14">
        <section className="animate-rise flex flex-col gap-4">
          <h1 className="max-w-[22ch] text-[1.65rem] font-semibold leading-[1.2] tracking-[-0.03em] text-ink sm:text-[1.85rem]">
            Named report types, exact context in, report out.
          </h1>
          <div className="flex max-w-[42ch] flex-col gap-3 text-[1.05rem] leading-7 text-ink-soft">
            <p>
              Insumo is a directory of report types. You pick one, see the
              exact context it needs, feed that context, and generate the
              report.
            </p>
            <p>
              It is not a planner and not a catch-all workspace. Each report
              type names what it produces and what you must bring to it.
            </p>
          </div>
        </section>

        <div className="animate-rise-delay-1">
          <WaitlistForm />
        </div>

        <section
          className="animate-rise-delay-2 flex flex-col gap-5"
          aria-labelledby="directory"
        >
          <div className="flex items-baseline justify-between gap-4 border-b border-rule pb-3">
            <h2
              id="directory"
              className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted"
            >
              Directory
            </h2>
            <span className="font-mono text-[11px] tracking-[0.02em] text-ink-faint">
              {reportTypes.length} type
              {reportTypes.length === 1 ? "" : "s"}
            </span>
          </div>

          <ul className="flex flex-col">
            {reportTypes.map((report) => (
              <li key={report.slug}>
                <Link
                  href={`/reports/${report.slug}`}
                  className="group grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 border-b border-rule py-5 transition-colors duration-200 hover:border-rule-strong"
                >
                  <span className="text-[1.05rem] font-semibold tracking-[-0.02em] text-ink transition-colors duration-200 group-hover:text-accent">
                    {report.name}
                  </span>
                  <span className="self-center font-mono text-[11px] tracking-[0.02em] text-ink-faint transition-colors duration-200 group-hover:text-ink-muted">
                    {report.slug}
                  </span>
                  <p className="col-span-2 max-w-[44ch] text-[0.95rem] leading-6 text-ink-soft">
                    {report.summary}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </SiteShell>
  );
}
