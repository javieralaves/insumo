"use server";

import { redirect } from "next/navigation";
import { getLatestWeeklyTrainingLoadFeed } from "@/lib/feeds";
import { generateWeeklyTrainingLoadReport } from "@/lib/generate/weekly-training-load";

/**
 * Runs a deterministic generate from the latest frozen feed, then
 * redirects to the report URL for that week.
 */
export async function generateLatestWeeklyTrainingLoad() {
  const feed = getLatestWeeklyTrainingLoadFeed();
  // Prove generate ran on the server (deterministic; discarded after redirect).
  generateWeeklyTrainingLoadReport(feed);
  redirect(`/reports/weekly-training-load/${feed.weekStart}`);
}
