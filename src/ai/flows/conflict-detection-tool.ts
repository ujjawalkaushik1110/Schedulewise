'use server';

/**
 * @fileOverview Detects overlapping classes in a user's schedule.
 *
 * - detectScheduleConflicts - A function to detect schedule conflicts.
 * - ScheduleConflictInput - The input type for the detectScheduleConflicts function.
 * - ScheduleConflictOutput - The return type for the detectScheduleConflicts function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ClassEntrySchema = z.object({
  subject: z.string().describe('The subject of the class.'),
  dayOfWeek: z.number().int().min(0).max(6).describe('The day of the week (0-6, Sunday-Saturday).'),
  startTime: z.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).describe('The start time of the class (HH:MM in 24-hour format).'),
  endTime: z.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).describe('The end time of the class (HH:MM in 24-hour format).'),
  room: z.string().describe('The room where the class is held.'),
  professor: z.string().describe('The professor teaching the class.'),
});

export type ClassEntry = z.infer<typeof ClassEntrySchema>;

const ScheduleConflictInputSchema = z.object({
  schedule: z.array(ClassEntrySchema).describe('An array of class entries in the user schedule.'),
});

export type ScheduleConflictInput = z.infer<typeof ScheduleConflictInputSchema>;

const ScheduleConflictOutputSchema = z.object({
  hasConflicts: z.boolean().describe('Whether the schedule has any conflicts.'),
  conflicts: z.array(
    z.object({
      class1: z.number().int().describe('Index of the first conflicting class.'),
      class2: z.number().int().describe('Index of the second conflicting class.'),
      reason: z.string().describe('The reason for the conflict.'),
    })
  ).describe('Array of schedule conflicts, if any.'),
});

export type ScheduleConflictOutput = z.infer<typeof ScheduleConflictOutputSchema>;

export async function detectScheduleConflicts(input: ScheduleConflictInput): Promise<ScheduleConflictOutput> {
  return detectScheduleConflictsFlow(input);
}

const detectScheduleConflictsPrompt = ai.definePrompt({
  name: 'detectScheduleConflictsPrompt',
  input: {schema: ScheduleConflictInputSchema},
  output: {schema: ScheduleConflictOutputSchema},
  prompt: `You are a timetable management expert.

  You are provided a schedule consisting of classes, and your job is to detect if there are any scheduling conflicts.
  A scheduling conflict exists if two classes occur on the same day, and their times overlap.

  Here is the schedule:
  {{#each schedule}}
  Class {{@index}}:
    Subject: {{this.subject}}
    Day of Week: {{this.dayOfWeek}}
    Start Time: {{this.startTime}}
    End Time: {{this.endTime}}
    Room: {{this.room}}
    Professor: {{this.professor}}
  {{/each}}

  Analyze the schedule, and determine if there are any conflicts. If there are conflicts, return them in the conflicts array. Otherwise, the conflicts array should be empty, and hasConflicts should be false.
  `,
});

const detectScheduleConflictsFlow = ai.defineFlow(
  {
    name: 'detectScheduleConflictsFlow',
    inputSchema: ScheduleConflictInputSchema,
    outputSchema: ScheduleConflictOutputSchema,
  },
  async input => {
    const {output} = await detectScheduleConflictsPrompt(input);
    return output!;
  }
);
