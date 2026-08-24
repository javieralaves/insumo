import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getWeeklyTrainingLoadFeed,
  listWeeklyTrainingLoadFeeds,
} from "@/lib/feeds";
import { generateWeeklyTrainingLoadReport } from "@/lib/generate/weekly-training-load";
import { getReportType } from "@/lib/reports";

type WeekReportPageProps = {
  params: Promise<{ slug: string; week: string }>;
};

export function generateStaticParams() {
  return listWeeklyTrainingLoadFeeds().map((feed) => ({
    slug: "weekly-training-load",
    week: feed.weekStart,
  }));
}

export async function generateMetadata({ params }: WeekReportPageProps) {
  const { slug, week } = await params;
  const reportType = getReportType(slug);

  if (!reportType || slug !== "weekly-training-load") {
    return { title: "Report not found · Insumo" };
  }

  const feed = getWeeklyTrainingLoadFeed(week);
  if (!feed) {
    return { title: "Report not found · Insumo" };
  }

  return {
    title: `${reportType.name} · ${feed.weekStart} · Insumo`,
    description: reportType.summary,
  };
}

export default async function WeekReportPage({ params }: WeekReportPageProps) {
  const { slug, week } = await params;

  if (slug !== "weekly-training-load") {
    notFound();
  }

  const reportType = getReportType(slug);
  const feed = getWeeklyTrainingLoadFeed(week);

  if (!reportType || !feed) {
    notFound();
  }

  const report = generateWeeklyTrainingLoadReport(feed);

  return (
    <div className="flex flex-1 flex-col bg-zinc-50 font-sans text-zinc-950 dark:bg-black dark:text-zinc-50">
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-10 px-6 py-16 sm:py-24">
        <div className="flex flex-col gap-3">
          <Link
            href={`/reports/${slug}`}
            className="w-fit font-mono text-sm text-zinc-500 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50"
          >
            ← {reportType.name}
          </Link>
          <p className="font-mono text-xs text-zinc-400">
            {report.slug}/{report.weekStart}
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">
            {report.title}
          </h1>
          <p className="text-base leading-7 text-zinc-600 dark:text-zinc-400">
            {report.weekRangeLabel}
          </p>
        </div>

        <div className="flex flex-col gap-10">
          {report.sections.map((section) => (
            <section
              key={section.id}
              className="flex flex-col gap-3"
              aria-labelledby={section.id}
            >
              <h2
                id={section.id}
                className="text-sm font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
              >
                {section.heading}
              </h2>
              <div className="flex flex-col gap-3">
                {section.body.split(/\n\n+/).map((paragraph) => (
                  <p
                    key={paragraph}
                    className="text-base leading-7 text-zinc-700 dark:text-zinc-300"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <p className="border-t border-zinc-200 pt-6 font-mono text-xs text-zinc-400 dark:border-zinc-800">
          Generated deterministically from feed{" "}
          <span className="text-zinc-600 dark:text-zinc-500">
            weekly-training-load-{report.weekStart}
          </span>
          . Context fields: week-range, sessions, planned-vs-actual,
          athlete-notes.
        </p>
      </main>
    </div>
  );
}
