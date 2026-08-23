import Link from "next/link";
import { WaitlistForm } from "@/components/waitlist-form";
import { reportTypes } from "@/lib/reports";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-zinc-50 font-sans text-zinc-950 dark:bg-black dark:text-zinc-50">
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-12 px-6 py-16 sm:py-24">
        <header className="flex flex-col gap-4">
          <p className="font-mono text-sm tracking-wide text-zinc-500 dark:text-zinc-400">
            Insumo
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Named report types, exact context in, report out.
          </h1>
          <div className="flex flex-col gap-3 text-base leading-7 text-zinc-600 dark:text-zinc-400">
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
        </header>

        <WaitlistForm />

        <section className="flex flex-col gap-4" aria-labelledby="directory">
          <div className="flex items-baseline justify-between gap-4">
            <h2
              id="directory"
              className="text-sm font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
            >
              Directory
            </h2>
            <span className="font-mono text-xs text-zinc-400">
              {reportTypes.length} type
              {reportTypes.length === 1 ? "" : "s"}
            </span>
          </div>

          <ul className="divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {reportTypes.map((report) => (
              <li key={report.slug}>
                <Link
                  href={`/reports/${report.slug}`}
                  className="group flex flex-col gap-1 py-5 transition-colors hover:bg-zinc-100/80 dark:hover:bg-zinc-900/50"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-medium text-zinc-950 group-hover:underline dark:text-zinc-50">
                      {report.name}
                    </span>
                    <span className="font-mono text-xs text-zinc-400">
                      {report.slug}
                    </span>
                  </div>
                  <p className="text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                    {report.summary}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
