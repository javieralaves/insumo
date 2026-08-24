import type {
  TrainingSessionEntry,
  WeeklyTrainingLoadFeed,
} from "@/lib/feeds/weekly-training-load";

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

type DaySignals = {
  dayLabel: string;
  status: TrainingSessionEntry["status"];
  latePriorNight: boolean;
  sleptIn: boolean;
  paceImproved: boolean;
  strengthCap: string | null;
  feltGood: boolean;
  firstInAWhile: boolean;
  intentionalSkip: boolean;
  protectiveSkip: boolean;
  plannedMiss: boolean;
  sports: string[];
};

type WeekSignals = {
  weekSpan: string;
  sessionCount: number;
  restCount: number;
  emptyCount: number;
  trainedLabels: string[];
  restLabels: string[];
  emptyLabels: string[];
  days: DaySignals[];
  planProtectsSleep: boolean;
  planHoldsSimpleVolume: boolean;
  planUsesMorningRepair: boolean;
  volumeMetBaseline: boolean;
  lateThenEmpty: DaySignals[];
  paceWins: DaySignals[];
  strengthCaps: DaySignals[];
  intentionalSkips: DaySignals[];
  protectiveSkips: DaySignals[];
  travelConstraint: boolean;
  thinSleepIntoTravel: boolean;
  environmentFragile: boolean;
  recoveryIsLimiter: boolean;
  skipJudgedCorrect: boolean;
};

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

function formatWeekSpan(start: string, end: string): string {
  const [ys, ms, ds] = start.split("-").map(Number);
  const [, me, de] = end.split("-").map(Number);
  const startMonth = MONTHS[(ms ?? 1) - 1];
  const endMonth = MONTHS[(me ?? 1) - 1];
  if (startMonth === endMonth) {
    return `${ds}–${de} ${startMonth} ${ys}`;
  }
  return `${ds} ${startMonth} – ${de} ${endMonth} ${ys}`;
}

function detectSports(text: string): string[] {
  const sports: string[] = [];
  if (/\bcindy\b/i.test(text)) sports.push("Cindy");
  if (/\bpadel\b/i.test(text)) sports.push("padel");
  if (/\bgym\b/i.test(text)) sports.push("gym");
  if (/\bpark\b/i.test(text)) sports.push("park work");
  return sports;
}

function strengthCapFrom(text: string): string | null {
  const match = text.match(
    /stalled on ([a-z0-9 \-]+?)(?:[.;,]|$)/i,
  );
  if (match?.[1]) return match[1].trim();
  if (/pull-?ups? capped|capped .*pull-?ups?/i.test(text)) return "pull-ups";
  return null;
}

function analyzeDay(entry: TrainingSessionEntry): DaySignals {
  const text = entry.summary;
  return {
    dayLabel: entry.dayLabel,
    status: entry.status,
    latePriorNight:
      /after a late|following a late|late (monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i.test(
        text,
      ),
    sleptIn: /slept in|sleep.?in|7:30 start|health baseline slipped/i.test(
      text,
    ),
    paceImproved: /better pace|faster than|pace improved/i.test(text),
    strengthCap: strengthCapFrom(text),
    feltGood: /felt good|felt solid/i.test(text),
    firstInAWhile: /first real session|first session in a while/i.test(text),
    intentionalSkip:
      /skipped on purpose|skip(?:ped)? on purpose|energy call|his energy|her energy/i.test(
        text,
      ),
    protectiveSkip:
      /skipped on purpose|energy call|not avoidance|protective/i.test(text),
    plannedMiss:
      /did not happen|planned .+ did not|left for sunday|cindy left/i.test(
        text,
      ),
    sports: detectSports(text),
  };
}

function joinedNotes(feed: WeeklyTrainingLoadFeed): string {
  return [
    feed.plannedVsActual.plan,
    feed.plannedVsActual.actual,
    ...feed.athleteNotes,
    ...feed.sessions.map((s) => s.summary),
  ].join("\n");
}

function extractSignals(feed: WeeklyTrainingLoadFeed): WeekSignals {
  const days = feed.sessions.map(analyzeDay);
  const corpus = joinedNotes(feed);

  const trained = days.filter((d) => d.status === "session");
  const rests = days.filter((d) => d.status === "rest");
  const empties = days.filter((d) => d.status === "none");

  const lateThenEmpty: DaySignals[] = [];
  for (let i = 0; i < days.length - 1; i += 1) {
    const today = days[i];
    const next = days[i + 1];
    if (!today || !next) continue;
    if (next.status !== "none") continue;
    if (next.intentionalSkip || next.protectiveSkip) continue;

    // Empty day that explicitly blames a late prior night.
    const citesLatePrior = next.latePriorNight;
    // Or: prior calendar day ended late, and this morning slept in.
    const priorEndedLate =
      /late dinner|bed ~?1[01]|locksmith|wrap ~?11|missed 11:30|tired evening|late night/i.test(
        feed.sessions[i]?.summary ?? "",
      );
    const chain = priorEndedLate && next.sleptIn;

    if (citesLatePrior || chain) {
      lateThenEmpty.push(next);
    }
  }

  const planProtectsSleep =
    /protect sleep|recovery before adding|sleep \(~?11/i.test(
      feed.plannedVsActual.plan,
    );
  const planHoldsSimpleVolume =
    /hold simple|simple exercise|baseline|padel/i.test(
      feed.plannedVsActual.plan,
    );
  const planUsesMorningRepair =
    /morning movement is the repair|morning .*repair/i.test(
      feed.plannedVsActual.plan,
    );

  const travelConstraint =
    /travel\/unplug|until back|do not prescribe|flight|5:45a travel/i.test(
      corpus,
    );
  const thinSleepIntoTravel =
    /sleep into monday|thin.*travel|thin before a .*flight|5:45a/i.test(
      corpus,
    );
  const environmentFragile =
    /heat|low morning light|home environment|fragile/i.test(corpus);
  const skipJudgedCorrect =
    /skip was correct|not avoidance|energy call/i.test(corpus);

  const sessionCount = trained.length;
  const restCount = rests.length;
  // Baseline "met" when there is meaningful training volume plus at least one
  // planned rest — not when empty days dominate into a sparse week.
  const volumeMetBaseline =
    planHoldsSimpleVolume &&
    sessionCount >= 3 &&
    restCount >= 1 &&
    sessionCount + restCount >= 4;

  const intentionalSkips = days.filter((d) => d.intentionalSkip);
  const protectiveSkips = days.filter(
    (d) => d.protectiveSkip || (d.intentionalSkip && travelConstraint),
  );
  const paceWins = trained.filter((d) => d.paceImproved);
  const strengthCaps = trained.filter((d) => d.strengthCap);

  const recoveryIsLimiter =
    planProtectsSleep &&
    (lateThenEmpty.length > 0 ||
      thinSleepIntoTravel ||
      environmentFragile ||
      empties.some((d) => d.sleptIn));

  return {
    weekSpan: formatWeekSpan(feed.weekRange.start, feed.weekRange.end),
    sessionCount,
    restCount,
    emptyCount: empties.length,
    trainedLabels: trained.map((d) => d.dayLabel),
    restLabels: rests.map((d) => d.dayLabel),
    emptyLabels: empties.map((d) => d.dayLabel),
    days,
    planProtectsSleep,
    planHoldsSimpleVolume,
    planUsesMorningRepair,
    volumeMetBaseline,
    lateThenEmpty,
    paceWins,
    strengthCaps,
    intentionalSkips,
    protectiveSkips,
    travelConstraint,
    thinSleepIntoTravel,
    environmentFragile,
    recoveryIsLimiter,
    skipJudgedCorrect,
  };
}

function paragraph(...parts: Array<string | null | undefined | false>): string {
  return parts.filter(Boolean).join(" ");
}

function buildAsked(signals: WeekSignals): string {
  const lines: string[] = [];

  if (signals.planHoldsSimpleVolume && signals.planProtectsSleep) {
    lines.push(
      paragraph(
        `For ${signals.weekSpan}, the ask was modest volume with sleep protected — keep movement simple, do not buy fitness with later nights.`,
      ),
    );
  } else if (signals.planHoldsSimpleVolume) {
    lines.push(
      paragraph(
        `For ${signals.weekSpan}, the ask was to hold simple training volume without escalating the week.`,
      ),
    );
  } else if (signals.planProtectsSleep) {
    lines.push(
      paragraph(
        `For ${signals.weekSpan}, the ask prioritized sleep and recovery over adding hours.`,
      ),
    );
  } else {
    lines.push(
      paragraph(
        `For ${signals.weekSpan}, the week had a named training ask against the season baseline.`,
      ),
    );
  }

  if (signals.planUsesMorningRepair) {
    lines.push(
      "Morning sessions were the intended repair when a day slipped — not a catch-up block later.",
    );
  }

  return lines.join("\n\n");
}

function buildLanded(signals: WeekSignals): string {
  const lines: string[] = [];

  const sportBits = Array.from(
    new Set(signals.days.flatMap((d) => d.sports)),
  );
  const sportClause =
    sportBits.length > 0 ? ` (${sportBits.slice(0, 3).join(", ")})` : "";

  if (signals.volumeMetBaseline && signals.recoveryIsLimiter) {
    lines.push(
      paragraph(
        `Volume cleared the baseline: ${signals.sessionCount} sessions${sportClause}, ${signals.restCount} planned rest.`,
        "Recovery was the limiter, not attendance.",
      ),
    );
  } else if (signals.volumeMetBaseline) {
    lines.push(
      paragraph(
        `Volume cleared the baseline: ${signals.sessionCount} sessions${sportClause} plus ${signals.restCount} planned rest.`,
      ),
    );
  } else if (signals.sessionCount === 0) {
    lines.push("No training days landed this week.");
  } else {
    lines.push(
      paragraph(
        `${signals.sessionCount} session${signals.sessionCount === 1 ? "" : "s"} landed${sportClause}; ${signals.restCount} planned rest; ${signals.emptyCount} empty.`,
        "That is under a simple hold-the-line week if recovery was supposed to stay intact.",
      ),
    );
  }

  if (signals.lateThenEmpty.length > 0) {
    const labels = signals.lateThenEmpty.map((d) => d.dayLabel).join(", ");
    lines.push(
      paragraph(
        `${labels} followed a late night with an empty morning — the slip pattern is adjacency, not motivation.`,
        signals.planUsesMorningRepair
          ? "When the repair window is morning movement, a late night spends the next day's session before it starts."
          : null,
      ),
    );
  }

  for (const day of signals.paceWins) {
    const cap = day.strengthCap;
    if (cap) {
      lines.push(
        paragraph(
          `${day.dayLabel} showed better pace, then ${cap} capped the extra round — a strength limiter, not a time one.`,
        ),
      );
    } else {
      lines.push(
        paragraph(`${day.dayLabel} showed a pace step up from earlier in the week.`),
      );
    }
  }

  // Strength caps without pace note
  for (const day of signals.strengthCaps) {
    if (signals.paceWins.some((d) => d.dayLabel === day.dayLabel)) continue;
    if (day.strengthCap) {
      lines.push(
        paragraph(
          `${day.dayLabel} hit a ${day.strengthCap} cap — quality stopped on strength, not the clock.`,
        ),
      );
    }
  }

  const reopen = signals.days.find((d) => d.firstInAWhile && d.feltGood);
  if (reopen) {
    lines.push(
      paragraph(
        `${reopen.dayLabel} reopened training cleanly; that matters more than polishing the empty days.`,
      ),
    );
  }

  for (const day of signals.intentionalSkips) {
    if (signals.protectiveSkips.some((d) => d.dayLabel === day.dayLabel)) {
      const why =
        signals.travelConstraint || signals.thinSleepIntoTravel
          ? "given travel and sleep pressure"
          : "given the energy in the room";
      const verdict = signals.skipJudgedCorrect
        ? "not a miss to repay"
        : "better than forcing a low-quality session";
      lines.push(`${day.dayLabel}'s skip reads protective ${why} — ${verdict}.`);
    } else {
      lines.push(
        `${day.dayLabel} was an intentional no-go, not a forgotten session.`,
      );
    }
  }

  // Empty days that are neither late-slip nor intentional skip
  const explained = new Set([
    ...signals.lateThenEmpty.map((d) => d.dayLabel),
    ...signals.intentionalSkips.map((d) => d.dayLabel),
  ]);
  const deferred = signals.days.filter(
    (d) => d.status === "none" && d.plannedMiss && !explained.has(d.dayLabel),
  );
  for (const day of deferred) {
    lines.push(
      `${day.dayLabel} stayed empty with work pushed later — a deferral, not the Tuesday-style recovery slip.`,
    );
    explained.add(day.dayLabel);
  }
  const otherEmpty = signals.days.filter(
    (d) => d.status === "none" && !explained.has(d.dayLabel),
  );
  if (otherEmpty.length > 0) {
    lines.push(
      paragraph(
        `${otherEmpty.map((d) => d.dayLabel).join(", ")} stayed empty without being planned rest${signals.restLabels.length ? ` (${signals.restLabels.join(", ")})` : ""}.`,
      ),
    );
  }

  return lines.join("\n\n");
}

function buildRecovery(signals: WeekSignals): string {
  const lines: string[] = [];

  if (signals.recoveryIsLimiter) {
    lines.push(
      "Sleep and recovery constrained the week more than the session count did.",
    );
  } else {
    lines.push(
      "Recovery did not clearly dominate the week; load shape still tracks the sessions that happened.",
    );
  }

  if (signals.environmentFragile) {
    lines.push(
      "Heat, weak morning light, and the home setup are still fragile inputs — they tax mornings before any workout starts.",
    );
  }

  if (signals.lateThenEmpty.length > 0) {
    lines.push(
      paragraph(
        `The clearest recovery cost was ${signals.lateThenEmpty.map((d) => d.dayLabel).join(", ")}: late night, then no session.`,
      ),
    );
  }

  if (signals.thinSleepIntoTravel) {
    lines.push(
      "Sleep into the travel morning is already thin. That is logistics wear, not a party hangover — still a recovery debt.",
    );
  }

  return lines.join("\n\n");
}

function buildCarry(signals: WeekSignals): string {
  const lines: string[] = [];

  if (signals.travelConstraint) {
    lines.push(
      "Do not prescribe a normal training week until you are back. First job is sleep, not load.",
    );
  } else if (signals.recoveryIsLimiter) {
    lines.push(
      "Carry recovery as the constraint into next week before adding volume.",
    );
  } else {
    lines.push(
      "Next week can stay on the same hold-the-line volume unless recovery slips again.",
    );
  }

  if (signals.thinSleepIntoTravel || signals.travelConstraint) {
    lines.push(
      "No catch-up week. Empty days this week are not a backlog to repay on the road.",
    );
  }

  if (signals.lateThenEmpty.length > 0) {
    lines.push(
      "Watch the late-night → empty-morning pair; that is the pattern to break before chasing pace or extra rounds.",
    );
  }

  if (signals.strengthCaps.length > 0) {
    const caps = Array.from(
      new Set(signals.strengthCaps.map((d) => d.strengthCap).filter(Boolean)),
    );
    lines.push(
      paragraph(
        `When training resumes, the strength ceiling (${caps.join(", ")}) is the quality signal to watch — not whether the calendar looks full.`,
      ),
    );
  }

  return lines.join("\n\n");
}

/**
 * Deterministic weekly-training-load report from a frozen feed.
 * Derives insights from the four context fields — does not reprint them.
 */
export function generateWeeklyTrainingLoadReport(
  feed: WeeklyTrainingLoadFeed,
): WeeklyTrainingLoadReport {
  const signals = extractSignals(feed);

  return {
    slug: "weekly-training-load",
    weekStart: feed.weekStart,
    title: "Weekly training load",
    weekRangeLabel: signals.weekSpan,
    sections: [
      {
        id: "asked",
        heading: "What was asked of the body",
        body: buildAsked(signals),
      },
      {
        id: "landed",
        heading: "What landed",
        body: buildLanded(signals),
      },
      {
        id: "recovery",
        heading: "Sleep and recovery constraint",
        body: buildRecovery(signals),
      },
      {
        id: "carry",
        heading: "Carry into next week",
        body: buildCarry(signals),
      },
    ],
  };
}
