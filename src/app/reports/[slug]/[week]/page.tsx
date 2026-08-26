import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/site-shell";
import {
  getInterviewDebriefFeed,
  getWeeklyTrainingLoadFeed,
  listInterviewDebriefFeeds,
  listWeeklyTrainingLoadFeeds,
} from "@/lib/feeds";
import { generateInterviewDebriefReport } from "@/lib/generate/interview-debrief";
import {
  generateWeeklyTrainingLoadReport,
  type ReportSection,
} from "@/lib/generate/weekly-training-load";
import { getReportType } from "@/lib/reports";

type WeekReportPageProps = {
  params: Promise<{ slug: string; week: string }>;
};

type RenderedReport = {
  pathLabel: string;
  title: string;
  subtitle: string;
  sections: ReportSection[];
  feedLabel: string;
  contextFieldIds: string[];
};

function resolveReport(
  slug: string,
  instanceId: string,
): RenderedReport | null {
  if (slug === "weekly-training-load") {
    const feed = getWeeklyTrainingLoadFeed(instanceId);
    if (!feed) return null;
    const report = generateWeeklyTrainingLoadReport(feed);
    return {
      pathLabel: `${report.slug}/${report.weekStart}`,
      title: report.title,
      subtitle: report.weekRangeLabel,
      sections: report.sections,
      feedLabel: `weekly-training-load-${report.weekStart}`,
      contextFieldIds: [
        "week-range",
        "sessions",
        "planned-vs-actual",
        "athlete-notes",
      ],
    };
  }

  if (slug === "interview-debrief") {
    const feed = getInterviewDebriefFeed(instanceId);
    if (!feed) return null;
    const report = generateInterviewDebriefReport(feed);
    return {
      pathLabel: `${report.slug}/${report.instanceId}`,
      title: report.title,
      subtitle: report.subtitle,
      sections: report.sections,
      feedLabel: `interview-debrief-${report.instanceId}`,
      contextFieldIds: report.contextFieldIds,
    };
  }

  return null;
}

export function generateStaticParams() {
  return [
    ...listWeeklyTrainingLoadFeeds().map((feed) => ({
      slug: "weekly-training-load",
      week: feed.weekStart,
    })),
    ...listInterviewDebriefFeeds().map((feed) => ({
      slug: "interview-debrief",
      week: feed.instanceId,
    })),
  ];
}

export async function generateMetadata({ params }: WeekReportPageProps) {
  const { slug, week } = await params;
  const reportType = getReportType(slug);
  const report = reportType ? resolveReport(slug, week) : null;

  if (!reportType || !report) {
    return { title: "Report not found · Insumo" };
  }

  return {
    title: `${reportType.name} · ${week} · Insumo`,
    description: reportType.summary,
  };
}

export default async function WeekReportPage({ params }: WeekReportPageProps) {
  const { slug, week } = await params;
  const reportType = getReportType(slug);
  const report = reportType ? resolveReport(slug, week) : null;

  if (!reportType || !report) {
    notFound();
  }

  return (
    <SiteShell backHref={`/reports/${slug}`} backLabel={reportType.name}>
      <article className="flex flex-col gap-12">
        <header className="animate-rise flex flex-col gap-3">
          <p className="font-mono text-[11px] tracking-[0.04em] text-ink-faint">
            {report.pathLabel}
          </p>
          <h1 className="max-w-[20ch] text-[1.75rem] font-semibold leading-[1.15] tracking-[-0.03em] text-ink sm:text-[2rem]">
            {report.title}
          </h1>
          <p className="text-[1.05rem] leading-7 text-ink-soft">
            {report.subtitle}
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
            <span className="text-ink-muted">{report.feedLabel}</span>. Context
            fields: {report.contextFieldIds.join(", ")}.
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
