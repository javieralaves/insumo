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
  {
    slug: "interview-debrief",
    name: "Interview debrief",
    summary:
      "A hiring debrief from independent scorecards: where the panel agrees, where it splits, and what the evidence supports.",
    context: [
      {
        id: "role-bar",
        label: "Role bar",
        description:
          "Role title, 4–6 competencies, the rating scale, and what “hire” means for this role. Without a written bar, scores are vibes.",
      },
      {
        id: "candidate-round",
        label: "Candidate and round",
        description:
          "Candidate, date, stage/round. So the report is about one loop, not a career.",
      },
      {
        id: "scorecards",
        label: "Scorecards",
        description:
          "Independent interviewer submissions, filed before the debrief. Each: interviewer, assigned area, rating per competency, one evidence note per rating (observable fact or quote, not “seemed strong”), overall rec (strong hire / hire / no-hire / strong no-hire), confidence. Independent recs are the point of paid ATS debriefs.",
      },
      {
        id: "gaps",
        label: "Coverage gaps",
        description:
          "Competencies not covered by at least two interviewers, missing scorecards, open questions, conditions already on the table. Paid debriefs treat missing evidence as missing, not as a fail.",
      },
    ],
  },
];

export function getReportType(slug: string): ReportType | undefined {
  return reportTypes.find((report) => report.slug === slug);
}
