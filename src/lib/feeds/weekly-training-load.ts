/**
 * Sanitized training-load feed shape.
 * Only the four context fields declared by weekly-training-load.
 */
export type TrainingSessionEntry = {
  date: string; // YYYY-MM-DD
  dayLabel: string; // e.g. "Mon 17"
  status: "session" | "rest" | "none";
  summary: string;
};

export type WeeklyTrainingLoadFeed = {
  weekStart: string; // YYYY-MM-DD (Monday)
  weekRange: {
    start: string;
    end: string;
    label: string;
  };
  sessions: TrainingSessionEntry[];
  plannedVsActual: {
    plan: string;
    actual: string;
  };
  athleteNotes: string[];
};
