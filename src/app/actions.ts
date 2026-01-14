'use server';

import { prioritizeTasksFlow } from '@/ai/flows/prioritizeTasks';
import type { Task } from '@/lib/types';

export async function getPrioritizedTasks(tasks: Task[]): Promise<Task[]> {
  const currentTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
  try {
    // Directly call the flow function
    const result = await prioritizeTasksFlow({ tasks, currentTime });
    
    // AI might return incomplete/malformed data, ensure it's a proper array of tasks
    if (Array.isArray(result) && result.length > 0) {
        // Additional check to ensure all original tasks are present
        const originalTaskIds = new Set(tasks.map(t => t.id));
        const resultTaskIds = new Set(result.map(t => t.id));
        if (originalTaskIds.size === resultTaskIds.size && [...originalTaskIds].every(id => resultTaskIds.has(id))) {
            return result as Task[];
        }
    }
    // Fallback to original tasks if AI response is invalid or incomplete
    return tasks;
  } catch (error) {
    console.error("Error prioritizing tasks with AI:", error);
    // Return original tasks if AI fails
    return tasks;
  }
}
