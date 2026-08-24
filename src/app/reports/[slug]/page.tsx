import Link from "next/link";
import { notFound } from "next/navigation";
import { generateLatestWeeklyTrainingLoad } from "./actions";
import { getLatestWeeklyTrainingLoadFeed } from "@/lib/feeds";
import { getReportType, reportTypes } from "@/lib/reports";

type ReportPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return reportTypes.map((report) => ({ slug: report.slug }));
}

export async function generateMetadata({ params }: ReportPageProps) {
  const { slug } = await params;
  const report = getReportType(slug);

  if (!report) {
    return { title: "Report not found · Insumo" };
  }

  return {
    title: `${report.name} · Insumo`,
    description: report.summary,
  };
}

export default async function ReportPage({ params }: ReportPageProps) {
  const { slug } = await params;
  const report = getReportType(slug);

  if (!report) {
    notFound();
  }

  const canGenerate = slug === "weekly-training-load";
  const latestFeed = canGenerate ? getLatestWeeklyTrainingLoadFeed() : null;

  return (
    <div className="flex flex-1 flex-col bg-zinc-50 font-sans text-zinc-950 dark:bg-black dark:text-zinc-50">
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-10 px-6 py-16 sm:py-24">
        <div className="flex flex-col gap-3">
          <Link
            href="/"
            className="w-fit font-mono text-sm text-zinc-500 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50"
          >
            ← Insumo
          </Link>
          <p className="font-mono text-xs text-zinc-400">{report.slug}</p>
          <h1 className="text-3xl font-semibold tracking-tight">
            {report.name}
          </h1>
          <p className="text-base leading-7 text-zinc-600 dark:text-zinc-400">
            {report.summary}
          </p>
        </div>

        <section className="flex flex-col gap-4" aria-labelledby="context">
          <h2
            id="context"
            className="text-sm font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
          >
            Required context
          </h2>
          <p className="text-sm leading-6 text-zinc-600 dark:text-zinc-400">
            Feed exactly this before generating. Generation reads a frozen feed
            that matches these fields — no freeform dump.
          </p>
          <ul className="divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {report.context.map((field) => (
              <li key={field.id} className="flex flex-col gap-1 py-4">
                <span className="font-medium">{field.label}</span>
                <span className="text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                  {field.description}
                </span>
                <span className="font-mono text-xs text-zinc-400">
                  {field.id}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {canGenerate && latestFeed ? (
          <section className="flex flex-col gap-3" aria-labelledby="generate">
            <h2
              id="generate"
              className="text-sm font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
            >
              Generate
            </h2>
            <p className="text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              First feed frozen for{" "}
              <span className="font-mono text-zinc-700 dark:text-zinc-300">
                {latestFeed.weekRange.label}
              </span>
              . Deterministic — no model call.
            </p>
            <form action={generateLatestWeeklyTrainingLoad}>
              <button
                type="submit"
                className="border border-zinc-950 bg-zinc-950 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:border-zinc-50 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                Generate report
              </button>
            </form>
          </section>
        ) : (
          <p className="rounded-md border border-dashed border-zinc-300 px-4 py-3 text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
            Generate is not wired for this report type yet.
          </p>
        )}
      </main>
    </div>
  );
}
