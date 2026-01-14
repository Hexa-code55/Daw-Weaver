import { ai } from '../genkit';
import { z } from 'zod';

const taskSchema = z.object({
  id: z.string(),
  title: z.string(),
  time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Time must be in HH:mm format"),
  description: z.string().optional(),
  isCompleted: z.boolean(),
  category: z.enum(["meeting", "errand", "work", "personal", "health"]),
  recurring: z.enum(['none', 'daily', 'weekly']),
});

export const prioritizeTasksFlow = ai.defineFlow(
  {
    name: 'prioritizeTasksFlow',
    inputSchema: z.object({ tasks: z.array(taskSchema), currentTime: z.string() }),
    outputSchema: z.array(taskSchema),
  },
  async ({ tasks, currentTime }) => {
    const prompt = `You are an expert personal assistant. Your job is to organize a user's daily schedule.
      The current time is ${currentTime}.
      Here is a list of tasks for the day:
      ${JSON.stringify(tasks, null, 2)}

      Please re-order this list of tasks based on priority, urgency, and logical scheduling.
      - High-priority keywords: 'urgent', 'important', 'deadline', 'appointment'.
      - Consider the task category for context (e.g., meetings are usually fixed and high-priority).
      - Tasks that are already completed should be kept in the list but can be moved to the bottom to not clutter the upcoming schedule.
      - DO NOT change any fields of the task objects, especially the 'time' and 'id'. Only change the order of the tasks in the array.

      Return ONLY the re-ordered JSON array of task objects, without any extra text or explanation. The output must be a valid JSON array that conforms to the provided schema.`;

    const llmResponse = await ai.generate({
      prompt,
      model: 'googleai/gemini-2.5-flash',
      output: {
        format: 'json',
        schema: z.array(taskSchema),
      },
    });
    
    const output = llmResponse.output();

    if (!output) {
      // If AI returns nothing, return original tasks to prevent data loss.
      return tasks;
    }

    // Verify that all original tasks are present in the AI's output
    const originalTaskIds = new Set(tasks.map(t => t.id));
    const returnedTaskIds = new Set(output.map(t => t.id));

    if (originalTaskIds.size !== returnedTaskIds.size || !Array.from(originalTaskIds).every(id => returnedTaskIds.has(id))) {
      // If tasks are missing, it's a faulty response. Return original list.
      return tasks;
    }

    return output;
  }
);
