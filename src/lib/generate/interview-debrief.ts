import type {
  Confidence,
  InterviewDebriefFeed,
  OverallRecommendation,
} from "@/lib/feeds/interview-debrief";
import type { ReportSection } from "@/lib/generate/weekly-training-load";

export type InterviewDebriefReport = {
  slug: "interview-debrief";
  instanceId: string;
  title: string;
  subtitle: string;
  sections: ReportSection[];
  contextFieldIds: string[];
};

type CompetencySignal = {
  competency: string;
  ratings: Array<{
    interviewer: string;
    rating: number;
    evidenceHint: "tradeoff-miss" | "concrete-win" | "neutral";
  }>;
  spread: number;
  mean: number;
  agrees: boolean;
  splits: boolean;
  coverageCount: number;
};

type RecSignal = {
  interviewer: string;
  assignedArea: string;
  overallRec: OverallRecommendation;
  confidence: Confidence;
  lean: "advance" | "decline";
};

type DebriefSignals = {
  roleTitle: string;
  candidate: string;
  dateLabel: string;
  stage: string;
  recs: RecSignal[];
  hireCount: number;
  noHireCount: number;
  competencies: CompetencySignal[];
  agreeCompetencies: CompetencySignal[];
  splitCompetencies: CompetencySignal[];
  underCovered: string[];
  missingScorecards: string[];
  openQuestions: string[];
  conditionsOnTable: string[];
  craftTradeoffMiss: boolean;
  decision: "hire" | "no-hire" | "hold";
  holdCondition: string | null;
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

function formatDateLabel(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const month = MONTHS[(m ?? 1) - 1];
  return `${d} ${month} ${y}`;
}

function recLabel(rec: OverallRecommendation): string {
  switch (rec) {
    case "strong-hire":
      return "strong hire";
    case "hire":
      return "hire";
    case "no-hire":
      return "no-hire";
    case "strong-no-hire":
      return "strong no-hire";
  }
}

function leanOf(rec: OverallRecommendation): "advance" | "decline" {
  return rec === "strong-hire" || rec === "hire" ? "advance" : "decline";
}

function evidenceHint(
  evidence: string,
): "tradeoff-miss" | "concrete-win" | "neutral" {
  if (
    /did not name|until prompted|tradeoff miss|blocked? the primary|latency|accessibility impact/i.test(
      evidence,
    )
  ) {
    return "tradeoff-miss";
  }
  if (
    /produced|mapped|named|correctly|summarized|walked the panel|sketched/i.test(
      evidence,
    )
  ) {
    return "concrete-win";
  }
  return "neutral";
}

function paragraph(...parts: Array<string | null | undefined | false>): string {
  return parts.filter(Boolean).join(" ");
}

function extractSignals(feed: InterviewDebriefFeed): DebriefSignals {
  const { roleBar, candidateRound, scorecards, gaps } = feed;
  const scaleMax = roleBar.ratingScale.max;
  const meetBar = Math.ceil(scaleMax * 0.75); // 3 on a 1–4 scale

  const recs: RecSignal[] = scorecards.map((card) => ({
    interviewer: card.interviewer,
    assignedArea: card.assignedArea,
    overallRec: card.overallRec,
    confidence: card.confidence,
    lean: leanOf(card.overallRec),
  }));

  const hireCount = recs.filter((r) => r.lean === "advance").length;
  const noHireCount = recs.filter((r) => r.lean === "decline").length;

  const competencies: CompetencySignal[] = roleBar.competencies.map(
    (competency) => {
      const ratings: CompetencySignal["ratings"] = [];
      for (const card of scorecards) {
        const hit = card.ratings.find((r) => r.competency === competency);
        if (!hit) continue;
        ratings.push({
          interviewer: card.interviewer,
          rating: hit.rating,
          evidenceHint: evidenceHint(hit.evidence),
        });
      }
      const values = ratings.map((r) => r.rating);
      const mean =
        values.length === 0
          ? 0
          : values.reduce((a, b) => a + b, 0) / values.length;
      const spread =
        values.length === 0 ? 0 : Math.max(...values) - Math.min(...values);
      const agrees =
        values.length >= 2 &&
        spread <= 1 &&
        values.every((v) => v >= meetBar - 1);
      const splits = values.length >= 2 && spread >= 2;

      return {
        competency,
        ratings,
        spread,
        mean,
        agrees: agrees && !splits,
        splits,
        coverageCount: ratings.length,
      };
    },
  );

  const craftTradeoffMiss = competencies.some(
    (c) =>
      c.competency === "Craft" &&
      c.ratings.some((r) => r.evidenceHint === "tradeoff-miss"),
  );

  const underCovered = gaps.underCoveredCompetencies;
  const agreeCompetencies = competencies.filter((c) => c.agrees);
  const splitCompetencies = competencies.filter((c) => c.splits);

  // Decision: never average recs. Split panel + unrebutted craft miss → hold.
  let decision: DebriefSignals["decision"];
  let holdCondition: string | null = null;

  if (hireCount > 0 && noHireCount > 0) {
    decision = "hold";
    if (craftTradeoffMiss && underCovered.length > 0) {
      holdCondition =
        gaps.conditionsOnTable[0] ??
        "Run a focused craft follow-up on the contested tradeoff, and get a second read on the under-covered competency, before deciding.";
    } else if (craftTradeoffMiss) {
      holdCondition =
        gaps.conditionsOnTable[0] ??
        "Resolve the craft disagreement with a focused follow-up before deciding.";
    } else if (underCovered.length > 0) {
      holdCondition = `Cover ${underCovered.join(", ")} with a second interviewer before deciding.`;
    } else {
      holdCondition =
        gaps.conditionsOnTable[0] ??
        "Reconcile the split recommendations with one targeted follow-up before deciding.";
    }
  } else if (noHireCount > 0 && hireCount === 0) {
    decision = "no-hire";
  } else if (
    hireCount > 0 &&
    noHireCount === 0 &&
    underCovered.length === 0 &&
    !craftTradeoffMiss
  ) {
    decision = "hire";
  } else if (hireCount > 0 && noHireCount === 0) {
    decision = "hold";
    holdCondition =
      underCovered.length > 0
        ? `Panel leans hire, but ${underCovered.join(", ")} still lacks two-interviewer coverage — close that gap before offer.`
        : (gaps.conditionsOnTable[0] ??
          "Close remaining open questions before offer.");
  } else {
    decision = "hold";
    holdCondition = "Not enough independent recommendations to decide.";
  }

  return {
    roleTitle: roleBar.title,
    candidate: candidateRound.candidate,
    dateLabel: formatDateLabel(candidateRound.date),
    stage: candidateRound.stage,
    recs,
    hireCount,
    noHireCount,
    competencies,
    agreeCompetencies,
    splitCompetencies,
    underCovered,
    missingScorecards: gaps.missingScorecards,
    openQuestions: gaps.openQuestions,
    conditionsOnTable: gaps.conditionsOnTable,
    craftTradeoffMiss,
    decision,
    holdCondition,
  };
}

function buildRecommendations(signals: DebriefSignals): string {
  const lines: string[] = [];

  lines.push(
    paragraph(
      `${signals.candidate} · ${signals.roleTitle} · ${signals.stage} on ${signals.dateLabel}.`,
      `${signals.recs.length} independent recommendations on file — listed, not averaged.`,
    ),
  );

  for (const rec of signals.recs) {
    lines.push(
      `${rec.interviewer} (${rec.assignedArea}): ${recLabel(rec.overallRec)}, ${rec.confidence} confidence.`,
    );
  }

  if (signals.hireCount > 0 && signals.noHireCount > 0) {
    lines.push(
      paragraph(
        `The panel is split: ${signals.hireCount} hire, ${signals.noHireCount} no-hire.`,
        "That split is the signal — do not flatten it into a mean score.",
      ),
    );
  } else if (signals.hireCount > 0) {
    lines.push("Every filed recommendation leans hire.");
  } else {
    lines.push("Every filed recommendation leans no-hire.");
  }

  return lines.join("\n\n");
}

function buildAgreement(signals: DebriefSignals): string {
  const lines: string[] = [];

  if (signals.agreeCompetencies.length > 0) {
    const names = signals.agreeCompetencies.map((c) => c.competency).join(", ");
    lines.push(
      paragraph(
        `Agreement holds on ${names}.`,
        "Those reads sit near the same band across interviewers — treat them as settled panel signal.",
      ),
    );
  } else {
    lines.push(
      "No competency shows clear multi-interviewer agreement near the same band.",
    );
  }

  for (const split of signals.splitCompetencies) {
    const band = split.ratings
      .map((r) => `${r.interviewer} at ${r.rating}`)
      .join("; ");
    const miss = split.ratings.find((r) => r.evidenceHint === "tradeoff-miss");
    lines.push(
      paragraph(
        `Split on ${split.competency}: ${band} (spread ${split.spread}).`,
        miss
          ? `${miss.interviewer} flagged a concrete tradeoff miss — that is evidence to understand, not a score to average away.`
          : "Name the disagreement in debrief; do not average the ratings.",
      ),
    );
  }

  if (signals.splitCompetencies.length === 0) {
    lines.push("No competency shows a rating spread wide enough to call a split.");
  }

  return lines.join("\n\n");
}

function buildMissingVsNegative(signals: DebriefSignals): string {
  const lines: string[] = [];

  if (signals.underCovered.length > 0) {
    lines.push(
      paragraph(
        `${signals.underCovered.join(", ")} ${signals.underCovered.length === 1 ? "was" : "were"} not covered by at least two interviewers.`,
        "That is missing evidence — not a fail.",
      ),
    );
  } else {
    lines.push(
      "Every bar competency has at least two interviewer reads. Coverage is intact.",
    );
  }

  if (signals.missingScorecards.length > 0) {
    lines.push(
      paragraph(
        `Missing scorecards: ${signals.missingScorecards.join(", ")}.`,
        "Do not invent ratings for empty seats.",
      ),
    );
  }

  const thin = signals.competencies.filter(
    (c) => c.coverageCount === 1 && !signals.underCovered.includes(c.competency),
  );
  if (thin.length > 0) {
    lines.push(
      paragraph(
        `Single-read only (already noted as under-covered elsewhere or edge): ${thin.map((c) => c.competency).join(", ")}.`,
      ),
    );
  }

  // Negative signal that is real (below-bar with evidence), distinct from gaps
  const negatives = signals.competencies.flatMap((c) =>
    c.ratings
      .filter((r) => r.rating <= 2 || r.evidenceHint === "tradeoff-miss")
      .map((r) => ({ competency: c.competency, ...r })),
  );
  if (negatives.length > 0) {
    const named = negatives
      .map((n) => `${n.competency} (${n.interviewer})`)
      .join("; ");
    lines.push(
      paragraph(
        `Negative signal on file: ${named}.`,
        "Those are filed below-bar or contested reads — distinct from competencies nobody tested.",
      ),
    );
  }

  if (signals.openQuestions.length > 0) {
    lines.push(
      paragraph(
        `Open questions still on the table: ${signals.openQuestions.join(" ")}`,
      ),
    );
  }

  return lines.join("\n\n");
}

function buildDecision(signals: DebriefSignals): string {
  const lines: string[] = [];

  if (signals.decision === "hire") {
    lines.push(
      paragraph(
        "Decision the evidence supports: hire.",
        "Independent recommendations align advance, coverage is intact, and no unrebutted below-bar core signal remains.",
      ),
    );
  } else if (signals.decision === "no-hire") {
    lines.push(
      paragraph(
        "Decision the evidence supports: no-hire.",
        "Independent recommendations lean decline without a competing hire case strong enough to reopen.",
      ),
    );
  } else {
    lines.push(
      paragraph(
        "Decision the evidence supports: hold.",
        signals.hireCount > 0 && signals.noHireCount > 0
          ? "Hire and no-hire sit on the table together; averaging them would hide the disagreement."
          : "The file is not complete enough for a clean hire or no-hire call.",
      ),
    );
    if (signals.holdCondition) {
      lines.push(`Condition / follow-up: ${signals.holdCondition}`);
    }
  }

  return lines.join("\n\n");
}

/**
 * Deterministic interview-debrief report from a frozen feed.
 * Derives conclusions from the four context fields — does not reprint them.
 */
export function generateInterviewDebriefReport(
  feed: InterviewDebriefFeed,
): InterviewDebriefReport {
  const signals = extractSignals(feed);

  return {
    slug: "interview-debrief",
    instanceId: feed.instanceId,
    title: "Interview debrief",
    subtitle: `${signals.candidate} · ${signals.roleTitle} · ${signals.dateLabel}`,
    contextFieldIds: [
      "role-bar",
      "candidate-round",
      "scorecards",
      "gaps",
    ],
    sections: [
      {
        id: "recommendations",
        heading: "Independent recommendations",
        body: buildRecommendations(signals),
      },
      {
        id: "agreement",
        heading: "Agreement and splits",
        body: buildAgreement(signals),
      },
      {
        id: "missing-vs-negative",
        heading: "Missing vs negative",
        body: buildMissingVsNegative(signals),
      },
      {
        id: "decision",
        heading: "Decision the evidence supports",
        body: buildDecision(signals),
      },
    ],
  };
}
