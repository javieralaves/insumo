import type { InterviewDebriefFeed } from "./interview-debrief";

/**
 * Frozen first feed for interview-debrief.
 * Fictional Senior Product Designer onsite loop — 20 Aug 2026.
 * Sanitized hiring context only — no vault dump, no real people.
 */
export const interviewDebriefFeed20260820: InterviewDebriefFeed = {
  instanceId: "2026-08-20",
  roleBar: {
    title: "Senior Product Designer",
    competencies: [
      "Craft",
      "Product sense",
      "Systems thinking",
      "Collaboration",
      "Communication",
    ],
    ratingScale: {
      min: 1,
      max: 4,
      labels: {
        1: "Below bar",
        2: "Mixed / developing",
        3: "Meets bar",
        4: "Above bar",
      },
    },
    hireMeans:
      "Hire means the candidate clears the bar on craft and product sense with at least one other competency at meets-bar, and no unrebutted below-bar signal on a core competency.",
  },
  candidateRound: {
    candidate: "Alex Rivera",
    date: "2026-08-20",
    stage: "Onsite loop",
  },
  scorecards: [
    {
      interviewer: "Mira Okonkwo",
      assignedArea: "Design craft",
      ratings: [
        {
          competency: "Craft",
          rating: 4,
          evidence:
            "In the redesign exercise, produced a working mid-fi flow for checkout recovery in 35 minutes; used spacing and type hierarchy consistently across three screens.",
        },
        {
          competency: "Product sense",
          rating: 3,
          evidence:
            "Named the recovery email as the highest-leverage entry point before touching UI; tied the choice to drop-off data shown in the brief.",
        },
        {
          competency: "Collaboration",
          rating: 3,
          evidence:
            "When asked how they would partner with eng, described shipping a skeleton screen first and pairing on edge cases in a 30-minute design-eng huddle.",
        },
        {
          competency: "Communication",
          rating: 3,
          evidence:
            "Walked the panel through tradeoffs out loud; paused twice to check whether the constraint was time or conversion before committing to a path.",
        },
      ],
      overallRec: "hire",
      confidence: "high",
    },
    {
      interviewer: "Jonah Wei",
      assignedArea: "Product and systems",
      ratings: [
        {
          competency: "Product sense",
          rating: 4,
          evidence:
            "Mapped the checkout failure to three user jobs (retry, understand status, contact support) and ranked them against the stated OKR.",
        },
        {
          competency: "Systems thinking",
          rating: 3,
          evidence:
            "Called out that recovery UI must stay in sync with payment-state webhooks; sketched a state table for pending / failed / succeeded.",
        },
        {
          competency: "Craft",
          rating: 3,
          evidence:
            "Critique of the sample UI named two hierarchy issues and one missing empty state; proposed a fix that kept the existing component set.",
        },
        {
          competency: "Communication",
          rating: 3,
          evidence:
            "Summarized the recommendation in under two minutes at the end; restated the decision criteria before the rec.",
        },
      ],
      overallRec: "hire",
      confidence: "medium",
    },
    {
      interviewer: "Priya Nandakumar",
      assignedArea: "Cross-functional / eng partner",
      ratings: [
        {
          competency: "Craft",
          rating: 2,
          evidence:
            "Chose a full-bleed motion treatment for the recovery banner that would block the primary CTA for 1.8s; when asked about the cost, did not name latency or accessibility impact until prompted twice.",
        },
        {
          competency: "Systems thinking",
          rating: 3,
          evidence:
            "Correctly identified that retry must be idempotent with the payments API; referenced a previous idempotency key pattern without inventing a new endpoint.",
        },
        {
          competency: "Communication",
          rating: 2,
          evidence:
            "Defended the motion choice as “feeling premium” for three turns before acknowledging the CTA delay; did not restate eng constraints after they were given.",
        },
        {
          competency: "Product sense",
          rating: 3,
          evidence:
            "Kept the recovery goal tied to completed checkout rather than vanity engagement on the banner.",
        },
      ],
      overallRec: "no-hire",
      confidence: "high",
    },
  ],
  gaps: {
    underCoveredCompetencies: ["Collaboration"],
    missingScorecards: [],
    openQuestions: [
      "Would the craft tradeoff miss (motion vs CTA) repeat under a tighter eng constraint?",
      "How does the candidate facilitate disagreement with a PM when data and craft pull apart?",
    ],
    conditionsOnTable: [
      "If advancing: schedule a focused craft follow-up on accessibility and performance tradeoffs before offer.",
    ],
  },
};
