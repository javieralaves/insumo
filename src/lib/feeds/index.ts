import { interviewDebriefFeed20260820 } from "./interview-debrief-2026-08-20";
import type { InterviewDebriefFeed } from "./interview-debrief";
import { weeklyTrainingLoadFeed20260817 } from "./weekly-training-load-2026-08-17";
import type { WeeklyTrainingLoadFeed } from "./weekly-training-load";

const weeklyTrainingLoadByWeekStart: Record<string, WeeklyTrainingLoadFeed> = {
  [weeklyTrainingLoadFeed20260817.weekStart]: weeklyTrainingLoadFeed20260817,
};

const interviewDebriefByInstanceId: Record<string, InterviewDebriefFeed> = {
  [interviewDebriefFeed20260820.instanceId]: interviewDebriefFeed20260820,
};

export function getWeeklyTrainingLoadFeed(
  weekStart: string,
): WeeklyTrainingLoadFeed | undefined {
  return weeklyTrainingLoadByWeekStart[weekStart];
}

export function listWeeklyTrainingLoadFeeds(): WeeklyTrainingLoadFeed[] {
  return Object.values(weeklyTrainingLoadByWeekStart);
}

export function getLatestWeeklyTrainingLoadFeed(): WeeklyTrainingLoadFeed {
  const feeds = listWeeklyTrainingLoadFeeds();
  if (feeds.length === 0) {
    throw new Error("No weekly-training-load feeds registered");
  }

  return feeds.reduce((latest, feed) =>
    feed.weekStart > latest.weekStart ? feed : latest,
  );
}

export function getInterviewDebriefFeed(
  instanceId: string,
): InterviewDebriefFeed | undefined {
  return interviewDebriefByInstanceId[instanceId];
}

export function listInterviewDebriefFeeds(): InterviewDebriefFeed[] {
  return Object.values(interviewDebriefByInstanceId);
}

export function getLatestInterviewDebriefFeed(): InterviewDebriefFeed {
  const feeds = listInterviewDebriefFeeds();
  if (feeds.length === 0) {
    throw new Error("No interview-debrief feeds registered");
  }

  return feeds.reduce((latest, feed) =>
    feed.instanceId > latest.instanceId ? feed : latest,
  );
}
