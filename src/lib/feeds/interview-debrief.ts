/**
 * Sanitized interview-debrief feed shape.
 * Only the four context fields declared by interview-debrief.
 */

export type OverallRecommendation =
  | "strong-hire"
  | "hire"
  | "no-hire"
  | "strong-no-hire";

export type Confidence = "low" | "medium" | "high";

export type CompetencyRating = {
  competency: string;
  rating: number;
  /** Observable fact or quote — not a vibe summary. */
  evidence: string;
};

export type ScorecardEntry = {
  interviewer: string;
  assignedArea: string;
  ratings: CompetencyRating[];
  overallRec: OverallRecommendation;
  confidence: Confidence;
};

export type InterviewDebriefFeed = {
  /** Stable instance id reused as the URL segment (YYYY-MM-DD). */
  instanceId: string;
  roleBar: {
    title: string;
    competencies: string[];
    ratingScale: {
      min: number;
      max: number;
      labels: Record<number, string>;
    };
    hireMeans: string;
  };
  candidateRound: {
    candidate: string;
    date: string;
    stage: string;
  };
  scorecards: ScorecardEntry[];
  gaps: {
    underCoveredCompetencies: string[];
    missingScorecards: string[];
    openQuestions: string[];
    conditionsOnTable: string[];
  };
};
