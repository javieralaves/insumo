import { weeklyTrainingLoadFeed20260817 } from "./weekly-training-load-2026-08-17";
import type { WeeklyTrainingLoadFeed } from "./weekly-training-load";

const feedsByWeekStart: Record<string, WeeklyTrainingLoadFeed> = {
  [weeklyTrainingLoadFeed20260817.weekStart]: weeklyTrainingLoadFeed20260817,
};

export function getWeeklyTrainingLoadFeed(
  weekStart: string,
): WeeklyTrainingLoadFeed | undefined {
  return feedsByWeekStart[weekStart];
}

export function listWeeklyTrainingLoadFeeds(): WeeklyTrainingLoadFeed[] {
  return Object.values(feedsByWeekStart);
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
