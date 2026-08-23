export type ReportContextField = {
  id: string;
  label: string;
  description: string;
};

export type ReportType = {
  slug: string;
  name: string;
  summary: string;
  context: ReportContextField[];
};

/**
 * Named report types in the Insumo directory.
 * Each entry declares the exact context a user must feed before generation.
 */
export const reportTypes: ReportType[] = [
  {
    slug: "weekly-training-load",
    name: "Weekly training load",
    summary:
      "A weekly read on training load: what was asked of the body, how it landed, and what to carry into next week.",
    context: [
      {
        id: "week-range",
        label: "Week range",
        description: "Start and end dates for the week being reported.",
      },
      {
        id: "sessions",
        label: "Completed sessions",
        description:
          "Each session with sport, duration, intensity notes, and RPE if available.",
      },
      {
        id: "planned-vs-actual",
        label: "Planned vs actual",
        description:
          "What was prescribed for the week and what actually happened.",
      },
      {
        id: "athlete-notes",
        label: "Athlete notes",
        description:
          "Sleep, stress, soreness, illness, or other constraints that shape the load picture.",
      },
    ],
  },
];

export function getReportType(slug: string): ReportType | undefined {
  return reportTypes.find((report) => report.slug === slug);
}
