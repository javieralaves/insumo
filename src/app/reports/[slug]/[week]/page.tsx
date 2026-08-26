import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/site-shell";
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
    <SiteShell backHref={`/reports/${slug}`} backLabel={reportType.name}>
      <article className="flex flex-col gap-12">
        <header className="animate-rise flex flex-col gap-3">
          <p className="font-mono text-[11px] tracking-[0.04em] text-ink-faint">
            {report.slug}/{report.weekStart}
          </p>
          <h1 className="max-w-[20ch] text-[1.75rem] font-semibold leading-[1.15] tracking-[-0.03em] text-ink sm:text-[2rem]">
            {report.title}
          </h1>
          <p className="text-[1.05rem] leading-7 text-ink-soft">
            {report.weekRangeLabel}
          </p>
          <div
            className="rule-draw mt-2 h-px w-14 bg-accent"
            aria-hidden="true"
          />
        </header>

        <div className="animate-rise-delay-1 flex flex-col gap-11">
          {report.sections.map((section, index) => (
            <section
              key={section.id}
              className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-3"
              aria-labelledby={section.id}
            >
              <span
                className="pt-1 font-mono text-[11px] tabular-nums text-ink-faint"
                aria-hidden="true"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="flex flex-col gap-3">
                <h2
                  id={section.id}
                  className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted"
                >
                  {section.heading}
                </h2>
                <div className="flex flex-col gap-3.5">
                  {section.body.split(/\n\n+/).map((paragraph) => (
                    <p
                      key={paragraph}
                      className="text-[1.05rem] leading-[1.7] text-ink-soft"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            </section>
          ))}
        </div>

        <footer className="animate-rise-delay-2 flex flex-col gap-3 border-t border-rule pt-6">
          <p className="font-mono text-[11px] leading-5 tracking-[0.02em] text-ink-faint">
            Generated deterministically from feed{" "}
            <span className="text-ink-muted">
              weekly-training-load-{report.weekStart}
            </span>
            . Context fields: week-range, sessions, planned-vs-actual,
            athlete-notes.
          </p>
          <Link
            href={`/reports/${slug}`}
            className="w-fit font-mono text-[11px] tracking-[0.04em] text-ink-muted transition-colors duration-200 hover:text-accent"
          >
            ← {reportType.name}
          </Link>
        </footer>
      </article>
    </SiteShell>
  );
}
