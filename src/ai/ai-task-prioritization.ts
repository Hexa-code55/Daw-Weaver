'use server';

/**
 * @fileOverview This file defines a Genkit flow for prioritizing tasks based on importance and urgency.
 *
 * The flow uses AI to reorder a list of tasks according to user-defined criteria.
 *
 * @exported
 * - prioritizeTasks - The main function to call for task prioritization.
 * - PrioritizeTasksInput - The input type for the prioritizeTasks function.
 * - PrioritizeTasksOutput - The output type for the prioritizeTasks function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PrioritizeTasksInputSchema = z.object({
  tasks: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      description: z.string().optional(),
      dueDate: z.string().optional(),
      priority: z.enum(['high', 'medium', 'low']).default('medium'),
    })
  ).describe('An array of tasks to prioritize.'),
  criteria: z
    .string()
    .describe(
      'The criteria to use for prioritization, such as importance, urgency, or a combination of both.'
    ),
});
export type PrioritizeTasksInput = z.infer<typeof PrioritizeTasksInputSchema>;

const PrioritizeTasksOutputSchema = z.array(
  z.object({
    id: z.string(),
    title: z.string(),
    description: z.string().optional(),
    dueDate: z.string().optional(),
    priority: z.enum(['high', 'medium', 'low']).default('medium'),
  })
).describe('The prioritized list of tasks.');
export type PrioritizeTasksOutput = z.infer<typeof PrioritizeTasksOutputSchema>;

export async function prioritizeTasks(
  input: PrioritizeTasksInput
): Promise<PrioritizeTasksOutput> {
  return prioritizeTasksFlow(input);
}

const prioritizeTasksPrompt = ai.definePrompt({
  name: 'prioritizeTasksPrompt',
  input: {schema: PrioritizeTasksInputSchema},
  output: {schema: PrioritizeTasksOutputSchema},
  prompt: `You are an AI assistant designed to prioritize a list of tasks based on given criteria.

  Prioritize the following tasks according to the user's criteria: {{{criteria}}}.

  Tasks:
  {{#each tasks}}
  - ID: {{id}}, Title: {{title}}, Description: {{description}}, Due Date: {{dueDate}}, Priority: {{priority}}
  {{/each}}

  Return the prioritized list of tasks in the same JSON format as the input.
  Ensure that all tasks from the input are present in the output.
  Output:
  `,
});

const prioritizeTasksFlow = ai.defineFlow(
  {
    name: 'prioritizeTasksFlow',
    inputSchema: PrioritizeTasksInputSchema,
    outputSchema: PrioritizeTasksOutputSchema,
  },
  async input => {
    const {output} = await prioritizeTasksPrompt(input);
    return output!;
  }
);
