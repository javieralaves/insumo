import type { WeeklyTrainingLoadFeed } from "./weekly-training-load";

/**
 * Frozen first feed for weekly-training-load.
 * Week: Mon 17 Aug 2026 – Sun 23 Aug 2026.
 * Sanitized training-load context only — no vault dump.
 */
export const weeklyTrainingLoadFeed20260817: WeeklyTrainingLoadFeed = {
  weekStart: "2026-08-17",
  weekRange: {
    start: "2026-08-17",
    end: "2026-08-23",
    label: "2026-08-17 to 2026-08-23 (Mon–Sun)",
  },
  sessions: [
    {
      date: "2026-08-17",
      dayLabel: "Mon 17",
      status: "session",
      summary:
        "Park, two Cindy rounds with a partner, ~8:00–9:00. First real session in a while; felt good. No RPE logged.",
    },
    {
      date: "2026-08-18",
      dayLabel: "Tue 18",
      status: "none",
      summary:
        "None. Slept in to ~7:30 after a late Monday. Health baseline slipped.",
    },
    {
      date: "2026-08-19",
      dayLabel: "Wed 19",
      status: "session",
      summary:
        "Park, two Cindy rounds ~8:00–8:40, better pace than Monday; a third round stalled on pull-ups. Barbells brought down for home pull-up work.",
    },
    {
      date: "2026-08-20",
      dayLabel: "Thu 20",
      status: "rest",
      summary: "Rest day, as planned. No session.",
    },
    {
      date: "2026-08-21",
      dayLabel: "Fri 21",
      status: "session",
      summary:
        "Padel, El Quijote (Bellas Vistas), 9:00–10:00, booked, ~20 min walk. Happened.",
    },
    {
      date: "2026-08-22",
      dayLabel: "Sat 22",
      status: "none",
      summary:
        "No dedicated movement (slept in). Cindy left for Sunday.",
    },
    {
      date: "2026-08-23",
      dayLabel: "Sun 23",
      status: "none",
      summary:
        "Gym session with a friend skipped on purpose (his energy). Planned morning Cindy (3 rounds, beat 2) did not happen. Locksmith 7:15p–10p then late dinner; bed ~11:45p.",
    },
  ],
  plannedVsActual: {
    plan: "Season/personal baseline this week: hold simple exercise + padel; protect sleep (~11:30p / 7a) and recovery before adding hours; morning movement is the repair when a day slips.",
    actual:
      "Actual: 3 training days (Cindy Mon, Cindy Wed, padel Fri), 1 planned rest (Thu), 3 no-session days (Tue slip, Sat social, Sun skip). Sunday gym drop was an energy call, not avoidance. Sleep into Monday 5:45a travel is thin (locksmith, not a late party).",
  },
  athleteNotes: [
    "Heat, low morning light, and home environment are the fragile bits this season.",
    "Sleep: Mon missed 11:30 after a tired evening; Tue 7:30 start; Wed wrap ~11:40; Thu/Fri near target; Sat a bit late but close; Sun thin before a 5:45a flight.",
    "Presence week (friends/travel prep) competed with the Sunday gym; the skip was correct.",
    "Next-week constraint: travel/unplug through the following Friday; do not prescribe a normal Madrid training week until back.",
  ],
};
