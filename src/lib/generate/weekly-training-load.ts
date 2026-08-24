import type { WeeklyTrainingLoadFeed } from "@/lib/feeds/weekly-training-load";

export type ReportSection = {
  id: string;
  heading: string;
  body: string;
};

export type WeeklyTrainingLoadReport = {
  slug: "weekly-training-load";
  weekStart: string;
  title: string;
  weekRangeLabel: string;
  sections: ReportSection[];
};

function countByStatus(feed: WeeklyTrainingLoadFeed) {
  let sessions = 0;
  let rest = 0;
  let none = 0;

  for (const entry of feed.sessions) {
    if (entry.status === "session") sessions += 1;
    else if (entry.status === "rest") rest += 1;
    else none += 1;
  }

  return { sessions, rest, none };
}

/**
 * Deterministic weekly-training-load report from a frozen feed.
 * No LLM. Uses all four declared context fields:
 * week-range, sessions, planned-vs-actual, athlete-notes.
 */
export function generateWeeklyTrainingLoadReport(
  feed: WeeklyTrainingLoadFeed,
): WeeklyTrainingLoadReport {
  const counts = countByStatus(feed);
  const trained = feed.sessions.filter((entry) => entry.status === "session");
  const trainedLabels = trained.map((entry) => entry.dayLabel).join(", ");

  const asked = [
    `Week ${feed.weekRange.label}.`,
    feed.plannedVsActual.plan,
  ].join("\n\n");

  const sessionDetail = trained
    .map((entry) => `${entry.dayLabel}: ${entry.summary}`)
    .join("\n");

  const emptyDays = feed.sessions
    .filter((entry) => entry.status !== "session")
    .map((entry) => `${entry.dayLabel} (${entry.status}): ${entry.summary}`)
    .join("\n");

  const landed = [
    `${counts.sessions} training day${counts.sessions === 1 ? "" : "s"}${trainedLabels ? ` — ${trainedLabels}` : ""}; ${counts.rest} planned rest; ${counts.none} no-session.`,
    feed.plannedVsActual.actual,
    "Sessions that happened:",
    sessionDetail || "None.",
    "Rest and empty days:",
    emptyDays || "None.",
  ].join("\n\n");

  const sleepNotes = feed.athleteNotes.filter((note) =>
    /sleep|fragile|heat|light|home environment/i.test(note),
  );
  const presenceNotes = feed.athleteNotes.filter((note) =>
    /presence|skip was correct|friends|travel prep/i.test(note),
  );

  const recovery = [
    ...sleepNotes,
    ...presenceNotes.filter((note) => !sleepNotes.includes(note)),
  ].join("\n\n");

  const nextWeekNotes = feed.athleteNotes.filter((note) =>
    /next-week|until back|do not prescribe|travel\/unplug/i.test(note),
  );
  const thinSleepCue = /sleep into monday|5:45a travel|thin/i.test(
    feed.plannedVsActual.actual,
  )
    ? "Sleep into the Monday 5:45a travel is already thin — locksmith night, not a late party. Do not stack a normal training prescription on top of that."
    : null;

  const carry = [
    ...nextWeekNotes,
    thinSleepCue,
    "Until you are back: keep movement optional and short if it helps the body settle; the week’s job is recovery and travel, not catching up Madrid load.",
  ]
    .filter(Boolean)
    .join("\n\n");

  return {
    slug: "weekly-training-load",
    weekStart: feed.weekStart,
    title: "Weekly training load",
    weekRangeLabel: feed.weekRange.label,
    sections: [
      {
        id: "asked",
        heading: "What was asked of the body",
        body: asked,
      },
      {
        id: "landed",
        heading: "What landed",
        body: landed,
      },
      {
        id: "recovery",
        heading: "Sleep and recovery constraint",
        body: recovery || feed.athleteNotes.join("\n\n"),
      },
      {
        id: "carry",
        heading: "Carry into next week",
        body: carry,
      },
    ],
  };
}
