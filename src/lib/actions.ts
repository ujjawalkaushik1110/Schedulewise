"use server";

import { detectScheduleConflicts as detectScheduleConflictsFlow } from "@/ai/flows/conflict-detection-tool";
import type { ScheduleConflictInput } from "@/ai/flows/conflict-detection-tool";
import { suggestStudyTimes as suggestStudyTimesFlow } from "@/ai/flows/ai-powered-study-time-suggestion-tool";
import type { SuggestStudyTimesInput } from "@/ai/flows/ai-powered-study-time-suggestion-tool";

// This is a server-side action.
//
// You can call this function from your client-side code to detect schedule conflicts.
// The Genkit flow will be executed on the server.
//
// For more information on Next.js server actions, see:
// https://nextjs.org/docs/app/building-your-application/rendering/server-components#server-actions
export async function detectScheduleConflicts(input: ScheduleConflictInput) {
  // The 'use server' directive at the top of this file indicates that this function is a server action.
  // When you call this function from a client-side component, Next.js will automatically
  // handle the API request to the server to execute this function.
  return await detectScheduleConflictsFlow(input);
}

export async function suggestStudyTimes(input: SuggestStudyTimesInput) {
  return await suggestStudyTimesFlow(input);
}
