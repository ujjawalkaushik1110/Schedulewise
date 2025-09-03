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
  id: z.string(),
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

const ConflictSchema = z.object({
  class1Id: z.string().describe('ID of the first conflicting class.'),
  class2Id: z.string().describe('ID of the second conflicting class.'),
  reason: z.string().describe('The reason for the conflict.'),
});

const ScheduleConflictOutputSchema = z.object({
  hasConflicts: z.boolean().describe('Whether the schedule has any conflicts.'),
  conflicts: z.array(ConflictSchema).describe('Array of schedule conflicts, if any.'),
});

export type ScheduleConflictOutput = z.infer<typeof ScheduleConflictOutputSchema>;

export async function detectScheduleConflicts(input: ScheduleConflictInput): Promise<ScheduleConflictOutput> {
  return detectScheduleConflictsFlow(input);
}

const detectScheduleConflictsFlow = ai.defineFlow(
  {
    name: 'detectScheduleConflictsFlow',
    inputSchema: ScheduleConflictInputSchema,
    outputSchema: ScheduleConflictOutputSchema,
  },
  async ({schedule}) => {
    const conflicts: z.infer<typeof ConflictSchema>[] = [];
    
    for (let i = 0; i < schedule.length; i++) {
        for (let j = i + 1; j < schedule.length; j++) {
            const class1 = schedule[i];
            const class2 = schedule[j];

            if (class1.dayOfWeek === class2.dayOfWeek) {
                const start1 = new Date(`1970-01-01T${class1.startTime}:00`);
                const end1 = new Date(`1970-01-01T${class1.endTime}:00`);
                const start2 = new Date(`1970-01-01T${class2.startTime}:00`);
                const end2 = new Date(`1970-01-01T${class2.endTime}:00`);

                if (start1 < end2 && start2 < end1) {
                    conflicts.push({
                        class1Id: class1.id,
                        class2Id: class2.id,
                        reason: `Time overlap between ${class1.subject} and ${class2.subject}.`,
                    });
                }
            }
        }
    }

    return {
        hasConflicts: conflicts.length > 0,
        conflicts: conflicts,
    };
  }
);
