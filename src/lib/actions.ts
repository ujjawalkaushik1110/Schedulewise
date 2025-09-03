"use server";

import { detectScheduleConflicts as detectScheduleConflictsFlow } from "@/ai/flows/conflict-detection-tool";
import type { ScheduleConflictInput } from "@/ai/flows/conflict-detection-tool";
import { suggestStudyTimes as suggestStudyTimesFlow } from "@/ai/flows/ai-powered-study-time-suggestion-tool";
import type { SuggestStudyTimesInput } from "@/ai/flows/ai-powered-study-time-suggestion-tool";

export async function detectScheduleConflicts(input: ScheduleConflictInput) {
  return await detectScheduleConflictsFlow(input);
}

export async function suggestStudyTimes(input: SuggestStudyTimesInput) {
  return await suggestStudyTimesFlow(input);
}
