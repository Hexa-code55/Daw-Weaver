'use server';

import { run } from '@genkit-ai/next';
import { prioritizeTasksFlow } from '@/ai/flows/prioritizeTasks';
import type { Task } from '@/lib/types';

export async function getPrioritizedTasks(tasks: Task[]): Promise<Task[]> {
  const currentTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
  try {
    const result = await run(prioritizeTasksFlow, { tasks, currentTime });
    // AI might return incomplete/malformed data, ensure it's a proper array of tasks
    if (Array.isArray(result) && result.length > 0) {
        return result as Task[];
    }
    // Fallback to original tasks if AI response is invalid
    return tasks;
  } catch (error) {
    console.error("Error prioritizing tasks with AI:", error);
    // Return original tasks if AI fails
    return tasks;
  }
}
