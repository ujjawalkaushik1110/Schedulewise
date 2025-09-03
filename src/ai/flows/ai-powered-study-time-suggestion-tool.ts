'use server';
/**
 * @fileOverview AI-powered study time suggestion tool.
 *
 * - suggestStudyTimes - A function that suggests optimal study times based on the user's schedule and task deadlines.
 * - SuggestStudyTimesInput - The input type for the suggestStudyTimes function.
 * - SuggestStudyTimesOutput - The return type for the suggestStudyTimes function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestStudyTimesInputSchema = z.object({
  schedule: z.string().describe('The user schedule in JSON format.'),
  tasks: z.string().describe('The user tasks with due dates in JSON format.'),
});
export type SuggestStudyTimesInput = z.infer<typeof SuggestStudyTimesInputSchema>;

const SuggestStudyTimesOutputSchema = z.object({
  suggestions: z.string().describe('The suggested study times in JSON format.'),
});
export type SuggestStudyTimesOutput = z.infer<typeof SuggestStudyTimesOutputSchema>;

export async function suggestStudyTimes(input: SuggestStudyTimesInput): Promise<SuggestStudyTimesOutput> {
  return suggestStudyTimesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestStudyTimesPrompt',
  input: {schema: SuggestStudyTimesInputSchema},
  output: {schema: SuggestStudyTimesOutputSchema},
  prompt: `You are an AI assistant designed to suggest optimal study times for college students.

  Analyze the user's schedule and task deadlines to suggest the best times for them to study.
  Consider class times, task due dates, and the amount of time needed to complete each task.
  Suggest study times in JSON format.

  Here is the user's schedule:
  {{schedule}}

  Here are the user's tasks with due dates:
  {{tasks}}`,
});

const suggestStudyTimesFlow = ai.defineFlow(
  {
    name: 'suggestStudyTimesFlow',
    inputSchema: SuggestStudyTimesInputSchema,
    outputSchema: SuggestStudyTimesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
