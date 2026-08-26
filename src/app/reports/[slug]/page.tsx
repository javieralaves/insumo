import Link from "next/link";
import { notFound } from "next/navigation";
import {
  generateLatestInterviewDebrief,
  generateLatestWeeklyTrainingLoad,
} from "./actions";
import { SiteShell } from "@/components/site-shell";
import {
  getLatestInterviewDebriefFeed,
  getLatestWeeklyTrainingLoadFeed,
} from "@/lib/feeds";
import { getReportType, reportTypes } from "@/lib/reports";

type ReportPageProps = {
  params: Promise<{ slug: string }>;
};

type GenerateConfig = {
  feedLabel: string;
  action: () => Promise<void>;
};

function getGenerateConfig(slug: string): GenerateConfig | null {
  if (slug === "weekly-training-load") {
    const feed = getLatestWeeklyTrainingLoadFeed();
    return {
      feedLabel: feed.weekRange.label,
      action: generateLatestWeeklyTrainingLoad,
    };
  }
  if (slug === "interview-debrief") {
    const feed = getLatestInterviewDebriefFeed();
    return {
      feedLabel: `${feed.candidateRound.candidate} · ${feed.candidateRound.date} · ${feed.candidateRound.stage}`,
      action: generateLatestInterviewDebrief,
    };
  }
  return null;
}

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

  const generate = getGenerateConfig(slug);

  return (
    <SiteShell backHref="/" backLabel="Directory">
      <div className="flex flex-col gap-12">
        <header className="animate-rise flex flex-col gap-3">
          <p className="font-mono text-[11px] tracking-[0.04em] text-ink-faint">
            {report.slug}
          </p>
          <h1 className="text-[1.75rem] font-semibold leading-[1.15] tracking-[-0.03em] text-ink sm:text-[2rem]">
            {report.name}
          </h1>
          <p className="max-w-[44ch] text-[1.05rem] leading-7 text-ink-soft">
            {report.summary}
          </p>
        </header>

        <section
          className="animate-rise-delay-1 flex flex-col gap-5"
          aria-labelledby="context"
        >
          <div className="flex flex-col gap-2 border-b border-rule pb-4">
            <h2
              id="context"
              className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted"
            >
              Required context
            </h2>
            <p className="max-w-[46ch] text-[0.95rem] leading-6 text-ink-soft">
              Feed exactly this before generating. Generation reads a frozen
              feed that matches these fields — no freeform dump.
            </p>
          </div>

          <ol className="flex flex-col">
            {report.context.map((field, index) => (
              <li
                key={field.id}
                className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 border-b border-rule py-5"
              >
                <span
                  className="row-span-3 pt-0.5 font-mono text-[11px] tabular-nums text-ink-faint"
                  aria-hidden="true"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <span className="text-[1.05rem] font-semibold tracking-[-0.02em] text-ink">
                    {field.label}
                  </span>
                  <span className="font-mono text-[11px] tracking-[0.02em] text-ink-faint">
                    {field.id}
                  </span>
                </div>
                <p className="col-start-2 max-w-[42ch] text-[0.95rem] leading-6 text-ink-soft">
                  <span className="text-ink-muted">Why it matters — </span>
                  {field.description}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {generate ? (
          <section
            className="animate-rise-delay-2 flex flex-col gap-4"
            aria-labelledby="generate"
          >
            <div className="flex flex-col gap-2">
              <h2
                id="generate"
                className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted"
              >
                Generate
              </h2>
              <p className="max-w-[44ch] text-[0.95rem] leading-6 text-ink-soft">
                First feed frozen for{" "}
                <span className="font-mono text-[0.85em] text-ink-soft">
                  {generate.feedLabel}
                </span>
                . Deterministic — no model call.
              </p>
            </div>
            <form action={generate.action}>
              <button
                type="submit"
                className="bg-accent px-5 py-2.5 text-[0.95rem] font-semibold tracking-[-0.01em] text-paper-raised transition-colors duration-200 hover:bg-accent-hover"
              >
                Generate report
              </button>
            </form>
          </section>
        ) : (
          <p className="animate-rise-delay-2 border border-dashed border-rule px-4 py-3 text-sm text-ink-muted">
            Generate is not wired for this report type yet.
          </p>
        )}

        <p className="animate-rise-delay-3 font-mono text-[11px] tracking-[0.02em] text-ink-faint">
          <Link href="/" className="transition-colors hover:text-accent">
            ← All report types
          </Link>
        </p>
      </div>
    </SiteShell>
  );
}
